"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const zod_1 = require("zod");
const UserHealthProfile = zod_1.z.object({
    highBP: zod_1.z.coerce.boolean({ required_error: "High BP status is required" }),
    lowBP: zod_1.z.coerce.boolean({ required_error: "Low BP status is required" }),
    diabetes: zod_1.z.coerce.boolean({ required_error: "Diabetes status is required" }),
    kidneyDisease: zod_1.z.coerce.boolean({ required_error: "Kidney status Disease is required" }),
    surgery: zod_1.z.coerce.boolean({ required_error: "Surgery status is required" }),
    jaundice: zod_1.z.coerce.boolean({ required_error: "Jaundice status is required" }),
    intoxication: zod_1.z.coerce.boolean({ required_error: "Intoxication status is required" }),
    veneralDisease: zod_1.z.coerce.boolean({ required_error: "Veneral status Disease is required" }),
    typhoid: zod_1.z.coerce.boolean({ required_error: "Typhoid status is required" }),
    tuberculosis: zod_1.z.coerce.boolean({ required_error: "Tuberculosis status is required" }),
    hiv: zod_1.z.coerce.boolean({ required_error: "HIV status is required" }),
    pregnancy: zod_1.z.coerce.boolean({ required_error: "Pregnancy status is required" }),
    heartDisease: zod_1.z.coerce.boolean({ required_error: "Heart Disease status is required" }),
    lungsDisease: zod_1.z.coerce.boolean({ required_error: "Lungs Disease status is required" }),
    tattoo: zod_1.z.coerce.boolean({ required_error: "Tattoo status is required" }),
    recentlyVaccinated: zod_1.z.coerce.boolean({ required_error: "Recently Vaccinated status is required" }),
    breastFeeding: zod_1.z.coerce.boolean({ required_error: "Breast Feeding status is required" }),
});
exports.default = UserHealthProfile;
