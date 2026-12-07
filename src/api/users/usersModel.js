"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.changePhone = exports.changeEmail = exports.changeUserName = exports.changePassword = exports.adminChangePassword = exports.getUser = exports.paginateUsers = exports.updateUserRole = exports.updateProfilePic = exports.updateProfile = exports.updateHealthProfile = exports.updateDetails = exports.registerUser = void 0;
const UserRoles_1 = __importStar(require("../../entities/UserRoles"));
const computeProfileCompletion_1 = __importDefault(require("../../utils/computeProfileCompletion"));
const dbValidation_1 = require("../../utils/dbValidation");
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const hash_1 = require("../../utils/hash");
const mapUserRoles_1 = __importDefault(require("../../utils/mapUserRoles"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const UserDetails_1 = __importDefault(require("../../validations/UserDetails"));
const UserHealthProfile_1 = __importDefault(require("../../validations/UserHealthProfile"));
const UserRegister_1 = __importDefault(require("../../validations/UserRegister"));
const WholeProfile_1 = __importDefault(require("../../validations/WholeProfile"));
const client_1 = require("@prisma/client");
const UserSearchParams_1 = __importDefault(require("../../validations/UserSearchParams"));
const paginator_1 = __importDefault(require("../../utils/paginator"));
const zod_1 = require("zod");
const matcher_1 = require("../../utils/matcher");
const updateUserGeoPoint = (userId, latitude, longitude, locationType) => __awaiter(void 0, void 0, void 0, function* () {
    const column = locationType == "home" ? "geoPoint" : "geoPointWork";
    yield prismaClient_1.default.$executeRawUnsafe(`
        UPDATE Users
        SET ${column} = POINT(${parseFloat(longitude.toString())}, ${parseFloat(latitude.toString())})
        WHERE userId = '${userId}'
    `);
});
const updateUserLocations = (userId, data) => __awaiter(void 0, void 0, void 0, function* () {
    if (data.latitude && data.longitude)
        yield updateUserGeoPoint(userId, data.latitude, data.longitude, "home");
    if (data.latitudeWork && data.longitudeWork)
        yield updateUserGeoPoint(userId, data.latitudeWork, data.longitudeWork, "work");
});
const registerUser = (body, authority) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const userValidation = UserRegister_1.default.safeParse(body);
    const userError = (0, formatValidationErrors_1.default)(userValidation);
    const wholeValidation = WholeProfile_1.default.partial().safeParse(body);
    const wholeError = (0, formatValidationErrors_1.default)(wholeValidation);
    if (userError)
        return userError;
    if (wholeError)
        return wholeError;
    if (!(yield (0, dbValidation_1.unique)("users", "email", userValidation.data.email))) {
        res.error = { error: "Email already exists." };
        return res;
    }
    if (!(yield (0, dbValidation_1.unique)("users", "username", userValidation.data.username))) {
        res.error = { error: "Username already exists." };
        return res;
    }
    const userData = userValidation.data;
    const wholeData = wholeValidation.data;
    const profileData = UserHealthProfile_1.default.partial().safeParse(wholeData).data;
    const useDetails = UserDetails_1.default.partial().safeParse(wholeData).data;
    userData.password = yield (0, hash_1.hashPassword)(userData.password);
    const requestedRole = userData.role
        ? UserRoles_1.ReverseUserRoles[userData.role]
        : UserRoles_1.default.General;
    if ((!authority && requestedRole > UserRoles_1.default.General) ||
        (authority && authority < requestedRole)) {
        res.error = {
            error: "You are unauthorized to grant this role to the user.",
        };
        return res;
    }
    // delete the role
    delete userData.role;
    const user = yield prismaClient_1.default.users.create({
        data: Object.assign(Object.assign(Object.assign({}, userData), useDetails), { userRole: requestedRole, profiles: {
                create: Object.assign({}, profileData),
            }, userStats: {
                create: {
                    receivalCount: 0,
                    donationCount: 0,
                    amountReceivedPint: 0,
                    amountDonatedPint: 0,
                    rewardPoints: 0,
                },
            } }),
        include: {
            profiles: true,
            userStats: true,
        },
        omit: { password: true },
    });
    // update profile completion
    const profileCompletion = yield (0, computeProfileCompletion_1.default)(user.userId);
    res.data = (0, mapUserRoles_1.default)(Object.assign(Object.assign({}, user), { profileCompletion }));
    res.statusCode = 200;
    return res;
});
exports.registerUser = registerUser;
// first time filling the details
const updateDetails = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = UserDetails_1.default.partial().safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    const data = validation.data;
    delete data.contact;
    const user = yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: Object.assign({}, data),
        include: {
            profiles: true,
        },
    });
    yield updateUserLocations(user.userId, data);
    // update profile completion
    const profileCompletion = yield (0, computeProfileCompletion_1.default)(user.userId);
    // check if user is healthy and update donor status
    const isResting = user.nextEligibleFrom && new Date() < user.nextEligibleFrom;
    if ((0, matcher_1.isHealthy)(user.profiles) && !isResting) {
        yield prismaClient_1.default.users.update({
            where: {
                userId,
            },
            data: {
                donorStatus: client_1.DonorStatus.Active,
            },
        });
    }
    res.data = (0, mapUserRoles_1.default)(Object.assign(Object.assign({}, user), { profileCompletion }));
    return res;
});
exports.updateDetails = updateDetails;
const updateHealthProfile = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = UserHealthProfile_1.default.partial().safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    const data = validation.data;
    const user = yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            profiles: {
                update: Object.assign({}, data),
            },
        },
        include: {
            profiles: true,
        },
    });
    // check if user is healthy and update donor status
    const isResting = user.nextEligibleFrom && new Date() < user.nextEligibleFrom;
    if ((0, matcher_1.isHealthy)(user.profiles) && !isResting) {
        yield prismaClient_1.default.users.update({
            where: {
                userId,
            },
            data: {
                donorStatus: client_1.DonorStatus.Active,
            },
        });
    }
    // update profile completion
    const profileCompletion = yield (0, computeProfileCompletion_1.default)(user.userId);
    res.data = (0, mapUserRoles_1.default)(Object.assign(Object.assign({}, user), { profileCompletion }));
    return res;
});
exports.updateHealthProfile = updateHealthProfile;
const updateProfile = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = WholeProfile_1.default.partial().safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    const data = validation.data;
    const userData = Object.assign(Object.assign({}, UserRegister_1.default.partial().safeParse(data).data), UserDetails_1.default.partial().safeParse(data).data);
    // delete userRole if present
    delete userData.role;
    delete userData.username;
    delete userData.password;
    delete userData.contact;
    // query user for existence
    let user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
        include: {
            profiles: true,
        },
    });
    if (!user) {
        res.error = { error: "User not found" };
        return res;
    }
    // allow user/admin to update email immediately if not verified
    // remove email if it's verified
    if (user.emailVerified)
        delete userData.email;
    const profile = UserHealthProfile_1.default.safeParse(data).data;
    // reassign user with updated one
    user = yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: Object.assign(Object.assign({}, userData), { profiles: {
                update: Object.assign({}, profile),
            } }),
        include: {
            profiles: true,
        },
    });
    yield updateUserLocations(userId, data);
    // update profile completion
    const profileCompletion = yield (0, computeProfileCompletion_1.default)(user.userId);
    // check if user is healthy and update donor status
    const isResting = user.nextEligibleFrom && new Date() < user.nextEligibleFrom;
    if ((0, matcher_1.isHealthy)(user.profiles) && !isResting) {
        yield prismaClient_1.default.users.update({
            where: {
                userId,
            },
            data: {
                donorStatus: client_1.DonorStatus.Active,
            },
        });
    }
    res.data = (0, mapUserRoles_1.default)(Object.assign(Object.assign({}, user), { profileCompletion }));
    return res;
});
exports.updateProfile = updateProfile;
const updateProfilePic = (userId, profileUrl) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            iconUrl: profileUrl,
        },
    });
    // update profile completion
    yield (0, computeProfileCompletion_1.default)(userId);
    res.data = { message: "Profile pic updated", profileUrl };
    return res;
});
exports.updateProfilePic = updateProfilePic;
const updateUserRole = (userId, targetRole, authority) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const role = UserRoles_1.ReverseUserRoles[targetRole];
    if (!role) {
        res.error = { error: "Invalid role" };
        return res;
    }
    const targetUser = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
    });
    if (!targetUser) {
        res.error = { error: "User not found" };
        return res;
    }
    if (targetUser.userRole >= authority) {
        res.statusCode = 403;
        res.error = {
            error: "You are unauthorized to change role of this user",
        };
        return res;
    }
    if (role > authority) {
        res.statusCode = 403;
        res.error = {
            error: "You are unauthorized to grant this role to the user.",
        };
        return res;
    }
    yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            userRole: role,
        },
    });
    res.data = { message: "Role updated" };
    return res;
});
exports.updateUserRole = updateUserRole;
const getUser = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
        include: {
            profiles: true,
            userStats: true,
        },
        omit: { password: true },
    });
    res.data = (0, mapUserRoles_1.default)(user);
    return res;
});
exports.getUser = getUser;
const paginateUsers = (params) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = UserSearchParams_1.default.safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.error = error.error;
        return res;
    }
    const data = validation.data;
    if ((data.latitude || data.longitude) && !(data.latitude && data.longitude)) {
        res.error = {
            error: "Latitude and longitude should be provided together.",
        };
        return res;
    }
    const or = [];
    const and = [];
    if (data.seed) {
        or.push({ username: { contains: data.seed } });
        or.push({ email: { contains: data.seed } });
        or.push({ fullName: { contains: data.seed } });
    }
    if (data.bloodGroup)
        and.push({ bloodGroup: data.bloodGroup });
    if (data.gender)
        and.push({ gender: data.gender });
    if (data.role)
        and.push({ userRole: UserRoles_1.ReverseUserRoles[data.role] });
    const args = {
        where: {
            AND: {
                OR: or,
                AND: and,
            },
        },
        omit: {
            password: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    };
    const result = yield new paginator_1.default("users", args, data).get();
    return (0, mapUserRoles_1.default)(result, true);
});
exports.paginateUsers = paginateUsers;
// change general users password by admin
const adminChangePassword = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const userValidation = UserRegister_1.default.pick({ password: true }).safeParse(body);
    const userError = (0, formatValidationErrors_1.default)(userValidation);
    if (userError)
        return userError;
    yield prismaClient_1.default.users.updateMany({
        where: {
            userId,
        },
        data: {
            password: yield (0, hash_1.hashPassword)(userValidation.data.password),
        },
    });
    res.data = { message: "Password updated" };
    return res;
});
exports.adminChangePassword = adminChangePassword;
const changePassword = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const userValidation = UserRegister_1.default.pick({ password: true })
        .extend({ oldPassword: zod_1.z.string() })
        .safeParse(body);
    const userError = (0, formatValidationErrors_1.default)(userValidation);
    if (userError)
        return userError;
    const user = yield prismaClient_1.default.users.findUnique({
        where: {
            userId,
        },
        select: {
            password: true,
        },
    });
    if (!user) {
        res.error = { error: "User not found" };
        return res;
    }
    if (!(yield (0, hash_1.comparePassword)(userValidation.data.oldPassword, user.password))) {
        res.error = { error: "Old password is incorrect" };
        return res;
    }
    yield prismaClient_1.default.users.updateMany({
        where: {
            userId,
        },
        data: {
            password: yield (0, hash_1.hashPassword)(userValidation.data.password),
        },
    });
    res.statusCode = 200;
    res.data = { message: "Password updated" };
    return res;
});
exports.changePassword = changePassword;
const changeUserName = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = zod_1.z
        .object({
        username: zod_1.z.string().min(5),
    })
        .safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.statusCode = 400;
        res.error = error.error;
        return res;
    }
    const { username } = validation.data;
    if (!(yield (0, dbValidation_1.unique)("users", "username", username, {
        column: "userId",
        value: userId,
    }))) {
        res.error = { error: "Username already exists." };
        return res;
    }
    yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            username,
        },
    });
    res.data = { message: "Username updated" };
    return res;
});
exports.changeUserName = changeUserName;
const changeEmail = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = zod_1.z
        .object({
        email: zod_1.z.string().email(),
    })
        .safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    const { email } = validation.data;
    if (!(yield (0, dbValidation_1.unique)("users", "email", email, {
        column: "userId",
        value: userId,
    }))) {
        res.error = { error: "Email already exists." };
        return res;
    }
    yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            email,
            emailVerified: null,
        },
    });
    res.data = { message: "Email updated" };
    res.statusCode = 200;
    return res;
});
exports.changeEmail = changeEmail;
const changePhone = (userId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 400 };
    const validation = zod_1.z
        .object({
        contact: zod_1.z.string().min(10).max(15),
    })
        .safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error)
        return error;
    const { contact } = validation.data;
    if (!(yield (0, dbValidation_1.unique)("users", "contact", contact, {
        column: "userId",
        value: userId,
    }))) {
        res.error = { error: "Phone number already taken." };
        return res;
    }
    yield prismaClient_1.default.users.update({
        where: {
            userId,
        },
        data: {
            contact,
            contactVerified: null,
        },
    });
    res.statusCode = 200;
    res.data = { message: "Phone number updated" };
    return res;
});
exports.changePhone = changePhone;
