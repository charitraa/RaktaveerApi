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
exports.viewTransactions = void 0;
const client_1 = require("@prisma/client");
const PaginationParams_1 = __importDefault(require("../../validations/PaginationParams"));
const zod_1 = require("zod");
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const paginator_1 = __importDefault(require("../../utils/paginator"));
const viewTransactions = (userId, params) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = PaginationParams_1.default.extend({
        type: zod_1.z.nativeEnum(client_1.ETransactionType),
    }).safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.error = error.error;
        return res;
    }
    return new paginator_1.default("transactions", {
        where: {
            userId,
            type: validation.data.type,
        },
        include: {
            bloodRequests: {
                include: {
                    users: {
                        select: {
                            fullName: true,
                            email: true,
                            gender: true,
                            dob: true,
                            contact: true,
                            iconUrl: true,
                            bloodGroup: true
                        }
                    }
                }
            }
        },
        orderBy: {
            createdAt: "desc"
        }
    }, validation.data).get();
});
exports.viewTransactions = viewTransactions;
