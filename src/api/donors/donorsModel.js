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
exports.getRecentDonors = exports.viewBloodRequests = exports.viewRequestInfo = exports.cancelAcceptedRequest = exports.sendDonationCompletion = exports.viewAcceptedRequests = exports.acceptBloodRequest = void 0;
const paginator_1 = __importDefault(require("../../utils/paginator"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const PaginationParams_1 = __importDefault(require("../../validations/PaginationParams"));
const zod_1 = require("zod");
const dbValidation_1 = require("../../utils/dbValidation");
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const notifier_1 = require("../../utils/notifier");
const acceptBloodRequest = (userId, requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const request = yield prismaClient_1.default.bloodRequests.findFirst({
        where: {
            bloodRequestId: requestId,
        },
        include: {
            pool: {
                where: {
                    bloodRequestId: requestId,
                    userId,
                },
            },
        },
    });
    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
    if (!request ||
        request.status !== "Ongoing" ||
        request.requiredDate < todayStart ||
        !request.pool.length) {
        res.statusCode = 400;
        res.error = { error: "Either the request isn't accepting donors anymore, or you're not a match!" };
        return res;
    }
    res.data = yield prismaClient_1.default.acceptors.create({
        data: {
            userId,
            bloodRequestId: requestId,
        },
    });
    // also update the pool
    yield prismaClient_1.default.requestPool.update({
        where: {
            bloodRequestId_userId: {
                bloodRequestId: requestId,
                userId
            }
        },
        data: {
            accepted: true
        }
    });
    // notify requestor
    yield (0, notifier_1.notifyRequestorOnDonorAccept)(userId, request);
    return res;
});
exports.acceptBloodRequest = acceptBloodRequest;
const viewAcceptedRequests = (userId, params) => __awaiter(void 0, void 0, void 0, function* () {
    return new paginator_1.default("acceptors", {
        where: {
            userId,
            bloodRequests: {
                status: "Ongoing",
            },
        },
        include: {
            bloodRequests: {
                include: {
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
                            userId: true,
                            fullName: true,
                            email: true,
                            contact: true,
                            iconUrl: true,
                            gender: true,
                            dob: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    }, params).get();
});
exports.viewAcceptedRequests = viewAcceptedRequests;
const sendDonationCompletion = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validations = yield zod_1.z
        .object({
        requestId: zod_1.z
            .string()
            .refine((val) => __awaiter(void 0, void 0, void 0, function* () { return yield (0, dbValidation_1.exists)("bloodRequests", "bloodRequestId", val); }), { message: "Blood request not found" }),
    })
        .safeParseAsync(body);
    const error = (0, formatValidationErrors_1.default)(validations);
    if (error) {
        res.statusCode = 400;
        res.error = error;
        return res;
    }
    const data = validations.data;
    const completion = yield prismaClient_1.default.donationConfirmations.create({
        data: {
            amountPint: 1,
            bloodRequestId: data.requestId,
            userId,
        },
    });
    // notify admins
    yield (0, notifier_1.notifyDonationCompletionRequest)(completion.donorConfirmationId);
    res.data = completion;
    return res;
});
exports.sendDonationCompletion = sendDonationCompletion;
const cancelAcceptedRequest = (userId, requestId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validations = zod_1.z
        .object({
        reason: zod_1.z.string({ required_error: "Reason is required" }),
    })
        .safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validations);
    if (error) {
        res.statusCode = 400;
        res.error = error;
        return res;
    }
    const data = validations.data;
    yield prismaClient_1.default.cancellationReasons.create({
        data: {
            reason: data.reason,
            bloodRequestId: requestId,
            userId,
        },
    });
    yield prismaClient_1.default.acceptors.deleteMany({
        where: {
            bloodRequestId: requestId,
            userId,
        },
    });
    // notify receiver & admins
    yield (0, notifier_1.notifyAcceptedRequestCancellation)(requestId, userId);
    res.data = { message: "Request cancelled disgracefully.!" };
    return res;
});
exports.cancelAcceptedRequest = cancelAcceptedRequest;
const viewRequestInfo = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200, data: {} };
    const data = yield prismaClient_1.default.bloodRequests.findFirst({
        where: {
            bloodRequestId: requestId,
        },
        include: {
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
                    userId: true,
                    fullName: true,
                    email: true,
                    contact: true,
                    iconUrl: true,
                    gender: true,
                    dob: true,
                },
            },
        },
    });
    res.data = data || [];
    return res;
});
exports.viewRequestInfo = viewRequestInfo;
const viewBloodRequests = (userId, params) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = PaginationParams_1.default.safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.statusCode = 400;
        res.error = error.error;
        return res;
    }
    const data = validation.data;
    const today = new Date();
    const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return new paginator_1.default("requestPool", {
        where: {
            userId,
            requiredDate: {
                gte: startDate,
            },
            accepted: false,
        },
        include: {
            requests: {
                select: {
                    bloodType: true,
                    status: true,
                    requiredDate: true,
                    bloodGroup: true,
                    patientName: true,
                    department: true,
                    ward: true,
                    amountPint: true,
                    sex: true,
                    urgency: true,
                    age: true,
                    hospitals: {
                        select: {
                            name: true,
                            latitude: true,
                            longitude: true,
                            address: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    }, data).get();
});
exports.viewBloodRequests = viewBloodRequests;
const getRecentDonors = () => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    res.data = yield prismaClient_1.default.transactions.findMany({
        where: {
            type: "Donated",
        },
        select: {
            amountPint: true,
            users: {
                select: {
                    userId: true,
                    fullName: true,
                    email: true,
                    contact: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
        take: 10,
    });
    return res;
});
exports.getRecentDonors = getRecentDonors;
