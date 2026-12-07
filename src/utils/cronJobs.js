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
const cron_1 = require("cron");
const prismaClient_1 = __importDefault(require("./prismaClient"));
const client_1 = require("@prisma/client");
// activate the donors after 3 months of their last donation
// run the task every day night 12AM to check and update the donors
const activateDonors = new cron_1.CronJob("0 0 0 * * *", () => __awaiter(void 0, void 0, void 0, function* () {
    yield prismaClient_1.default.users.updateMany({
        where: {
            donorStatus: client_1.DonorStatus.Inactive,
            nextEligibleFrom: {
                lte: new Date()
            }
        },
        data: {
            donorStatus: client_1.DonorStatus.Active
        }
    });
}));
let count = 0;
const test = new cron_1.CronJob("*/5 * * * * *", () => {
    console.log("test", count++);
});
const startSchedules = () => {
    // test.start();
    activateDonors.start();
    console.log('Jobs scheduled...');
};
exports.default = startSchedules;
