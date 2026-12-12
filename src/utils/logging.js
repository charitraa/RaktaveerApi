"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const winston_1 = require("winston");
const constants_1 = require("../entities/constants");
const { combine, timestamp, json, metadata, errors } = winston_1.format;
const logger = (0, winston_1.createLogger)({
    format: combine(errors({ stack: true }), metadata(), timestamp(), json()),
    transports: [
        new winston_1.transports.File({ filename: path_1.default.join(constants_1.LOGS_DIR_ABS, "logfile.json") }),
        new winston_1.transports.Console(),
    ],
    handleExceptions: true,
    handleRejections: true
});
exports.default = logger;
