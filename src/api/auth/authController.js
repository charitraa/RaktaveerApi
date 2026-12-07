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
const authModel_1 = require("./authModel");
const auth_1 = require("../../middlewares/auth");
const mapUserRoles_1 = __importDefault(require("../../utils/mapUserRoles"));
const auth = express_1.default.Router();
auth.post("/login", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, password, deviceId } = req.body;
    if (!username || !password) {
        res.status(401).json({ error: "username and password required" });
        return;
    }
    const user = yield (0, authModel_1.authenticate)(username, password);
    if (!user) {
        res.status(401).json({ error: "Incorrect username or password" });
        return;
    }
    const isProd = process.env.NODE_ENV === "production";
    const session = yield (0, authModel_1.createSession)(user, deviceId);
    res.cookie("sessionId", session, {
        httpOnly: true,
        sameSite: isProd,
        secure: isProd,
        maxAge: 60 * 60 * 24 * 6 * 1000, // 6 days
    });
    res.status(200).json((0, mapUserRoles_1.default)(user));
}));
auth.delete("/logout", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, authModel_1.destroySession)(req.session);
    res.status(200).end();
}));
auth.put("/update-fcm-token", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { fcmToken } = req.body;
    if (!fcmToken) {
        res.status(400).json({ error: "fcmToken required" });
        return;
    }
    yield (0, authModel_1.updateFCMToken)(req.session.sessionId, fcmToken);
    res.status(200).json({ message: "We're done😏!!" });
}));
auth.delete("/logout-all", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, authModel_1.destroyAllSessions)(req.session);
    res.status(200).end();
}));
exports.default = auth;
