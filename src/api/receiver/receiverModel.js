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
exports.requestInfo = exports.viewRequests = exports.cancelBloodRequest = exports.updateSlip = exports.updateBloodRequest = exports.createBloodRequest = void 0;
const client_1 = require("@prisma/client");
const UserRoles_1 = __importDefault(require("../../entities/UserRoles"));
const constants_1 = require("../../entities/constants");
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const BloodRequest_1 = __importDefault(require("../../validations/BloodRequest"));
const PaginationParams_1 = __importDefault(require("../../validations/PaginationParams"));
const zod_1 = require("zod");
const paginator_1 = __importDefault(require("../../utils/paginator"));
const fs_1 = require("fs");
const path_1 = __importDefault(require("path"));
const logging_1 = __importDefault(require("../../utils/logging"));
const notifier_1 = require("../../utils/notifier");
const matcher_1 = require("../../utils/matcher");
const requestPool_1 = require("../../utils/requestPool");
const clearFileCache = (filePath) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield fs_1.promises.unlink(path_1.default.resolve(constants_1.PROJECT_ROOT, filePath));
    }
    catch (error) {
        logging_1.default.error(error.message, { stack: error.stack });
    }
});
const createBloodRequest = (userId, requisitionSlip, body, authority) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = yield BloodRequest_1.default.safeParseAsync(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        clearFileCache(requisitionSlip);
        res.error = error.error;
        return res;
    }
    const data = yield prismaClient_1.default.bloodRequests.create({
        data: Object.assign(Object.assign({}, validation.data), { userId,
            requisitionSlip, status: authority >= UserRoles_1.default.Admin ? "Ongoing" : "Pending" }),
    });
    // notify admins
    if (authority < UserRoles_1.default.Admin)
        yield (0, notifier_1.notifyBloodRequestCreation)(data);
    // if admin, also notify users
    if (authority >= UserRoles_1.default.Admin) {
        const users = yield (0, matcher_1.getMatchingUsers)(data.bloodRequestId);
        yield (0, requestPool_1.populatePool)(data.bloodRequestId, data.requiredDate, users);
        yield (0, notifier_1.notifyBloodRequestApproval)(data, users);
    }
    res.statusCode = 200;
    res.data = data;
    return res;
});
exports.createBloodRequest = createBloodRequest;
const updateBloodRequest = (userId, requestId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = yield BloodRequest_1.default.safeParseAsync(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    res.data = yield prismaClient_1.default.bloodRequests.updateMany({
        where: {
            bloodRequestId: requestId,
            userId,
        },
        data: Object.assign({}, validation.data),
    });
    return res;
});
exports.updateBloodRequest = updateBloodRequest;
const updateSlip = (userId, requestId, requisitionSlip) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const request = yield prismaClient_1.default.bloodRequests.findFirst({
        where: {
            bloodRequestId: requestId,
            userId,
        },
    });
    if (!request) {
        res.statusCode = 404;
        res.error = { error: "Request not found" };
        return res;
    }
    res.data = yield prismaClient_1.default.bloodRequests.updateMany({
        where: {
            bloodRequestId: requestId,
            userId,
        },
        data: {
            requisitionSlip,
        },
    });
    // delete old slip
    yield clearFileCache(request.requisitionSlip);
    return res;
});
exports.updateSlip = updateSlip;
const cancelBloodRequest = (userId, requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const data = yield prismaClient_1.default.bloodRequests.updateMany({
        where: {
            bloodRequestId: requestId,
            userId,
        },
        data: {
            deletedAt: new Date(),
        },
    });
    if (data.count)
        yield (0, requestPool_1.clearPool)(requestId);
    res.data = data;
    return res;
});
exports.cancelBloodRequest = cancelBloodRequest;
const viewRequests = (userId, params) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const res = { statusCode: 200 };
    const validation = yield PaginationParams_1.default.extend({
        status: zod_1.z.nativeEnum(client_1.EBloodRequestStatus),
    }).safeParseAsync(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.statusCode = 400;
        res.error = error.error;
        return res;
    }
    return new paginator_1.default("bloodRequests", {
        where: {
            userId,
            status: (_a = validation.data) === null || _a === void 0 ? void 0 : _a.status,
        },
        orderBy: {
            createdAt: "desc",
        },
        include: {
            _count: {
                select: {
                    acceptors: true,
                    cancellations: true,
                },
            },
            hospitals: {
                select: { name: true, latitude: true, longitude: true, address: true },
            },
        },
    }, validation.data).get();
});
exports.viewRequests = viewRequests;
const requestInfo = (userId, requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200, data: {} };
    const data = yield prismaClient_1.default.bloodRequests.findFirst({
        where: {
            bloodRequestId: requestId,
            userId,
        },
        include: {
            acceptors: {
                include: {
                    users: {
                        select: {
                            userId: true,
                            fullName: true,
                            email: true,
                            iconUrl: true,
                            gender: true,
                            contact: true,
                            bloodGroup: true
                        },
                    },
                },
            },
            hospitals: {
                select: {
                    name: true,
                    address: true,
                    latitude: true,
                    longitude: true,
                },
            },
            users: {
                select: {
                    fullName: true,
                    email: true,
                    gender: true,
                    dob: true,
                    contact: true,
                    iconUrl: true
                },
            },
            cancellations: {
                include: {
                    users: {
                        select: {
                            userId: true,
                            fullName: true,
                            email: true,
                            contact: true,
                            iconUrl: true
                        },
                    },
                },
            },
        },
    });
    res.data = data || [];
    return res;
});
exports.requestInfo = requestInfo;
