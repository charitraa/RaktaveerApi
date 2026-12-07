"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const MessageData = zod_1.z.object({
    receiverId: zod_1.z.string({ required_error: "Receiver ID is required" }),
    message: zod_1.z.string({ required_error: "Message is required" }),
});
exports.default = MessageData;
