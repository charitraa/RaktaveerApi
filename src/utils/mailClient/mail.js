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
const getRequestOptions = (to, subject, message) => {
    const emailData = {
        smtp_user_name: process.env.SENDCLEAN_SMTP_USERNAME || "",
        message: {
            html: `<html><body><h5>${message}</h5></body></html>`,
            subject: subject,
            from_email: process.env.SENDCLEAN_FROM_EMAIL || "",
            from_name: process.env.MAIL_SENDER_NAME || "",
            to: [
                {
                    email: to.email,
                    name: to.name,
                    type: "to",
                },
            ],
        },
    };
    return {
        method: "POST",
        body: JSON.stringify(Object.assign({ owner_id: process.env.SENDCLEAN_OWNER || "", token: process.env.SENDCLEAN_TOKEN || "" }, emailData)),
        redirect: "follow",
        headers: {
            "Content-Type": "application/json",
        },
    };
};
const sendMail = (to, subject, message) => __awaiter(void 0, void 0, void 0, function* () {
    const res = yield fetch(process.env.SENDCLEAN_APP_DOMAIN || "", getRequestOptions(to, subject, message));
    console.log(yield res.text());
});
exports.default = sendMail;
