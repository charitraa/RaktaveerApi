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
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const client_2 = require("@prisma/client");
const client_3 = require("@prisma/client");
const attributesModel_1 = __importDefault(require("./attributesModel"));
const attributes = express_1.default.Router();
attributes.get("/urgencies", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.status(200).json(client_1.EUrgency);
}));
attributes.get("/blood-types", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.status(200).json(client_3.EBloodType);
}));
attributes.get("/blood-groups", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.status(200).json(client_2.EBloodGroup);
}));
attributes.get("/hospitals", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, attributesModel_1.default)(req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
exports.default = attributes;
