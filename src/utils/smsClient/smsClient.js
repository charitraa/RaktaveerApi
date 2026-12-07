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
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMultipleSms = exports.sendSms = exports.checkBalance = void 0;
const sociairClient_1 = require("./sociairClient");
const checkBalance = () => __awaiter(void 0, void 0, void 0, function* () {
    const balance = yield (0, sociairClient_1.sociairBalance)();
    console.log(balance);
});
exports.checkBalance = checkBalance;
const sendSms = (to, message) => __awaiter(void 0, void 0, void 0, function* () {
    return yield (0, sociairClient_1.sociairSend)(to, message);
});
exports.sendSms = sendSms;
const sendMultipleSms = (to, message) => __awaiter(void 0, void 0, void 0, function* () {
    return yield (0, sociairClient_1.sociairSend)(to.join(','), message);
});
exports.sendMultipleSms = sendMultipleSms;
