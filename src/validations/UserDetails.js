"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const client_1 = require("@prisma/client");
const LocationValidator_1 = __importDefault(require("./LocationValidator"));
const UserDetails = zod_1.z.object(Object.assign({ contact: zod_1.z.string({ required_error: "Contact is required" }), gender: zod_1.z.nativeEnum(client_1.EGender, { required_error: "Gender is required" }), dob: zod_1.z.coerce.date({ required_error: "Date of birth is required" }), bloodGroup: zod_1.z.nativeEnum(client_1.EBloodGroup, { required_error: "Blood Group is required" }) }, (LocationValidator_1.default.shape)));
exports.default = UserDetails;
