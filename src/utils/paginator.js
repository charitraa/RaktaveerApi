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
const prismaClient_1 = __importDefault(require("./prismaClient"));
const PaginationParams_1 = __importDefault(require("../validations/PaginationParams"));
const constants_1 = require("../entities/constants");
const replaceLeafNode = (obj, targetKey, func) => {
    for (const key in obj) {
        if (typeof obj[key] === 'string' && key === targetKey) {
            obj[key] = func(obj[key]);
        }
        else if (typeof obj[key] === 'object') {
            replaceLeafNode(obj[key], targetKey, func);
        }
    }
};
const sanitizeForMysqlFullText = (text) => {
    // Remove or escape characters not supported in MySQL boolean mode
    // Valid operators: + - > < ( ) ~ * "
    // Here we only keep alphanumeric and whitespace + safe operators\
    const sanitize = (str) => str.replace(/[^a-zA-Z0-9 ]+/g, ' ').trim();
    replaceLeafNode(text, "search", sanitize);
};
class Paginator {
    constructor(model, args, params) {
        this.query = {};
        this.where = {};
        this.page = 1;
        this.pageSize = 1;
        this.data = [];
        this.applyProducer = null;
        this.get = () => __awaiter(this, void 0, void 0, function* () {
            // @ts-ignore
            const count = yield prismaClient_1.default[model].count({ where: this.where });
            // @ts-ignore
            this.data = yield prismaClient_1.default[model].findMany(this.query);
            if (this.applyProducer)
                this.data = yield this.applyProducer(this.data);
            return {
                data: this.data,
                statusCode: 200,
                info: {
                    total: count,
                    lastPage: Math.ceil(count / this.pageSize),
                    prev: this.page > 1 ? this.page - 1 : null,
                    next: this.page < Math.ceil(count / this.pageSize)
                        ? this.page + 1
                        : null,
                },
            };
        });
        this.apply = (fun) => {
            this.applyProducer = fun;
            return this;
        };
        this.model = model;
        this.args = args;
        this.params = params;
        const validation = PaginationParams_1.default.pick({
            page: true,
            pageSize: true,
        }).safeParse(params).data;
        this.page = (validation === null || validation === void 0 ? void 0 : validation.page) || 1;
        this.pageSize = (validation === null || validation === void 0 ? void 0 : validation.pageSize) || constants_1.DEFAULT_PAGE_SIZE;
        sanitizeForMysqlFullText(args);
        this.where = args.where;
        this.query = Object.assign(Object.assign({}, args), { take: this.pageSize, skip: (this.page - 1) * this.pageSize });
    }
}
exports.default = Paginator;
