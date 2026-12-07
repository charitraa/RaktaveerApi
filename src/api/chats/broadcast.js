"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.createAblyToken = exports.getMyChannels = exports.broadcastPushNotification = exports.broadcastThreadStatus = exports.broadcastThreadCreate = exports.broadcastMessage = void 0;
const Ably = __importStar(require("ably"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const pushNotification_1 = require("../../utils/pushNotification");
const ablyRest = new Ably.Rest({
    key: process.env.ABLY_API_KEY
});
const getUserThreads = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const threads = yield prismaClient_1.default.threadUsers.findMany({
        where: {
            userId
        },
        select: {
            threadId: true
        }
    });
    return threads.map((thread) => thread.threadId);
});
const generateClientChannels = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const threads = yield getUserThreads(userId);
    const channels = {
        [`${userId}:thread-create`]: ["subscribe"]
    };
    threads.forEach((thread) => {
        channels[`${userId}:${thread}`] = ["subscribe"];
    });
    return channels;
});
const createAblyToken = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    return ablyRest.auth.createTokenRequest({
        clientId: userId,
        capability: (yield generateClientChannels(userId)),
    });
});
exports.createAblyToken = createAblyToken;
// TODO: fix broadcast, multiple userIds
const broadcast = (userIds_1, _a, data_1) => __awaiter(void 0, [userIds_1, _a, data_1], void 0, function* (userIds, { thread, event }, data) {
    const channels = event === "thread-create" ?
        userIds.map((userId) => `${userId}:thread-create`) :
        userIds.map((userId) => `${userId}:${thread}`);
    yield Promise.all(channels.map((channel) => ablyRest.channels.get(channel).publish(event, JSON.stringify(data))));
});
const getMyChannels = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    res.data = Object.keys(yield generateClientChannels(userId));
    return res;
});
exports.getMyChannels = getMyChannels;
const broadcastMessage = (userIds, threadId, message) => __awaiter(void 0, void 0, void 0, function* () { return broadcast(userIds, { thread: threadId, event: "message" }, message); });
exports.broadcastMessage = broadcastMessage;
const broadcastThreadCreate = (userIds, thread) => __awaiter(void 0, void 0, void 0, function* () { return broadcast(userIds, { thread: thread.threadId, event: "thread-create" }, thread); });
exports.broadcastThreadCreate = broadcastThreadCreate;
const broadcastThreadStatus = (userIds, thread) => __awaiter(void 0, void 0, void 0, function* () { return broadcast(userIds, { thread: thread.threadId, event: "thread-status" }, thread); });
exports.broadcastThreadStatus = broadcastThreadStatus;
const broadcastPushNotification = (_a, userIds_1, _b) => __awaiter(void 0, [_a, userIds_1, _b], void 0, function* ({ senderId, threadId }, userIds, { message }) {
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            userId: {
                in: userIds
            }
        },
        select: {
            deviceId: true
        }
    })).map((session) => session.deviceId).filter((deviceId) => deviceId !== null);
    const sender = yield prismaClient_1.default.users.findUnique({
        where: {
            userId: senderId
        },
        select: {
            fullName: true,
            iconUrl: true
        }
    });
    yield (0, pushNotification_1.sendMultiNotifications)(deviceIds, sender.fullName, message.content, (sender === null || sender === void 0 ? void 0 : sender.iconUrl) || "/public/unknown.png");
});
exports.broadcastPushNotification = broadcastPushNotification;
