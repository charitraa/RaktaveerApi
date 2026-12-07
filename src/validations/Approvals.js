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
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const dbValidation_1 = require("../utils/dbValidation");
const Approvals = zod_1.z.object({
    bloodRequestId: zod_1.z.string().refine((val) => __awaiter(void 0, void 0, void 0, function* () { return yield (0, dbValidation_1.exists)("bloodRequests", "bloodRequestId", val); }), { message: "Blood request not found" }),
    amountMl: zod_1.z.coerce.number({ required_error: "Amount is required" }),
});
exports.default = Approvals;
