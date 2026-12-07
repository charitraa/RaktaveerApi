"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUnreadThreadCount = exports.markAsRead = exports.sendMessage = exports.connect = exports.getMessages = exports.getThreads = void 0;
const paginator_1 = __importDefault(require("../../utils/paginator"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const chatsUtils_1 = require("./chatsUtils");
const zod_1 = require("zod");
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const broadcast_1 = require("./broadcast");
// const getUnreadCount = async (threadId: string, receiverId: string) => {
//   const count = (
//     await prismaClient.messages.findMany({
//       where: {
//         threadId,
//         receiver: receiverId,
//       },
//       orderBy: {
//         createdAt: "desc",
//       },
//       take: 10,
//     })
//   ).filter((message) => !message.read).length;
//   const seens = await prismaClient.messages.findMany({
//     where: {
//       threadId,
//       sender: receiverId,
//     },
//     orderBy: {
//       createdAt: "desc",
//     },
//     take: 1,
//   });
//   return {
//     count,
//     seen: Boolean(seens.length && seens[0].read)
//   };
// };
//TODO: fetch thread users, then include the thread// this includes the unread counts too
const getThreads = (userId, params) => __awaiter(void 0, void 0, void 0, function* () {
    return new paginator_1.default("threadUsers", {
        where: {
            userId
        },
        include: {
            threads: {
                include: {
                    users: {
                        select: {
                            userId: true,
                            lastSeenMessageId: true,
                            fullName: true,
                            iconUrl: true
                        },
                        where: {
                            userId: {
                                not: userId
                            }
                        }
                    }
                }
            }
        },
        orderBy: {
            threads: {
                updatedAt: "desc"
            }
        }
    }, params)
        .apply((threads) => __awaiter(void 0, void 0, void 0, function* () {
        // const updatedThreads = await Promise.all(threads.map(async (thread: any) => {
        //     // const {count, seen} = await getUnreadCount(thread.threadId, userId);
        //     // thread.unreadCount = count;
        //     // thread.seen = seen;
        //     return thread;
        // }));
        return threads; //updatedThreads;
    }))
        .get();
});
exports.getThreads = getThreads;
const getMessages = (userId, threadId, params) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const thread = yield prismaClient_1.default.threads.findUnique({
        where: {
            threadId,
            users: {
                some: {
                    userId
                }
            }
        }
    });
    if (!thread) {
        res.error = { error: "Thread not found" };
        return res;
    }
    return new paginator_1.default("messages", {
        where: {
            threadId
        },
        orderBy: {
            createdAt: "desc"
        }
    }, params).get();
});
exports.getMessages = getMessages;
const connect = (actorId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId
        }
    });
    if (!user) {
        res.statusCode = 400;
        res.error = { error: "User not found" };
        return res;
    }
    // find threads from users
    const thread = yield (0, chatsUtils_1.findThreadFromUsers)(actorId, userId);
    let newThread = null;
    if (!thread)
        newThread = yield (0, chatsUtils_1.createThread)(actorId, userId);
    // broadcast the thread creation to receiver, if new thread created
    if (newThread)
        yield (0, broadcast_1.broadcastThreadCreate)([userId, actorId], newThread);
    res.data = (thread || newThread);
    return res;
});
exports.connect = connect;
const sendMessage = (actorId, threadId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = zod_1.z.object({
        message: zod_1.z.string().min(1)
    }).safeParse(body);
    const errorRes = (0, formatValidationErrors_1.default)(validation);
    if (errorRes) {
        res.error = errorRes;
        return res;
    }
    // restrict the user to send message if s/he's not the member
    // if thread exists, return all it's members
    const thread = yield (0, chatsUtils_1.getUserThreadInfo)(threadId, actorId);
    if (!thread) {
        res.error = { error: "Thread doesn't exists" };
        return res;
    }
    const sentMessage = yield prismaClient_1.default.messages.create({
        data: {
            senderId: actorId,
            content: validation.data.message,
            threadId
        }
    });
    const threadMessage = yield prismaClient_1.default.threads.update({
        where: {
            threadId
        },
        data: {
            lastMessage: sentMessage.content,
            lastMessageId: sentMessage.messageId
        },
        select: {
            threadId: true,
            lastMessage: true,
            updatedAt: true,
            lastMessageId: true,
            users: {
                select: {
                    userId: true,
                    lastSeenMessageId: true,
                    fullName: true,
                    iconUrl: true
                },
                where: {
                    userId: {
                        not: actorId
                    }
                }
            }
        }
    });
    // map the thread members list except sender
    const members = thread.users.map((user) => user.userId).filter((id) => id !== actorId);
    // increment the unread counts for all other thread members
    yield prismaClient_1.default.threadUsers.updateMany({
        where: {
            threadId,
            userId: {
                in: members
            }
        },
        data: {
            unreadCount: {
                increment: 1
            }
        }
    });
    // format message to broadcast
    const broadcastMessagePayload = Object.assign(Object.assign({}, threadMessage), { message: sentMessage });
    delete broadcastMessagePayload.messages;
    // also send push notifications
    (0, broadcast_1.broadcastPushNotification)({ senderId: actorId, threadId }, [...members], broadcastMessagePayload);
    // broadcast the message to all the members
    members.push(actorId); // also broadcast to the sender
    yield (0, broadcast_1.broadcastMessage)(members, threadId, sentMessage);
    yield (0, broadcast_1.broadcastThreadStatus)(members, broadcastMessagePayload);
    res.statusCode = 200;
    res.data = broadcastMessagePayload;
    return res;
});
exports.sendMessage = sendMessage;
const markAsRead = (userId, threadId, messageId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const msg = yield prismaClient_1.default.messages.findUnique({
        where: {
            messageId,
            threadId
        }
    });
    if (!msg) {
        res.statusCode = 404;
        res.error = { error: "Message not found" };
        return res;
    }
    // update the last seen message id, and unread count to 0
    const readThread = yield prismaClient_1.default.threadUsers.update({
        where: {
            threadId_userId: {
                threadId,
                userId
            }
        },
        data: {
            lastSeenMessageId: messageId,
            unreadCount: 0
        },
        select: {
            lastSeenAt: true,
            threadId: true,
            userId: true,
            lastSeenMessageId: true,
            unreadCount: true
        }
    });
    // broadcast the thread status to receiver
    yield (0, broadcast_1.broadcastThreadStatus)([userId, msg.senderId], readThread);
    res.statusCode = 200;
    res.data = { "message": "Alright" };
    return res;
});
exports.markAsRead = markAsRead;
const getUnreadThreadCount = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const count = yield prismaClient_1.default.threadUsers.count({
        where: {
            userId,
            unreadCount: {
                gt: 0
            }
        }
    });
    res.data = { count };
    return res;
});
exports.getUnreadThreadCount = getUnreadThreadCount;
