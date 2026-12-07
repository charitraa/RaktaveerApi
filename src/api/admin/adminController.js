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
const adminModel_1 = require("./adminModel");
const admin = express_1.default.Router();
admin.put("/requests/edit/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.editBloodRequest)(req.params.requestId, req.body);
    res.status(statusCode).json(error || data);
}));
admin.put("/requests/confirm/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.confirmBloodRequest)(req.params.requestId);
    res.status(statusCode).json(error || data);
}));
admin.put("/requests/expire/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.expireBloodRequest)(req.params.requestId);
    res.status(statusCode).json(error || data);
}));
admin.put("/requests/reject/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.rejectBloodRequest)(req.params.requestId);
    res.status(statusCode).json(error || data);
}));
admin.put("/requests/close/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.closeBloodRequest)(req.params.requestId);
    res.status(statusCode).json(error || data);
}));
admin.delete("/requests/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.deleteBloodRequest)(req.params.requestId);
    res.status(statusCode).json(error || data);
}));
admin.put("/users/block/:userId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.blockUser)(req.params.userId);
    res.status(statusCode).json(error || data);
}));
admin.put("/users/unblock/:userId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.unblockUser)(req.params.userId);
    res.status(statusCode).json(error || data);
}));
admin.get("/requests", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, adminModel_1.paginateRequests)(req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
admin.get("/requests/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, adminModel_1.requestInfo)(req.params.requestId);
    res.status(statusCode).json(error || data);
}));
exports.default = admin;
