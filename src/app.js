"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const expressApp_1 = __importDefault(require("./expressApp"));
const logging_1 = __importDefault(require("./utils/logging"));
const cronJobs_1 = __importDefault(require("./utils/cronJobs"));
const smsClient_1 = require("./utils/smsClient/smsClient");
const port = process.env.PORT || 3000;
process.on('uncaughtException', (err) => {
    logging_1.default.error('Uncaught Exception', { message: err.message, stack: err.stack });
    process.exit(1);
});
process.on('unhandledRejection', (err) => {
    logging_1.default.error('Unhandled Rejection', { message: err.message, stack: err.stack });
    process.exit(1);
});
const gracefulShutdown = () => {
    setTimeout(() => {
        console.log('Forcefully terminated');
        process.exit(1);
    }, 2000); // Force exit if not closed within 2 seconds
};
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
// start the cron jobs
(0, cronJobs_1.default)();
// check sms balance
(0, smsClient_1.checkBalance)();
// sendSms("9828292579", `Hello Miss, your reset OTP is ${Math.floor(Math.random() * 1000000)}`);
expressApp_1.default.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
});
