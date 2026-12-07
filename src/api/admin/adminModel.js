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
exports.requestInfo = exports.unblockUser = exports.blockUser = exports.paginateRequests = exports.closeBloodRequest = exports.rejectBloodRequest = exports.deleteBloodRequest = exports.expireBloodRequest = exports.confirmBloodRequest = exports.editBloodRequest = void 0;
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const BloodRequest_1 = __importDefault(require("../../validations/BloodRequest"));
const BloodRequestSearchParams_1 = __importDefault(require("../../validations/BloodRequestSearchParams"));
const paginator_1 = __importDefault(require("../../utils/paginator"));
const notifier_1 = require("../../utils/notifier");
const matcher_1 = require("../../utils/matcher");
const requestPool_1 = require("../../utils/requestPool");
const editBloodRequest = (requestId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = yield BloodRequest_1.default.safeParseAsync(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    const data = yield prismaClient_1.default.bloodRequests.update({
        where: {
            bloodRequestId: requestId,
        },
        data: Object.assign({}, validation.data),
    });
    res.data = data;
    return res;
});
exports.editBloodRequest = editBloodRequest;
const confirmBloodRequest = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    let data = yield prismaClient_1.default.bloodRequests.findUnique({
        where: {
            bloodRequestId: requestId,
        },
    });
    if (!data) {
        res.error = { error: "Request not found" };
        return res;
    }
    // notify requestor
    yield (0, notifier_1.notifyRequestorOnApproval)(data);
    // notify donors
    const users = yield (0, matcher_1.getMatchingUsers)(data.bloodRequestId);
    yield (0, requestPool_1.populatePool)(data.bloodRequestId, data.requiredDate, users);
    yield (0, notifier_1.notifyBloodRequestApproval)(data, users);
    // finally update the request status
    data = yield prismaClient_1.default.bloodRequests.update({
        where: {
            bloodRequestId: requestId,
        },
        data: {
            status: "Ongoing",
        },
    });
    res.data = data;
    return res;
});
exports.confirmBloodRequest = confirmBloodRequest;
const expireBloodRequest = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const data = yield prismaClient_1.default.bloodRequests.update({
        where: {
            bloodRequestId: requestId,
        },
        data: {
            status: "Expired",
        },
    });
    yield (0, requestPool_1.clearPool)(requestId);
    res.data = data;
    return res;
});
exports.expireBloodRequest = expireBloodRequest;
const rejectBloodRequest = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const data = yield prismaClient_1.default.bloodRequests.update({
        where: {
            bloodRequestId: requestId,
        },
        data: {
            status: "Rejected",
        },
    });
    // notify requestor
    yield (0, notifier_1.notifyRequestorOnRejection)(data);
    res.data = data;
    return res;
});
exports.rejectBloodRequest = rejectBloodRequest;
const deleteBloodRequest = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const data = yield prismaClient_1.default.bloodRequests.update({
        where: {
            bloodRequestId: requestId,
        },
        data: {
            deletedAt: new Date(),
        }
    });
    yield (0, requestPool_1.clearPool)(requestId);
    res.data = data;
    return res;
});
exports.deleteBloodRequest = deleteBloodRequest;
const closeBloodRequest = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const data = yield prismaClient_1.default.bloodRequests.update({
        where: {
            bloodRequestId: requestId,
        },
        data: {
            status: "Closed",
        }
    });
    yield (0, requestPool_1.clearPool)(requestId);
    res.data = data;
    return res;
});
exports.closeBloodRequest = closeBloodRequest;
const blockUser = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            status: "Blocked",
        }
    });
    // also logout user
    yield prismaClient_1.default.sessions.deleteMany({
        where: {
            userId,
        }
    });
    res.data = {
        message: "User blocked"
    };
    return res;
});
exports.blockUser = blockUser;
const unblockUser = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    yield prismaClient_1.default.users.updateMany({
        where: {
            userId,
        },
        data: {
            status: "Active",
        }
    });
    res.data = {
        message: "User unblocked"
    };
    return res;
});
exports.unblockUser = unblockUser;
const paginateRequests = (params) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = BloodRequestSearchParams_1.default.safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.error = error.error;
        return res;
    }
    const data = validation.data;
    return new paginator_1.default("bloodRequests", {
        where: {
            patientName: data.seed ? { contains: data.seed } : undefined,
            urgency: data.urgency ? data.urgency : undefined,
            status: data.status ? data.status : undefined
        },
        orderBy: {
            createdAt: "desc",
        },
        include: {
            users: {
                select: {
                    fullName: true,
                    email: true,
                    gender: true,
                    dob: true,
                    contact: true,
                    iconUrl: true
                }
            },
            hospitals: {
                select: {
                    name: true,
                    address: true,
                    latitude: true,
                    longitude: true
                }
            },
            _count: {
                select: {
                    acceptors: true,
                    cancellations: true
                },
            },
        },
    }, data).get();
});
exports.paginateRequests = paginateRequests;
const requestInfo = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const data = yield prismaClient_1.default.bloodRequests.findFirst({
        where: {
            bloodRequestId: requestId,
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
                            dob: true,
                            bloodGroup: true
                        }
                    }
                }
            },
            hospitals: {
                select: {
                    name: true,
                    address: true,
                    latitude: true,
                    longitude: true
                }
            },
            users: {
                select: {
                    fullName: true,
                    email: true,
                    gender: true,
                    dob: true,
                    contact: true,
                    iconUrl: true
                }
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
                        }
                    }
                }
            }
        }
    });
    res.data = data || [];
    return res;
});
exports.requestInfo = requestInfo;
