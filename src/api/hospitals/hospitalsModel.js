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
exports.deleteHospital = exports.updateHospital = exports.createHospital = void 0;
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const Hospital_1 = __importDefault(require("../../validations/Hospital"));
const createHospital = (hospital) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = Hospital_1.default.safeParse(hospital);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    hospital = validation.data;
    if ((hospital.latitude || hospital.longitude) &&
        !(hospital.latitude && hospital.longitude)) {
        res.error = {
            error: "Latitude and longitude should be provided together.",
        };
        res.statusCode = 400;
        return res;
    }
    const data = yield prismaClient_1.default.hospitals.create({
        data: Object.assign({}, hospital),
    });
    res.data = data;
    return res;
});
exports.createHospital = createHospital;
const updateHospital = (hospitalId, hospital) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = Hospital_1.default.safeParse(hospital);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    const data = yield prismaClient_1.default.hospitals.update({
        where: {
            hospitalId,
        },
        data: Object.assign({}, validation.data),
    });
    res.data = data;
    return res;
});
exports.updateHospital = updateHospital;
const deleteHospital = (hospitalId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    yield prismaClient_1.default.hospitals.updateMany({
        where: {
            hospitalId,
        },
        data: {
            deletedAt: new Date(),
        },
    });
    res.data = { message: "Hospital deleted" };
    return res;
});
exports.deleteHospital = deleteHospital;
