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
const UserRoles_1 = __importDefault(require("../src/entities/UserRoles"));
const hash_1 = require("../src/utils/hash");
const prismaClient_1 = __importDefault(require("../src/utils/prismaClient"));
const seedHospitals = () => __awaiter(void 0, void 0, void 0, function* () {
    const hospitals = [
        {
            name: "Civil Service Hospital Of Nepal",
            address: "Minbhawan Marg, Kathmandu 44600",
            latitude: "27.68679912487445",
            longitude: "85.33892733145558"
        },
        {
            name: "Norvic International Hospital",
            address: "Kathmandu 44617",
            latitude: "27.689946728213688",
            longitude: "85.31893535419051",
        },
        // Add more hospital entries as needed
    ];
    for (const hospital of hospitals) {
        yield prismaClient_1.default.hospitals.create({
            data: hospital,
        });
    }
});
const seedSuperAdmin = () => __awaiter(void 0, void 0, void 0, function* () {
    const superAdmin = {
        fullName: "Doruk Wgl",
        username: "doruk",
        email: "dorukwgl@gmail.com",
        password: yield (0, hash_1.hashPassword)("~"), // assuming hashPassword is a utility function
        userRole: UserRoles_1.default.SuperAdmin,
    };
    yield prismaClient_1.default.users.create({
        data: Object.assign(Object.assign({}, superAdmin), { gender: "Male" }),
    });
});
const seedDatabase = () => __awaiter(void 0, void 0, void 0, function* () {
    yield seedHospitals();
    yield seedSuperAdmin();
});
seedDatabase()
    .then(() => {
    console.log("Database seeded successfully");
    prismaClient_1.default.$disconnect();
})
    .catch((e) => {
    console.error("Error seeding database:", e);
    prismaClient_1.default.$disconnect();
});
