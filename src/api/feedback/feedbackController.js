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
const feedbackModel_1 = require("./feedbackModel");
const auth_1 = require("../../middlewares/auth");
const feedback = express_1.default.Router();
feedback.post("/", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { error, statusCode, data } = yield (0, feedbackModel_1.createFeedback)((_a = req.session) === null || _a === void 0 ? void 0 : _a.userId, req.body);
    res.status(statusCode).json(error || data);
}));
feedback.get("/", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, feedbackModel_1.getFeedback)(req.query);
    res.status(statusCode).json(error || { data, info });
}));
exports.default = feedback;
