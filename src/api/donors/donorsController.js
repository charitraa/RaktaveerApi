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
const donorsModel_1 = require("./donorsModel");
const donors = express_1.default.Router();
donors.put("/accept-request/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, donorsModel_1.acceptBloodRequest)(req.session.userId, req.params.requestId);
    res.status(statusCode).json(error || data);
}));
donors.get("/accepted-requests", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, donorsModel_1.viewAcceptedRequests)(req.session.userId, req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
donors.post("/completion-request", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, donorsModel_1.sendDonationCompletion)(req.session.userId, req.body);
    res.status(statusCode).json(error || data);
}));
donors.put("/cancel-accepted/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, donorsModel_1.cancelAcceptedRequest)(req.session.userId, req.params.requestId, req.body);
    res.status(statusCode).json(error || data);
}));
donors.get("/requests/:requestId", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, donorsModel_1.viewRequestInfo)(req.params.requestId);
    res.status(statusCode).json(error || data);
}));
donors.get("/requests", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, donorsModel_1.viewBloodRequests)(req.session.userId, req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
donors.get("/recent", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, donorsModel_1.getRecentDonors)();
    res.status(statusCode).json(error || data);
}));
exports.default = donors;
