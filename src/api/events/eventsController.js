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
const eventsModel_1 = require("./eventsModel");
const SingleFileForm_1 = __importDefault(require("../../middlewares/SingleFileForm"));
const events = express_1.default.Router();
events.get("/", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, eventsModel_1.getEvents)(req.query, req.session.userId);
    res.status(statusCode).json(error ? error : { data, info });
}));
events.post("/", auth_1.adminAuth, SingleFileForm_1.default, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, eventsModel_1.createEvent)(req.filePath, req.fields);
    res.status(statusCode).json(error || data);
}));
events.put("/:eventId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, eventsModel_1.updateEvents)(req.params.eventId, req.body);
    res.status(statusCode).json(error || data);
}));
events.delete("/:eventId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, eventsModel_1.deleteEvent)(req.params.eventId);
    res.status(statusCode).json(error || data);
}));
events.get("/:eventId/interested", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, eventsModel_1.paginateInterested)(req.params.eventId, req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
events.put("/:eventId/interested", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, eventsModel_1.showInterest)(req.params.eventId, req.session.userId);
    res.status(statusCode).json(error || data);
}));
events.delete("/:eventId/interested", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, eventsModel_1.removeInterest)(req.params.eventId, req.session.userId);
    res.status(statusCode).json(error || data);
}));
exports.default = events;
