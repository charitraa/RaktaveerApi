"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const UserRegister_1 = __importDefault(require("./UserRegister"));
const UserDetails_1 = __importDefault(require("./UserDetails"));
const UserHealthProfile_1 = __importDefault(require("./UserHealthProfile"));
const WholeProfile = zod_1.z.object(Object.assign(Object.assign(Object.assign({}, UserRegister_1.default.shape), UserDetails_1.default.shape), UserHealthProfile_1.default.shape));
exports.default = WholeProfile;
