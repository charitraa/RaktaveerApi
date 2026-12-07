"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const PaginationParams_1 = __importDefault(require("./PaginationParams"));
const client_1 = require("@prisma/client");
const LocationValidator_1 = __importDefault(require("./LocationValidator"));
const UserRoles_1 = require("../entities/UserRoles");
const UserSearchParams = PaginationParams_1.default.extend(Object.assign({ bloodGroup: zod_1.z.nativeEnum(client_1.EBloodGroup).optional(), gender: zod_1.z.nativeEnum(client_1.EGender).optional(), role: zod_1.z.enum(UserRoles_1.UserRolesNames).optional() }, (LocationValidator_1.default.shape)));
exports.default = UserSearchParams;
