"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const Hospital = zod_1.z.object({
    name: zod_1.z.string({ required_error: "Name is required" }),
    address: zod_1.z.string({ required_error: "Address is required" }),
    latitude: zod_1.z.string().regex(/^-?\d+(\.\d+)?$/, { message: "Latitude should be a number between -90 and 90" }).refine((val) => {
        const latitude = parseFloat(val);
        return latitude >= -90 && latitude <= 90;
    }, { message: "Latitude should be a number between -90 and 90" }),
    longitude: zod_1.z.string().regex(/^-?\d+(\.\d+)?$/, { message: "Longitude should be a number between -180 and 180" }).refine((val) => {
        const longitude = parseFloat(val);
        return longitude >= -180 && longitude <= 180;
    }, { message: "Longitude should be a number between -180 and 180" }),
});
exports.default = Hospital;
