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
exports.socketAuth = exports.superAdminAuth = exports.managerAuth = exports.adminAuth = exports.authorize = void 0;
const prismaClient_1 = __importDefault(require("../utils/prismaClient"));
const UserRoles_1 = __importDefault(require("../entities/UserRoles"));
const cookie_1 = require("cookie");
const getSession = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const sessionCookie = req.cookies.sessionId;
    if (!sessionCookie)
        return null;
    return prismaClient_1.default.sessions.findFirst({
        where: {
            AND: [
                {
                    session: sessionCookie
                },
                {
                    expiresAt: { gte: new Date() }
                }
            ]
        }
    });
});
const setSession = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield getSession(req);
    if (!session) {
        res.status(401).json({ error: "please login first" });
        return;
    }
    if (session.userStatus == "Blocked") {
        res.status(401).json({ error: "your account has been blocked! \nPlease contact one of the admins" });
        return;
    }
    req.session = session;
});
const authorize = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    yield setSession(req, res);
    if (!req.session)
        return;
    next();
});
exports.authorize = authorize;
const adminAuth = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    yield setSession(req, res);
    if (!req.session)
        return;
    if (req.session.userRole < UserRoles_1.default.Admin) {
        res.status(401).json({ error: "Permission denied" });
        return;
    }
    next();
});
exports.adminAuth = adminAuth;
const managerAuth = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    yield setSession(req, res);
    if (!req.session)
        return;
    if (req.session.userRole < UserRoles_1.default.Manager) {
        res.status(401).json({ error: "Permission denied" });
        return;
    }
    next();
});
exports.managerAuth = managerAuth;
const superAdminAuth = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    yield setSession(req, res);
    if (!req.session)
        return;
    if (req.session.userRole < UserRoles_1.default.SuperAdmin) {
        res.status(401).json({ error: "Permission denied" });
        return;
    }
    next();
});
exports.superAdminAuth = superAdminAuth;
const socketAuth = (socket, next) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield getSession({ cookies: (0, cookie_1.parse)(socket.handshake.headers.cookie || "") });
    if (!session) {
        next(new Error(JSON.stringify({ authError: "Authentication error: No valid session found" })));
        return;
    }
    if (session.userStatus == "Blocked") {
        next(new Error(JSON.stringify({ authError: "Your account has been blocked! \nPlease contact one of the admins" })));
        return;
    }
    socket.session = session;
    next();
});
exports.socketAuth = socketAuth;
