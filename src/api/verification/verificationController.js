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
const verificationModel_1 = require("./verificationModel");
const auth_1 = require("../../middlewares/auth");
const verification = express_1.default.Router();
verification.post("/reset-password/initiate", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, verificationModel_1.sendPasswordResetOtp)(req.body);
    res.status(statusCode).json(error || data);
}));
verification.put("/reset-password/:userId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, verificationModel_1.resetPassword)(req.params.userId, req.body);
    res.status(statusCode).json(error || data);
}));
verification.put("/verify-email/:otp", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (isNaN(req.params.otp)) {
        res.status(400).json({ error: { otp: "OTP must be a number" } });
        return;
    }
    const { error, statusCode, data } = yield (0, verificationModel_1.verifyEmail)(req.session.userId, Number(req.params.otp));
    res.status(statusCode).json(error || data);
}));
verification.post("/verify-email/send-otp", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, verificationModel_1.sendEmailVerificationOtp)(req.session.userId);
    res.status(statusCode).json(error || data);
}));
verification.post("/verify-sms/send-otp", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, verificationModel_1.sendPhoneVerificationOtp)(req.session.userId);
    res.status(statusCode).json(error || data);
}));
verification.put("/verify-sms/:otp", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    if (isNaN(req.params.otp)) {
        res.status(400).json({ error: { otp: "OTP must be a number" } });
        return;
    }
    const { error, statusCode, data } = yield (0, verificationModel_1.verifyPhone)(req.session.userId, Number(req.params.otp));
    res.status(statusCode).json(error || data);
}));
exports.default = verification;
