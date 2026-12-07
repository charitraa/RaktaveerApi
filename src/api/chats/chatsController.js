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
const express_1 = __importDefault(require("express"));
const chatsModel_1 = require("./chatsModel");
const broadcast_1 = require("./broadcast");
const chats = express_1.default.Router();
chats.get("/my-channels", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, statusCode, error } = yield (0, broadcast_1.getMyChannels)(req.session.userId);
    res.status(statusCode).json(error || data);
}));
chats.get("/threads", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, statusCode, error, info } = yield (0, chatsModel_1.getThreads)(req.session.userId, req.query);
    res.status(statusCode).json(error || { data, info });
}));
chats.get("/messages/:threadId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, statusCode, error, info } = yield (0, chatsModel_1.getMessages)(req.session.userId, req.params.threadId, req.query);
    res.status(statusCode).json(error || { data, info });
}));
chats.post("/connect/:userId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, statusCode, error } = yield (0, chatsModel_1.connect)(req.session.userId, req.params.userId);
    res.status(statusCode).json(error || data);
}));
chats.post("/messages/:threadId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, statusCode, error } = yield (0, chatsModel_1.sendMessage)(req.session.userId, req.params.threadId, req.body);
    res.status(statusCode).json(error || data);
}));
chats.put("/read/:threadId/:messageId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, statusCode, error } = yield (0, chatsModel_1.markAsRead)(req.session.userId, req.params.threadId, req.params.messageId);
    res.status(statusCode).json(error || data);
}));
chats.get("/unread-count", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { data, statusCode, error } = yield (0, chatsModel_1.getUnreadThreadCount)(req.session.userId);
    res.status(statusCode).json(error || data);
}));
chats.get("/", (req, res) => {
    res.sendFile(__dirname + "/views/chats.html");
});
exports.default = chats;
