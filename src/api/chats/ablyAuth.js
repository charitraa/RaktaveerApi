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
const auth_1 = require("../../middlewares/auth");
const broadcast_1 = require("./broadcast");
const express_1 = __importDefault(require("express"));
const ablyAuth = express_1.default.Router();
const ablyAuthMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const sessionId = (_a = req.headers["authorization"]) === null || _a === void 0 ? void 0 : _a.split(" ")[1];
    if (sessionId)
        req.cookies = { sessionId };
    next();
});
ablyAuth.get("/token", [ablyAuthMiddleware, auth_1.authorize], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const token = yield (0, broadcast_1.createAblyToken)(req.session.userId);
    res.status(200).json(token);
}));
exports.default = ablyAuth;
