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
exports.paginateInterested = exports.removeInterest = exports.showInterest = exports.getEvents = exports.deleteEvent = exports.updateEventBanner = exports.updateEvents = exports.createEvent = void 0;
const formatValidationErrors_1 = __importDefault(require("../../utils/formatValidationErrors"));
const prismaClient_1 = __importDefault(require("../../utils/prismaClient"));
const Event_1 = __importDefault(require("../../validations/Event"));
const PaginationParams_1 = __importDefault(require("../../validations/PaginationParams"));
const paginator_1 = __importDefault(require("../../utils/paginator"));
const createEvent = (bannerIcon, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = Event_1.default.safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.error = error.error;
        res.statusCode = 400;
        return res;
    }
    const data = validation.data;
    if (!data.endDate)
        data.endDate = data.startDate;
    res.data = yield prismaClient_1.default.events.create({
        data: Object.assign({ bannerIcon }, data),
    });
    return res;
});
exports.createEvent = createEvent;
const updateEvents = (eventId, body) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = Event_1.default.safeParse(body);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.error = error.error;
        res.statusCode = 400;
        return res;
    }
    res.data = yield prismaClient_1.default.events.update({
        where: {
            eventId,
        },
        data: Object.assign({}, validation.data),
    });
    return res;
});
exports.updateEvents = updateEvents;
const updateEventBanner = (eventId, bannerIcon) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    res.data = yield prismaClient_1.default.events.update({
        where: {
            eventId,
        },
        data: {
            bannerIcon,
        },
    });
    return res;
});
exports.updateEventBanner = updateEventBanner;
const deleteEvent = (eventId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    res.data = yield prismaClient_1.default.events.update({
        where: {
            eventId,
        },
        data: {
            deletedAt: new Date(),
        },
    });
    return res;
});
exports.deleteEvent = deleteEvent;
const getEvents = (params, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = PaginationParams_1.default.safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.statusCode = 400;
        res.error = error.error;
        return res;
    }
    const data = validation.data;
    return new paginator_1.default("events", {
        orderBy: {
            createdAt: "desc",
        },
        include: {
            polls: {
                where: {
                    userId,
                },
                select: {
                    userId: true,
                }
            },
            _count: {
                select: {
                    polls: true,
                }
            },
        },
    }, data)
        .apply((data) => {
        if (!data.length)
            return data;
        const newData = data.map((event) => {
            const ev = Object.assign(Object.assign({}, event), { isInterested: event.polls.length > 0, totalInterested: event._count.polls });
            delete ev.polls;
            delete ev._count;
            return ev;
        });
        return newData;
    }).get();
});
exports.getEvents = getEvents;
const showInterest = (eventId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const event = yield prismaClient_1.default.events.findUnique({
        where: {
            eventId,
        },
    });
    if (!event) {
        res.statusCode = 404;
        res.error = { error: "Event not found" };
        return res;
    }
    const eventPoll = yield prismaClient_1.default.eventsPoll.findUnique({
        where: {
            eventId_userId: {
                eventId,
                userId,
            },
        },
    });
    if (eventPoll) {
        res.statusCode = 409;
        res.error = { error: "Event poll already exists" };
        return res;
    }
    res.data = yield prismaClient_1.default.eventsPoll.create({
        data: {
            eventId,
            userId,
        },
    });
    return res;
});
exports.showInterest = showInterest;
const removeInterest = (eventId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const eventPoll = yield prismaClient_1.default.eventsPoll.findUnique({
        where: {
            eventId_userId: {
                eventId,
                userId,
            },
        },
    });
    if (!eventPoll) {
        res.statusCode = 404;
        res.error = { error: "Event poll not found" };
        return res;
    }
    res.data = yield prismaClient_1.default.eventsPoll.delete({
        where: {
            eventId_userId: {
                eventId,
                userId,
            },
        },
    });
    return res;
});
exports.removeInterest = removeInterest;
const paginateInterested = (eventId, params) => __awaiter(void 0, void 0, void 0, function* () {
    const res = { statusCode: 200 };
    const validation = PaginationParams_1.default.safeParse(params);
    const error = (0, formatValidationErrors_1.default)(validation);
    if (error) {
        res.statusCode = 400;
        res.error = error.error;
        return res;
    }
    const data = validation.data;
    return new paginator_1.default("eventsPoll", {
        where: {
            eventId,
        },
        include: {
            users: true,
        },
        orderBy: {
            createdAt: "asc",
        },
    }, data).get();
});
exports.paginateInterested = paginateInterested;
