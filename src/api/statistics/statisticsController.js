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
const statisticsModel_1 = require("./statisticsModel");
const statistics = express_1.default.Router();
statistics.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, statisticsModel_1.getBasicUserStatistics)();
    res.status(statusCode).json(error || data);
}));
statistics.get("/top-users", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, statisticsModel_1.getTopUsers)();
    res.status(statusCode).json(error || data);
}));
statistics.get("/top-users/:year", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const year = parseInt(req.params.year);
    if (isNaN(year)) {
        res.status(400).json({ error: "Year should be an integer" });
        return;
    }
    const { error, statusCode, data } = yield (0, statisticsModel_1.topUsersByYear)(parseInt(req.params.year));
    res.status(statusCode).json(error || data);
}));
exports.default = statistics;
