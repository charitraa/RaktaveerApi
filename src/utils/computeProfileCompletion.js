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
const prismaClient_1 = __importDefault(require("./prismaClient"));
const computeProfileCompletion = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
    });
    const profile = yield prismaClient_1.default.profiles.findUnique({
        where: {
            userId,
        },
    });
    // read and remove unwanted values
    const fields = Object.assign(Object.assign({}, user), profile);
    delete fields.profileCompletion;
    delete fields.userId;
    delete fields.userRole;
    delete fields.createdAt;
    delete fields.updatedAt;
    delete fields.deletedAt;
    delete fields.donorStatus;
    delete fields.profileId;
    delete fields.status;
    delete fields.emailVerified;
    delete fields.contactVerified;
    delete fields.nextEligibleFrom;
    delete fields.latitudeWork;
    delete fields.longitudeWork;
    const totalFields = Object.keys(fields).length;
    const completedFields = Object.keys(fields).filter((key) => fields[key] !== null);
    const completion = Math.floor((completedFields.length / totalFields) * 100);
    yield prismaClient_1.default.users.update({
        where: {
            userId
        },
        data: {
            profileCompletion: completion
        }
    });
    return completion;
});
exports.default = computeProfileCompletion;
