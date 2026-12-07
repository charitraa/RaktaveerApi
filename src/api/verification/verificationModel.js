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
exports.verifyPhone = exports.sendPhoneVerificationOtp = exports.verifyEmail = exports.resetPassword = exports.sendPasswordResetOtp = exports.sendEmailVerificationOtp = void 0;
const zod_1 = require("zod");
const mail_1 = __importDefault(require("../../utils/mailClient/mail"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const hash_1 = require("../../utils/hash");
const smsClient_1 = require("../../utils/smsClient/smsClient");
const sendOtpMail = (email, name, subject, otp) => __awaiter(void 0, void 0, void 0, function* () {
    return (0, mail_1.default)({ email, name }, subject, `Your OTP code is ${otp}. Please do not share it with anyone.`);
});
const sendOtpSms = (phone, name, otp) => __awaiter(void 0, void 0, void 0, function* () {
    return (0, smsClient_1.sendSms)(phone, `Dear ${name}, Your OTP code is ${otp}. Please do not share it with anyone.`);
});
const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000);
};
const saveOtp = (sentTo, otp) => __awaiter(void 0, void 0, void 0, function* () {
    yield prismaClient_1.default.oTPS.create({
        data: {
            sentTo,
            otp,
            expiryDate: new Date(Date.now() + 3 * 60 * 1000),
        },
    });
});
const sendPasswordResetOtp = (body) => __awaiter(void 0, void 0, void 0, function* () {
    let res = { statusCode: 200 };
    const message = "OTP sent to your email address";
    const validation = zod_1.z
        .object({
        email: zod_1.z.string({ required_error: "User ID is required" }).email(),
    })
        .safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.statusCode = 400;
        res.error = error.error;
        return res;
    }
    const data = validation.data;
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            email: validation.data.email,
        },
    });
    if (!user) {
        res.data = { message, userId: "" };
        return res;
    }
    const otp = generateOtp();
    yield sendOtpMail(data.email, user.fullName, "Password Reset OTP", otp);
    yield saveOtp(user.userId, otp);
    res.data = { message, userId: user.userId };
    return res;
});
exports.sendPasswordResetOtp = sendPasswordResetOtp;
const sendEmailVerificationOtp = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
    });
    if (!user) {
        res.statusCode = 400;
        res.error = { error: "User not found" };
        return res;
    }
    const otp = generateOtp();
    yield sendOtpMail(user.email, user.fullName, "Email Verification OTP", otp);
    yield saveOtp(user.email, otp);
    res.data = {
        message: "OTP sent to your email address, please verify your email address",
    };
    return res;
});
exports.sendEmailVerificationOtp = sendEmailVerificationOtp;
const verifyEmail = (userId, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
    });
    const otpValid = yield prismaClient_1.default.oTPS.findFirst({
        where: {
            sentTo: user.email,
            otp,
            expiryDate: {
                gte: new Date(),
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    if (!otpValid) {
        res.statusCode = 400;
        res.error = { error: "Invalid OTP" };
        return res;
    }
    yield prismaClient_1.default.users.update({
        where: {
            email: user.email,
        },
        data: {
            emailVerified: new Date(),
        },
    });
    res.data = { message: "Email Verified Successfully" };
    return res;
});
exports.verifyEmail = verifyEmail;
const resetPassword = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const res = { statusCode: 400 };
    const validation = zod_1.z
        .object({
        otp: zod_1.z.coerce.number({ required_error: "OTP is required" }),
        newPassword: zod_1.z.string({ required_error: "New password is required" }),
    })
        .safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    const otpValid = yield prismaClient_1.default.oTPS.findFirst({
        where: {
            sentTo: userId,
            otp: (_a = validation.data) === null || _a === void 0 ? void 0 : _a.otp,
            expiryDate: {
                gte: new Date(),
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    if (error || !otpValid) {
        res.error = error ? error.error : { error: "Invalid OTP" };
        return res;
    }
    yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            password: yield (0, hash_1.hashPassword)(validation.data.newPassword),
        },
    });
    res.statusCode = 200;
    res.data = { message: "Password updated" };
    return res;
});
exports.resetPassword = resetPassword;
const sendPhoneVerificationOtp = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
    });
    if (!user || !user.contact) {
        res.statusCode = 400;
        res.error = { error: !user ? "User not found" : "User contact not found" };
        return res;
    }
    const otp = generateOtp();
    yield sendOtpSms(user.contact, user.fullName, otp);
    yield saveOtp(user.contact, otp);
    res.data = {
        message: "OTP sent to your phone number, please verify your phone number",
    };
    return res;
});
exports.sendPhoneVerificationOtp = sendPhoneVerificationOtp;
const verifyPhone = (userId, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
    });
    const otpValid = yield prismaClient_1.default.oTPS.findFirst({
        where: {
            sentTo: user.contact,
            otp,
            expiryDate: {
                gte: new Date(),
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    if (!otpValid) {
        res.statusCode = 400;
        res.error = { error: "Invalid OTP" };
        return res;
    }
    yield prismaClient_1.default.users.updateMany({
        where: {
            contact: user === null || user === void 0 ? void 0 : user.contact,
        },
        data: {
            contactVerified: new Date(),
        },
    });
    res.data = { message: "Phone Verified Successfully" };
    return res;
});
exports.verifyPhone = verifyPhone;
