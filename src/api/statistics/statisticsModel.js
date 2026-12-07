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
exports.topUsersByYear = exports.getTopUsers = exports.getBasicUserStatistics = void 0;
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const getBasicUserStatistics = () => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const totalUsers = yield prismaClient_1.default.users.count();
    const totalProfileCompletedUsers = yield prismaClient_1.default.users.count({
        where: {
            profileCompletion: 100
        }
    });
    const maleFemaleUsers = yield prismaClient_1.default.users.groupBy({
        by: ['gender'],
        _count: {
            userId: true
        }
    });
    const bloodGroupsUsers = yield prismaClient_1.default.users.groupBy({
        by: ['bloodGroup'],
        _count: {
            userId: true
        }
    });
    const ratio = {
        Male: 0,
        Female: 0,
        Others: 0
    };
    maleFemaleUsers.forEach(({ gender, _count }) => ratio[gender] = _count.userId);
    res.data = {
        totalUsers,
        totalProfileCompletedUsers,
        genderRatio: Object.assign({ Male: 0, Female: 0, Others: 0 }, ratio),
        bloodGroupsUsers
    };
    return res;
});
exports.getBasicUserStatistics = getBasicUserStatistics;
const getTopUsers = () => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    res.data = yield prismaClient_1.default.userStats.findMany({
        where: {
            amountDonatedPint: {
                gt: 0
            },
            rewardPoints: {
                gt: 0
            }
        },
        orderBy: {
            rewardPoints: 'desc'
        },
        select: {
            userId: true,
            rewardPoints: true,
            amountDonatedPint: true,
            users: {
                select: {
                    userId: true,
                    fullName: true,
                    email: true,
                    username: true,
                    iconUrl: true,
                }
            }
        },
        take: 10
    });
    return res;
});
exports.getTopUsers = getTopUsers;
const topUsersByYear = (year) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const startDate = new Date(year, 0, 1, 0, 0, 0, 0);
    const endDate = new Date(year, 11, 31, 23, 59, 59, 999);
    const users = yield prismaClient_1.default.transactions.groupBy({
        by: ['userId'],
        where: {
            createdAt: {
                gte: startDate,
                lte: endDate
            }
        },
        _sum: {
            rewardsGained: true
        },
        orderBy: {
            _sum: {
                rewardsGained: 'desc'
            }
        },
        take: 10
    });
    const userRewardsMap = new Map();
    users.forEach(user => {
        userRewardsMap.set(user.userId, user._sum.rewardsGained || 0);
    });
    const info = yield prismaClient_1.default.users.findMany({
        where: {
            userId: {
                in: users.map(user => user.userId)
            }
        },
        select: {
            userId: true,
            fullName: true,
            email: true,
            username: true
        }
    });
    res.data = info.map(user => {
        const rewards = userRewardsMap.get(user.userId);
        return {
            userId: user.userId,
            fullName: user.fullName,
            email: user.email,
            username: user.username,
            rewards
        };
    }).sort((a, b) => b.rewards - a.rewards);
    return res;
});
exports.topUsersByYear = topUsersByYear;
