"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_DISTANCE_ROAD = exports.MAX_DISTANCE_RADIAL = exports.UPLOADS_DIR = exports.LOGS_DIR = exports.PUBLIC_DIR = exports.DEFAULT_PAGE_SIZE = void 0;
const DEFAULT_PAGE_SIZE = Number(process.env.PAGE_SIZE || 9);
exports.DEFAULT_PAGE_SIZE = DEFAULT_PAGE_SIZE;
const PUBLIC_DIR = "./public";
exports.PUBLIC_DIR = PUBLIC_DIR;
const LOGS_DIR = "./public/storage";
exports.LOGS_DIR = LOGS_DIR;
const UPLOADS_DIR = "./public/storage/uploads";
exports.UPLOADS_DIR = UPLOADS_DIR;
const MAX_DISTANCE_RADIAL = 4; //km
exports.MAX_DISTANCE_RADIAL = MAX_DISTANCE_RADIAL;
const MAX_DISTANCE_ROAD = 4.2; //km
exports.MAX_DISTANCE_ROAD = MAX_DISTANCE_ROAD;
