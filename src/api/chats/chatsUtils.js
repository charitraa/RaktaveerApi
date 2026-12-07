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
exports.getUserThreadInfo = exports.findThreadFromUsers = exports.createThread = void 0;
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const findThreadFromUsers = (actorId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const thread = yield prismaClient_1.default.$queryRaw `select t.*  from 
   Threads t join ThreadUsers tu on t.threadId = tu.threadId
   join ThreadUsers tu2 on tu.threadId = tu2.threadId
   where t.type = 'Single' AND
   tu.userId != tu2.userId AND
   tu.userId in (${actorId}, ${userId}) AND
   tu2.userId in (${actorId}, ${userId})
   group by t.threadId;`;
    return thread[0];
});
exports.findThreadFromUsers = findThreadFromUsers;
const createThread = (actorId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const users = yield prismaClient_1.default.users.findMany({
        where: {
            userId: {
                in: [actorId, userId],
            },
        },
    });
    const actor = users.find((user) => user.userId === actorId);
    const receiver = users.find((user) => user.userId === userId);
    const thread = yield prismaClient_1.default.threads.create({
        data: {
            type: "Single",
            lastMessage: "You are now connected via Raktaveer chats",
        },
    });
    const threadUsers = yield prismaClient_1.default.threadUsers.createMany({
        data: [
            {
                threadId: thread.threadId,
                userId: actorId,
                fullName: actor === null || actor === void 0 ? void 0 : actor.fullName,
                iconUrl: actor === null || actor === void 0 ? void 0 : actor.iconUrl,
            },
            {
                threadId: thread.threadId,
                userId: userId,
                fullName: receiver === null || receiver === void 0 ? void 0 : receiver.fullName,
                iconUrl: receiver === null || receiver === void 0 ? void 0 : receiver.iconUrl,
            },
        ],
    });
    return Object.assign(Object.assign({}, thread), { totalMembers: threadUsers.count });
});
exports.createThread = createThread;
const getUserThreadInfo = (threadId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const thread = yield prismaClient_1.default.threads.findUnique({
        where: {
            threadId,
            users: {
                some: {
                    userId,
                },
            },
        },
        select: {
            threadId: true,
            type: true,
            users: {
                select: {
                    userId: true,
                },
            },
        },
    });
    return thread;
});
exports.getUserThreadInfo = getUserThreadInfo;
