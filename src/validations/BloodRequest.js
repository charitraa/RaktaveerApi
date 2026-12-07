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
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const dbValidation_1 = require("../utils/dbValidation");
const BloodRequest = zod_1.z.object({
    patientName: zod_1.z.string({ required_error: "Patient Name is required" }),
    sex: zod_1.z.nativeEnum(client_1.EGender, { required_error: "Gender is required" }),
    age: zod_1.z.coerce.number({ required_error: "Age is required" }),
    ward: zod_1.z.string().optional(),
    bedNo: zod_1.z.string().optional(),
    department: zod_1.z.string().optional(),
    bloodGroup: zod_1.z.nativeEnum(client_1.EBloodGroup, { required_error: "Blood Group is required" }),
    urgency: zod_1.z.nativeEnum(client_1.EUrgency, { required_error: "Urgency is required" }),
    amountPint: zod_1.z.coerce.number({ required_error: "Amount is required" }),
    bloodType: zod_1.z.nativeEnum(client_1.EBloodType).optional(),
    requiredDate: zod_1.z.coerce.date({ required_error: "Required Date is required" }),
    hospitalId: zod_1.z.string({ required_error: "Hospital ID is required" })
        .refine((val) => __awaiter(void 0, void 0, void 0, function* () { return yield (0, dbValidation_1.exists)("hospitals", "hospitalId", val); }), { message: "Hospital not found" }),
});
exports.default = BloodRequest;
