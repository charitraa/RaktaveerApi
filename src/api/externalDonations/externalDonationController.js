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
const auth_1 = require("../../middlewares/auth");
const SingleFileForm_1 = __importDefault(require("../../middlewares/SingleFileForm"));
const externalDonationModel_1 = require("./externalDonationModel");
const externalDonationController = express_1.default.Router();
externalDonationController.post("/", [auth_1.authorize, SingleFileForm_1.default], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, externalDonationModel_1.createExternalDonation)(req.session.userId, req.fields, req.filePath);
    res.status(statusCode).json(error || data);
}));
externalDonationController.put("/approve/:donationId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, externalDonationModel_1.approveExternalDonation)(req.params.donationId);
    res.status(statusCode).json(error || data);
}));
externalDonationController.put("/reject/:donationId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, externalDonationModel_1.rejectExternalDonation)(req.params.donationId);
    res.status(statusCode).json(error || data);
}));
externalDonationController.get("/", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, externalDonationModel_1.getExternalDonations)(req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
exports.default = externalDonationController;
