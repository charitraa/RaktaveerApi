"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const PaginationParams_1 = __importDefault(require("./PaginationParams"));
const client_1 = require("@prisma/client");
const BloodRequestSearchParams = PaginationParams_1.default.extend({
    urgency: zod_1.z.nativeEnum(client_1.EUrgency).optional(),
    status: zod_1.z.nativeEnum(client_1.EBloodRequestStatus).optional(),
});
exports.default = BloodRequestSearchParams;
