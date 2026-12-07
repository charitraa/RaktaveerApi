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
const hospitalsModel_1 = require("./hospitalsModel");
const auth_1 = require("../../middlewares/auth");
const hospitals = express_1.default.Router();
hospitals.post("/", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, hospitalsModel_1.createHospital)(req.body);
    res.status(statusCode).json(error || data);
}));
hospitals.put("/:hospitalId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, hospitalsModel_1.updateHospital)(req.params.hospitalId, req.body);
    res.status(statusCode).json(error || data);
}));
hospitals.delete("/:hospitalId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, hospitalsModel_1.deleteHospital)(req.params.hospitalId);
    res.status(statusCode).json(error || data);
}));
exports.default = hospitals;
