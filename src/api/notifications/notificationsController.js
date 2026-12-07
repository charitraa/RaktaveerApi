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
const notificationsModel_1 = require("./notificationsModel");
const notifications = express_1.default.Router();
notifications.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, notificationsModel_1.getNotifications)(req.session.userId, req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
notifications.get("/unread-count", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, notificationsModel_1.unreadNotificationsCount)(req.session.userId);
    res.status(statusCode).json(error || data);
}));
notifications.put("/mark-read", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, notificationsModel_1.markAsRead)(req.session.userId);
    res.status(statusCode).json(error || data);
}));
exports.default = notifications;
