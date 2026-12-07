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
const formidable_1 = __importDefault(require("formidable"));
const path_1 = __importDefault(require("path"));
const constants_1 = require("../entities/constants");
const uuid_1 = require("uuid");
const fs_1 = require("fs");
const mimetypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
]);
const singleFileForm = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const form = (0, formidable_1.default)({
        multiples: false,
        uploadDir: path_1.default.resolve(constants_1.UPLOADS_DIR),
        filename: (name, ext, part, form) => {
            var _a;
            return `${(0, uuid_1.v7)().split("-")[0]}_${Date.now()}.${(_a = part.originalFilename) === null || _a === void 0 ? void 0 : _a.split(".").pop()}`;
        },
        filter: (part) => Boolean(part.mimetype && mimetypes.has(part.mimetype)),
    });
    form.parse(req, (err, fields, files) => __awaiter(void 0, void 0, void 0, function* () {
        if (err) {
            next(err);
            return;
        }
        const key = Object.keys(files)[0];
        if (!files || !key || !files[key]) {
            res.status(400).json({
                error: "No file uploaded or invalid file type",
            });
            // clear up incase empty field file is uploaded
            const fileObj = Object.values(files)[0];
            const file = fileObj && fileObj[0].filepath;
            if (file)
                yield fs_1.promises.unlink(file);
            return;
        }
        const file = files[key][0]["newFilename"];
        req.filePath = path_1.default.join(constants_1.UPLOADS_DIR, file);
        req.fields = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value[0]]));
        next();
    }));
});
exports.default = singleFileForm;
