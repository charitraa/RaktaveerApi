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
exports.getNotifications = exports.markAsRead = exports.unreadNotificationsCount = void 0;
const paginator_1 = __importDefault(require("../../utils/paginator"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const unreadNotificationsCount = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    res.data = yield prismaClient_1.default.notifications.count({
        where: {
            userId,
            read: false,
        }
    });
    return res;
});
exports.unreadNotificationsCount = unreadNotificationsCount;
const markAsRead = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    yield prismaClient_1.default.notifications.updateMany({
        where: {
            userId,
            read: false,
        },
        data: {
            read: true,
        },
    });
    res.data = { message: "Notifications marked as read" };
    return res;
});
exports.markAsRead = markAsRead;
const getNotifications = (userId, params) => __awaiter(void 0, void 0, void 0, function* () {
    return new paginator_1.default("notifications", {
        where: {
            userId,
        },
        orderBy: {
            createdAt: "desc",
        },
    }, params).get();
});
exports.getNotifications = getNotifications;
