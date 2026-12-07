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
exports.notifyExternalDonationRequest = exports.notifyExternalDonationRejection = exports.notifyExternalDonationApproval = exports.notifyAcceptedRequestCancellation = exports.notifyCompletionRequestApproval = exports.notifyCompletionRequestRejection = exports.notifyRequestorOnDonorAccept = exports.notifyRequestorOnRejection = exports.notifyRequestorOnApproval = exports.notifyDonationCompletionRequest = exports.notifyBloodRequestApproval = exports.notifyBloodRequestCreation = void 0;
const UserRoles_1 = __importDefault(require("../entities/UserRoles"));
const prismaClient_1 = __importDefault(require("./prismaClient"));
const pushNotification_1 = require("./pushNotification");
const getAdmins = () => __awaiter(void 0, void 0, void 0, function* () {
    return prismaClient_1.default.users.findMany({
        where: {
            userRole: {
                gte: UserRoles_1.default.Admin,
            },
            status: "Active",
        },
        select: {
            userId: true,
            sessions: {
                where: {
                    expiresAt: {
                        gte: new Date(),
                    },
                    deviceId: {
                        not: null
                    }
                }
            }
        },
    });
});
const notifyBloodRequestCreation = (request) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const requester = yield prismaClient_1.default.users.findUnique({
        where: {
            userId: request.userId,
        },
        select: {
            userId: true,
            fullName: true,
            iconUrl: true,
        },
    });
    const admins = yield getAdmins();
    // extract multiple deviceId of each admins
    const deviceIds = [];
    admins.forEach((admin) => {
        admin.sessions.forEach((session) => {
            var _a;
            deviceIds.push((_a = session.deviceId) !== null && _a !== void 0 ? _a : '');
        });
    });
    yield prismaClient_1.default.notifications.createMany({
        data: admins.map((admin) => {
            return {
                userId: admin.userId,
                body: `${requester === null || requester === void 0 ? void 0 : requester.fullName} requested blood for ${request.patientName}`,
                title: `${request.amountPint} Pint ${request.bloodGroup} blood required for ${request.patientName}`,
                iconUrl: requester === null || requester === void 0 ? void 0 : requester.iconUrl,
            };
        }),
    });
    // send push notifications
    yield (0, pushNotification_1.sendBulkNotifications)(deviceIds, `${request.amountPint} Pint ${request.bloodGroup} blood required for ${request.patientName}`, `${requester === null || requester === void 0 ? void 0 : requester.fullName} requested blood for ${request.patientName}`, (_a = requester === null || requester === void 0 ? void 0 : requester.iconUrl) !== null && _a !== void 0 ? _a : undefined);
});
exports.notifyBloodRequestCreation = notifyBloodRequestCreation;
// notify or broadcast the request to all matching users
const notifyBloodRequestApproval = (request, userIds) => __awaiter(void 0, void 0, void 0, function* () {
    // extract multiple deviceId of each users
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: {
                in: userIds
            },
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    yield prismaClient_1.default.notifications.createMany({
        data: userIds.map((user) => {
            return {
                userId: user,
                title: `Blood request received for ${request.patientName}`,
                body: `${request.patientName} needs blood and you are a match!!`,
            };
        }),
    });
    // send push notifications
    yield (0, pushNotification_1.sendBulkNotifications)(deviceIds, `Blood request received for ${request.patientName}`, `${request.patientName} needs blood and you are a match!!`);
});
exports.notifyBloodRequestApproval = notifyBloodRequestApproval;
const notifyDonationCompletionRequest = (completionId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const admins = yield getAdmins();
    // extract multiple deviceId of each admins
    const deviceIds = [];
    admins.forEach((admin) => {
        admin.sessions.forEach((session) => {
            var _a;
            deviceIds.push((_a = session.deviceId) !== null && _a !== void 0 ? _a : '');
        });
    });
    const completion = yield prismaClient_1.default.donationConfirmations.findUnique({
        where: {
            donorConfirmationId: completionId,
        },
        select: {
            amountPint: true,
            users: {
                select: {
                    fullName: true,
                    iconUrl: true,
                },
            },
        },
    });
    yield prismaClient_1.default.notifications.createMany({
        data: admins.map((admin) => {
            return {
                userId: admin.userId,
                title: `${completion === null || completion === void 0 ? void 0 : completion.users.fullName} completed donation`,
                body: `I donated ${completion === null || completion === void 0 ? void 0 : completion.amountPint} Pint blood, please verify`,
                iconUrl: completion === null || completion === void 0 ? void 0 : completion.users.iconUrl,
            };
        }),
    });
    // send push notifications
    yield (0, pushNotification_1.sendBulkNotifications)(deviceIds, `${completion === null || completion === void 0 ? void 0 : completion.users.fullName} completed donation`, `I donated ${completion === null || completion === void 0 ? void 0 : completion.amountPint} Pint blood, please verify`, (_a = completion === null || completion === void 0 ? void 0 : completion.users.iconUrl) !== null && _a !== void 0 ? _a : undefined);
});
exports.notifyDonationCompletionRequest = notifyDonationCompletionRequest;
// notify the one who requested blood, when approved by admin
const notifyRequestorOnApproval = (request) => __awaiter(void 0, void 0, void 0, function* () {
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: request.userId,
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    yield prismaClient_1.default.notifications.create({
        data: {
            userId: request.userId,
            body: "Your blood request has been approved",
            title: "Blood request approved",
        },
    });
    // send push notifications
    yield (0, pushNotification_1.sendMultiNotifications)(deviceIds, "Blood request approved", "Your blood request has been approved");
});
exports.notifyRequestorOnApproval = notifyRequestorOnApproval;
const notifyRequestorOnRejection = (request) => __awaiter(void 0, void 0, void 0, function* () {
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: request.userId,
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    yield prismaClient_1.default.notifications.create({
        data: {
            userId: request.userId,
            body: "Your blood request has been rejected",
            title: "Blood request rejected",
        },
    });
    // send push notifications
    yield (0, pushNotification_1.sendMultiNotifications)(deviceIds, "Blood request rejected", "Your blood request has been rejected");
});
exports.notifyRequestorOnRejection = notifyRequestorOnRejection;
const notifyRequestorOnDonorAccept = (donorId, request) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: request.userId,
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    const donor = yield prismaClient_1.default.users.findUnique({
        where: {
            userId: donorId,
        },
        select: {
            userId: true,
            fullName: true,
            iconUrl: true,
        },
    });
    yield prismaClient_1.default.notifications.create({
        data: {
            userId: request.userId,
            body: `${donor === null || donor === void 0 ? void 0 : donor.fullName} accepted your blood request`,
            title: `${donor === null || donor === void 0 ? void 0 : donor.fullName} accepted your blood request`,
            iconUrl: donor === null || donor === void 0 ? void 0 : donor.iconUrl,
        },
    });
    // send push notifications
    yield (0, pushNotification_1.sendMultiNotifications)(deviceIds, `${donor === null || donor === void 0 ? void 0 : donor.fullName} accepted your blood request`, `${donor === null || donor === void 0 ? void 0 : donor.fullName} accepted your blood request`, (_a = donor === null || donor === void 0 ? void 0 : donor.iconUrl) !== null && _a !== void 0 ? _a : undefined);
});
exports.notifyRequestorOnDonorAccept = notifyRequestorOnDonorAccept;
const notifyCompletionRequestRejection = (form) => __awaiter(void 0, void 0, void 0, function* () {
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: form.userId,
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    yield prismaClient_1.default.notifications.create({
        data: {
            userId: form.userId,
            body: "Your donation completion request has been rejected",
            title: "Completion request rejection",
        },
    });
    // send push notifications
    yield (0, pushNotification_1.sendMultiNotifications)(deviceIds, "Completion request rejection", "Your donation completion request has been rejected");
});
exports.notifyCompletionRequestRejection = notifyCompletionRequestRejection;
const notifyCompletionRequestApproval = (form) => __awaiter(void 0, void 0, void 0, function* () {
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: form.userId,
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    yield prismaClient_1.default.notifications.create({
        data: {
            userId: form.userId,
            body: "Your donation completion request has been approved",
            title: "Completion request approval",
        },
    });
    // send push notifications
    yield (0, pushNotification_1.sendMultiNotifications)(deviceIds, "Completion request approval", "Your donation completion request has been approved");
});
exports.notifyCompletionRequestApproval = notifyCompletionRequestApproval;
const notifyAcceptedRequestCancellation = (requestId, donorId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const request = yield prismaClient_1.default.bloodRequests.findUnique({
        where: {
            bloodRequestId: requestId,
        },
        select: {
            patientName: true,
            userId: true
        },
    });
    const donor = yield prismaClient_1.default.users.findUnique({
        where: {
            userId: donorId,
        },
        select: {
            userId: true,
            fullName: true,
            iconUrl: true,
        },
    });
    const admins = yield getAdmins();
    const deviceIds = [];
    admins.forEach(admin => {
        admin.sessions.forEach(session => {
            var _a;
            deviceIds.push((_a = session.deviceId) !== null && _a !== void 0 ? _a : '');
        });
    });
    yield prismaClient_1.default.notifications.createMany({
        data: admins.map((admin) => {
            return {
                userId: admin.userId,
                body: `${donor === null || donor === void 0 ? void 0 : donor.fullName} aborted the donation for ${request.patientName}`,
                title: `${donor === null || donor === void 0 ? void 0 : donor.fullName} aborted the donation`,
                iconUrl: donor === null || donor === void 0 ? void 0 : donor.iconUrl,
            };
        }),
    });
    yield prismaClient_1.default.notifications.create({
        data: {
            userId: request.userId,
            body: `${donor === null || donor === void 0 ? void 0 : donor.fullName} aborted the donation process for ${request.patientName}`,
            title: `${donor === null || donor === void 0 ? void 0 : donor.fullName} aborted your donation request`,
            iconUrl: donor === null || donor === void 0 ? void 0 : donor.iconUrl,
        },
    });
    // send push notification to receiver
    const receiverIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: request.userId,
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    // send push notification to receiver
    yield (0, pushNotification_1.sendMultiNotifications)(receiverIds, `${donor === null || donor === void 0 ? void 0 : donor.fullName} aborted your donation request`, `${donor === null || donor === void 0 ? void 0 : donor.fullName} aborted the donation process for ${request.patientName}`, (_a = donor === null || donor === void 0 ? void 0 : donor.iconUrl) !== null && _a !== void 0 ? _a : undefined);
    // send push notifications to admins
    yield (0, pushNotification_1.sendBulkNotifications)(deviceIds, `${donor === null || donor === void 0 ? void 0 : donor.fullName} aborted the donation`, `${donor === null || donor === void 0 ? void 0 : donor.fullName} aborted the donation for ${request.patientName}`, (_b = donor === null || donor === void 0 ? void 0 : donor.iconUrl) !== null && _b !== void 0 ? _b : undefined);
});
exports.notifyAcceptedRequestCancellation = notifyAcceptedRequestCancellation;
const notifyExternalDonationApproval = (donation) => __awaiter(void 0, void 0, void 0, function* () {
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: donation.users.userId,
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    yield prismaClient_1.default.notifications.create({
        data: {
            userId: donation.users.userId,
            body: "Your blood donation certificate has been approved",
            title: "Donation Certificate approved",
            iconUrl: donation.certificatePic,
        },
    });
    // send push notification
    yield (0, pushNotification_1.sendMultiNotifications)(deviceIds, "Donation Certificate approved", "Your blood donation certificate has been approved", donation.certificatePic);
});
exports.notifyExternalDonationApproval = notifyExternalDonationApproval;
const notifyExternalDonationRejection = (donation) => __awaiter(void 0, void 0, void 0, function* () {
    const deviceIds = (yield prismaClient_1.default.sessions.findMany({
        where: {
            expiresAt: {
                gte: new Date(),
            },
            deviceId: {
                not: null
            },
            userId: donation.users.userId,
        },
        select: {
            deviceId: true
        }
    })).map(session => { var _a; return (_a = session.deviceId) !== null && _a !== void 0 ? _a : ''; });
    yield prismaClient_1.default.notifications.create({
        data: {
            userId: donation.users.userId,
            body: "Your blood donation certificate has been rejected",
            title: "Donation Certificate rejected",
            iconUrl: donation.certificatePic,
        },
    });
    // send push notification
    yield (0, pushNotification_1.sendMultiNotifications)(deviceIds, "Donation Certificate rejected", "Your blood donation certificate has been rejected", donation.certificatePic);
});
exports.notifyExternalDonationRejection = notifyExternalDonationRejection;
const notifyExternalDonationRequest = (donation) => __awaiter(void 0, void 0, void 0, function* () {
    const admins = yield getAdmins();
    const deviceIds = [];
    admins.forEach(admin => {
        admin.sessions.forEach(session => {
            var _a;
            deviceIds.push((_a = session.deviceId) !== null && _a !== void 0 ? _a : '');
        });
    });
    yield prismaClient_1.default.notifications.createMany({
        data: admins.map((admin) => {
            return {
                userId: admin.userId,
                body: `${donation.users.fullName} has uploaded a new blood donation certificate, please verify`,
                title: "Certificate verification requested",
                iconUrl: donation.certificatePic,
            };
        }),
    });
    // send push notifications to admins
    yield (0, pushNotification_1.sendBulkNotifications)(deviceIds, "Certificate verification requested", `${donation.users.fullName} has uploaded a new blood donation certificate, please verify`, donation.certificatePic);
});
exports.notifyExternalDonationRequest = notifyExternalDonationRequest;
