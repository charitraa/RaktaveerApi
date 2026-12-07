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
exports.getFeedback = exports.createFeedback = void 0;
const zod_1 = require("zod");
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const PaginationParams_1 = __importDefault(require("../../validations/PaginationParams"));
const paginator_1 = __importDefault(require("../../utils/paginator"));
const createFeedback = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validations = yield zod_1.z.object({
        feedback: zod_1.z.string({ required_error: "Feedback is required" })
    }).safeParseAsync(body);
    const error = (0, formatValidationErrors_1.default)(validations);
    if (error) {
        res.statusCode = 400;
        res.error = error;
        return res;
    }
    const user = yield prismaClient_1.default.users.findUnique({
        where: { userId }
    });
    const data = validations.data;
    yield prismaClient_1.default.feedback.create({
        data: {
            contact: user.contact || "Unknown",
            fullName: user === null || user === void 0 ? void 0 : user.fullName,
            username: user.username,
            feedback: data.feedback,
        },
    });
    res.data = { message: "Feedback created successfully" };
    return res;
});
exports.createFeedback = createFeedback;
const getFeedback = (params) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = PaginationParams_1.default.safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.error = error.error;
        return res;
    }
    return new paginator_1.default("feedback", {
        where: {},
        orderBy: {
            createdAt: "desc"
        }
    }, validation.data).get();
});
exports.getFeedback = getFeedback;
