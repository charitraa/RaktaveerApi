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
exports.paginateCompletionRequests = exports.editCompletionRequest = exports.rejectCompletionRequest = exports.approveCompletionRequest = exports.calculateRewardsGained = void 0;
const client_1 = require("@prisma/client");
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const Approvals_1 = __importDefault(require("../../validations/Approvals"));
const PaginationParams_1 = __importDefault(require("../../validations/PaginationParams"));
const zod_1 = require("zod");
const notifier_1 = require("../../utils/notifier");
const paginator_1 = __importDefault(require("../../utils/paginator"));
const calculateRewardsGained = (amountPint) => {
    const pint = 473.176; //ml
    return Math.round(amountPint * pint * 1.885);
};
exports.calculateRewardsGained = calculateRewardsGained;
const updateTransaction = (donorId, amountPint, requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const request = yield prismaClient_1.default.bloodRequests.findFirst({
        where: {
            bloodRequestId: requestId,
        },
    });
    if (!request)
        return;
    yield prismaClient_1.default.transactions.createMany({
        data: [
            {
                userId: donorId,
                amountPint,
                bloodRequestId: requestId,
                transactionDate: request.requiredDate,
                type: "Donated",
                rewardsGained: (0, exports.calculateRewardsGained)(amountPint),
            },
            {
                userId: request.userId,
                amountPint,
                bloodRequestId: requestId,
                transactionDate: request.requiredDate,
                type: "Received",
                rewardsGained: 0,
            },
        ],
    });
});
const updateStatistics = (receiverId, donorId) => __awaiter(void 0, void 0, void 0, function* () {
    const donorStats = yield prismaClient_1.default.transactions.aggregate({
        where: {
            userId: donorId,
            type: "Donated",
        },
        _sum: {
            rewardsGained: true,
            amountPint: true,
        },
    });
    const receiverStats = yield prismaClient_1.default.transactions.aggregate({
        where: {
            userId: receiverId,
            type: "Received",
        },
        _sum: {
            amountPint: true,
        },
    });
    yield prismaClient_1.default.userStats.updateMany({
        where: {
            userId: receiverId,
        },
        data: {
            amountReceivedPint: receiverStats._sum.amountPint,
            receivalCount: {
                increment: 1,
            },
        },
    });
    yield prismaClient_1.default.userStats.updateMany({
        where: {
            userId: donorId,
        },
        data: {
            amountDonatedPint: donorStats._sum.amountPint,
            donationCount: {
                increment: 1,
            },
            rewardPoints: {
                increment: donorStats._sum.rewardsGained,
            },
        },
    });
});
const approveCompletionRequest = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const completionRequest = yield prismaClient_1.default.donationConfirmations.update({
        where: {
            donorConfirmationId: requestId,
        },
        data: {
            status: "Approved",
        },
        include: {
            requests: true,
        },
    });
    const bloodRequest = yield prismaClient_1.default.bloodRequests.findFirst({
        where: {
            bloodRequestId: completionRequest.bloodRequestId,
        },
    });
    if (!completionRequest || !bloodRequest) {
        res.statusCode = 400;
        res.error = {
            error: "Request not found",
        };
        return res;
    }
    const { userId, amountPint, bloodRequestId } = completionRequest;
    // update transaction for receiver and donor
    yield updateTransaction(userId, amountPint, bloodRequestId);
    // update statistics table of receiver and donor
    yield updateStatistics(bloodRequest.userId, userId);
    // update request acceptor status
    yield prismaClient_1.default.acceptors.updateMany({
        where: {
            bloodRequestId: bloodRequest.bloodRequestId,
            userId: userId,
        },
        data: {
            hasDonated: true,
        },
    });
    // update donor status
    const donationDate = completionRequest.requests.requiredDate;
    yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            donorStatus: client_1.DonorStatus.Resting,
            nextEligibleFrom: new Date(donationDate.setMonth(donationDate.getMonth() + 3)), // 3 months after
        },
    });
    res.data = {
        message: "Completion request approved",
    };
    // notify donor
    yield (0, notifier_1.notifyCompletionRequestApproval)(completionRequest);
    return res;
});
exports.approveCompletionRequest = approveCompletionRequest;
const rejectCompletionRequest = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const data = yield prismaClient_1.default.donationConfirmations.update({
        where: {
            donorConfirmationId: requestId,
        },
        data: {
            status: "Rejected",
        },
    });
    // notify donor
    yield (0, notifier_1.notifyCompletionRequestRejection)(data);
    res.data = data;
    return res;
});
exports.rejectCompletionRequest = rejectCompletionRequest;
const editCompletionRequest = (requestId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = yield Approvals_1.default.safeParseAsync(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    const data = yield prismaClient_1.default.donationConfirmations.update({
        where: {
            donorConfirmationId: requestId,
        },
        data: Object.assign({}, validation.data),
    });
    res.data = data;
    return res;
});
exports.editCompletionRequest = editCompletionRequest;
const paginateCompletionRequests = (params, requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = PaginationParams_1.default.extend({
        status: zod_1.z.nativeEnum(client_1.EDonationConfirmationStatus).optional(),
    }).safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.error = error.error;
        return res;
    }
    const data = validation.data;
    const and = {};
    if (data.status)
        and.status = data.status;
    if (data.seed)
        and.users = {
            fullName: {
                contains: data.seed,
            },
        };
    return new paginator_1.default("donationConfirmations", {
        where: Object.assign({ bloodRequestId: requestId }, and),
        orderBy: {
            createdAt: "desc",
        },
        include: {
            users: {
                select: {
                    fullName: true,
                    email: true,
                    contact: true,
                    bloodGroup: true,
                    gender: true,
                    dob: true,
                },
            },
            requests: {
                select: {
                    amountPint: true,
                    patientName: true,
                    bloodGroup: true,
                    sex: true,
                    age: true,
                    requiredDate: true,
                    users: {
                        select: {
                            fullName: true,
                            contact: true,
                            email: true,
                        },
                    },
                },
            },
        },
    }, data).get();
});
exports.paginateCompletionRequests = paginateCompletionRequests;
