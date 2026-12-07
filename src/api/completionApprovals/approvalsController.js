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
const approvalModel_1 = require("./approvalModel");
const approvals = express_1.default.Router();
approvals.put("/approve/:completionId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, approvalModel_1.approveCompletionRequest)(req.params.completionId);
    res.status(statusCode).json(error || data);
}));
approvals.put("/reject/:completionId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, approvalModel_1.rejectCompletionRequest)(req.params.completionId);
    res.status(statusCode).json(error || data);
}));
approvals.put("/edit/:completionId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, approvalModel_1.editCompletionRequest)(req.params.completionId, req.body);
    res.status(statusCode).json(error || data);
}));
approvals.get("/:requestId?", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, approvalModel_1.paginateCompletionRequests)(req.query, req.params.requestId);
    res.status(statusCode).json(error ? error : { data, info });
}));
exports.default = approvals;
