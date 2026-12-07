"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const Event = zod_1.z.object({
    title: zod_1.z.string({ required_error: "Title is required" }),
    description: zod_1.z.string({ required_error: "Description is required" }),
    startDate: zod_1.z.coerce.date({ required_error: "Start Date is required" }),
    endDate: zod_1.z.coerce.date({ required_error: "End Date is required" }).optional(),
    venue: zod_1.z.string({ required_error: "Location is required" }),
});
exports.default = Event;
