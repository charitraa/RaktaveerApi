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
exports.sociairSend = exports.sociairBalance = void 0;
const balanceUrl = "https://sms.sociair.com/api/balance";
const sendUrl = "https://sms.sociair.com/api/sms";
const apiKey = process.env.SOCIAIR_KEY || "";
const headers = {
    "Authorization": `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "Accept": "application/json"
};
const sociairBalance = () => __awaiter(void 0, void 0, void 0, function* () {
    const res = yield fetch(balanceUrl, {
        method: "GET",
        headers
    });
    return yield res.json();
});
exports.sociairBalance = sociairBalance;
const sociairSend = (to, message) => __awaiter(void 0, void 0, void 0, function* () {
    const res = yield fetch(sendUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
            "mobile": to,
            "message": message
        })
    });
    return yield res.json();
});
exports.sociairSend = sociairSend;
