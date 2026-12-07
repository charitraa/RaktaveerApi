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
exports.getExternalDonations = exports.rejectExternalDonation = exports.approveExternalDonation = exports.createExternalDonation = void 0;
const client_1 = require("@prisma/client");
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const zod_1 = require("zod");
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const logging_1 = __importDefault(require("../../utils/logging"));
const path_1 = __importDefault(require("path"));
const fs_1 = require("fs");
const PaginationParams_1 = __importDefault(require("../../validations/PaginationParams"));
const paginator_1 = __importDefault(require("../../utils/paginator"));
const notifier_1 = require("../../utils/notifier");
const approvalModel_1 = require("../completionApprovals/approvalModel");
const ExternalDonationSchema = zod_1.z.object({
    donationDate: zod_1.z.coerce.date(),
});
const updateTransactionAndStats = (donorId, amountPint, transactionDate) => __awaiter(void 0, void 0, void 0, function* () {
    // update transactions
    yield prismaClient_1.default.transactions.create({
        data: {
            userId: donorId,
            amountPint,
            transactionDate,
            type: "Donated",
            bloodRequestId: null,
            rewardsGained: (0, approvalModel_1.calculateRewardsGained)(amountPint),
        },
    });
    // calculate donor statistics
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
    // update donor stats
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
const updateEligibility = (donation) => __awaiter(void 0, void 0, void 0, function* () {
    const currentEligibility = donation.users.nextEligibleFrom || new Date();
    const donatedOn = donation.donationDate;
    const supposedNextEligibleFrom = new Date(donatedOn.setMonth(donatedOn.getMonth() + 3));
    const nextEligibleFrom = currentEligibility > supposedNextEligibleFrom
        ? currentEligibility
        : supposedNextEligibleFrom;
    yield prismaClient_1.default.users.update({
        where: { userId: donation.users.userId },
        data: {
            nextEligibleFrom,
            donorStatus: nextEligibleFrom > new Date()
                ? client_1.DonorStatus.Inactive
                : client_1.DonorStatus.Active,
        },
    });
});
const createExternalDonation = (userId, body, certificatePic) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = ExternalDonationSchema.safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        // clear file
        try {
            yield fs_1.promises.unlink(path_1.default.resolve(certificatePic));
        }
        catch (error) {
            logging_1.default.error(error.message, { stack: error.stack });
        }
        res.error = error.error;
        return res;
    }
    const { donationDate } = validation.data;
    const donation = yield prismaClient_1.default.externalDonations.create({
        data: {
            donationDate,
            amountPint: 1,
            certificatePic,
            userId,
        },
        include: { users: true },
    });
    // notify admins
    yield (0, notifier_1.notifyExternalDonationRequest)(donation);
    res.statusCode = 200;
    res.data = donation;
    return res;
});
exports.createExternalDonation = createExternalDonation;
const approveExternalDonation = (donationId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    // donation exists
    const donation = yield prismaClient_1.default.externalDonations.findUnique({
        where: { donationId },
        include: { users: true },
    });
    if (!donation) {
        res.error = "Donation not found";
        return res;
    }
    res.data = yield prismaClient_1.default.externalDonations.update({
        where: { donationId },
        data: { status: client_1.EDonationConfirmationStatus.Approved },
    });
    // update donor status
    yield updateEligibility(donation);
    // update transaction and stats
    yield updateTransactionAndStats(donation.users.userId, donation.amountPint, donation.donationDate);
    // notify user
    yield (0, notifier_1.notifyExternalDonationApproval)(donation);
    res.statusCode = 200;
    return res;
});
exports.approveExternalDonation = approveExternalDonation;
const rejectExternalDonation = (donationId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    // donation exists
    const donation = yield prismaClient_1.default.externalDonations.findUnique({
        where: { donationId },
        include: { users: true },
    });
    if (!donation) {
        res.error = "Donation not found";
        return res;
    }
    res.data = yield prismaClient_1.default.externalDonations.update({
        where: { donationId },
        data: { status: client_1.EDonationConfirmationStatus.Rejected },
    });
    // notify user
    yield (0, notifier_1.notifyExternalDonationRejection)(donation);
    res.statusCode = 200;
    return res;
});
exports.rejectExternalDonation = rejectExternalDonation;
const getExternalDonations = (params) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = PaginationParams_1.default.safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.error = error.error;
        return res;
    }
    return new paginator_1.default("externalDonations", {
        where: {},
        orderBy: {
            createdAt: "desc",
        },
        include: {
            users: {
                select: {
                    userId: true,
                    iconUrl: true,
                    username: true,
                    fullName: true,
                    email: true,
                    contact: true,
                }
            }
        }
    }, validation.data).get();
});
exports.getExternalDonations = getExternalDonations;
