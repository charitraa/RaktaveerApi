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
exports.clearPool = exports.populatePool = void 0;
const prismaClient_1 = __importDefault(require("./prismaClient"));
const populatePool = (bloodRequestId, requiredDate, userIds) => __awaiter(void 0, void 0, void 0, function* () {
    // console.log("populatePool", bloodRequestId, requiredDate, userIds);
    yield prismaClient_1.default.requestPool.createMany({
        data: userIds.map(userId => ({ bloodRequestId, userId, requiredDate })),
        skipDuplicates: true
    });
});
exports.populatePool = populatePool;
const clearPool = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    yield prismaClient_1.default.requestPool.deleteMany({
        where: {
            bloodRequestId: requestId
        }
    });
});
exports.clearPool = clearPool;
