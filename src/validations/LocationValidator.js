"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const LocationValidator = zod_1.z.object({
    latitude: zod_1.z
        .string()
        .regex(/^-?\d+(\.\d+)?$/, { message: "Latitude should be a number between -90 and 90" })
        .refine((val) => {
        const latitude = parseFloat(val);
        return !isNaN(latitude) && latitude >= -90 && latitude <= 90;
    }, { message: "Latitude should be a number between -90 and 90" })
        .optional(),
    longitude: zod_1.z
        .string()
        .regex(/^-?\d+(\.\d+)?$/, { message: "Longitude should be a number between -180 and 180" })
        .refine((val) => {
        const longitude = parseFloat(val);
        return !isNaN(longitude) && longitude >= -180 && longitude <= 180;
    }, { message: "Longitude should be a number between -180 and 180" })
        .optional(),
    latitudeWork: zod_1.z
        .string()
        .regex(/^-?\d+(\.\d+)?$/, { message: "Latitude should be a number between -90 and 90" })
        .refine((val) => {
        const latitude = parseFloat(val);
        return !isNaN(latitude) && latitude >= -90 && latitude <= 90;
    }, { message: "Latitude should be a number between -90 and 90" })
        .optional(),
    longitudeWork: zod_1.z
        .string()
        .regex(/^-?\d+(\.\d+)?$/, { message: "Longitude should be a number between -180 and 180" })
        .refine((val) => {
        const longitude = parseFloat(val);
        return !isNaN(longitude) && longitude >= -180 && longitude <= 180;
    }, { message: "Longitude should be a number between -180 and 180" })
        .optional(),
});
exports.default = LocationValidator;
