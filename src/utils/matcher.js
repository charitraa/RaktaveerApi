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
exports.isHealthy = exports.getMatchingUsers = void 0;
const prismaClient_1 = __importDefault(require("./prismaClient"));
const constants_1 = require("../entities/constants");
const calculateDrivingDistance_1 = __importDefault(require("./calculateDrivingDistance"));
// receiver: set(donors)
const donors = new Map([
    ["ABP", new Set(["ABP", "ABN", "BP", "BN", "AP", "AN", "OP", "ON"])],
    ["ABN", new Set(["ABN", "BN", "AN", "ON"])],
    ["AP", new Set(["AP", "AN", "OP", "ON"])],
    ["AN", new Set(["AN", "ON"])],
    ["BP", new Set(["BP", "BN", "OP", "ON"])],
    ["BN", new Set(["BN", "ON"])],
    ["OP", new Set(["OP", "ON"])],
    ["ON", new Set(["ON"])],
]);
const isHealthy = (profile) => {
    profile = Object.assign({}, profile); // copy the object
    delete profile.userId;
    delete profile.profileId;
    delete profile.createdAt;
    delete profile.updatedAt;
    for (const [_, value] of Object.entries(profile))
        if (value)
            return false;
    return true;
};
exports.isHealthy = isHealthy;
const getMatchingUsers = (requestId) => __awaiter(void 0, void 0, void 0, function* () {
    const request = yield prismaClient_1.default.bloodRequests.findUnique({
        where: {
            bloodRequestId: requestId,
        },
        select: {
            bloodGroup: true,
            hospitals: {
                select: {
                    latitude: true,
                    longitude: true,
                },
            },
            users: {
                select: {
                    userId: true,
                },
            },
        },
    });
    if (!request)
        return [];
    const userCols = "userId, bloodGroup, latitude, longitude ";
    const matchingDonors = donors.get(request.bloodGroup);
    const users = yield prismaClient_1.default.$queryRawUnsafe(`SELECT ${userCols}
        FROM Users
        WHERE profileCompletion = 100
        AND userId != '${request.users.userId}'
        AND donorStatus='Active'
        AND (ST_Distance_Sphere(
            geoPoint,
            point(${request.hospitals.longitude}, ${request.hospitals.latitude})
        ) / 1000 <= ${constants_1.MAX_DISTANCE_RADIAL}
        OR ST_Distance_Sphere(
            geoPointWork,
            point(${request.hospitals.longitude}, ${request.hospitals.latitude})
        ) / 1000 <= ${constants_1.MAX_DISTANCE_RADIAL})
        AND bloodGroup IN (${Array.from(matchingDonors)
        .map((bloodGroup) => `'${bloodGroup}'`)
        .join(", ")});`);
    // return await filterByRoadDistance(request.hospitals, users);
    return users.map(user => user.userId);
});
exports.getMatchingUsers = getMatchingUsers;
const filterByRoadDistance = (location, users) => __awaiter(void 0, void 0, void 0, function* () {
    if (!users.length)
        return [];
    const distances = yield (0, calculateDrivingDistance_1.default)(location, users.map(user => ({ latitude: user.latitude, longitude: user.longitude })));
    console.log(distances);
    return users.filter((_, i) => distances[i] <= constants_1.MAX_DISTANCE_ROAD)
        .map(user => user.userId);
});
