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
const SingleFileForm_1 = __importDefault(require("../../middlewares/SingleFileForm"));
const receiverModel_1 = require("./receiverModel");
const receiver = express_1.default.Router();
receiver.post("/requests", SingleFileForm_1.default, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { error, statusCode, data } = yield (0, receiverModel_1.createBloodRequest)(req.session.userId, req.filePath, req.fields, (_a = req.session) === null || _a === void 0 ? void 0 : _a.userRole);
    res.status(statusCode).json(error || data);
}));
receiver.put("/requests/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, receiverModel_1.updateBloodRequest)(req.session.userId, req.params.requestId, req.body);
    res.status(statusCode).json(error || data);
}));
receiver.put("/requests/slip/:requestId", SingleFileForm_1.default, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, receiverModel_1.updateSlip)(req.session.userId, req.params.requestId, req.filePath);
    res.status(statusCode).json(error || data);
}));
receiver.delete("/requests/cancel/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, receiverModel_1.cancelBloodRequest)(req.session.userId, req.params.requestId);
    res.status(statusCode).json(error || data);
}));
receiver.get("/requests", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, receiverModel_1.viewRequests)(req.session.userId, req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
receiver.get("/requests/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, receiverModel_1.requestInfo)(req.session.userId, req.params.requestId);
    res.status(statusCode).json(error || data);
}));
exports.default = receiver;
