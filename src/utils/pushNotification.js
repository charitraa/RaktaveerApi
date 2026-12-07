"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.sendBulkNotifications = exports.sendMultiNotifications = exports.sendNotification = void 0;
const admin = __importStar(require("firebase-admin"));
const fs = __importStar(require("fs"));
const path_1 = __importDefault(require("path"));
const serviceAccount = JSON.parse(fs.readFileSync("/home/lbeforg/raktaveer/serviceAccountKey.json", "utf8"));
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});
const sendNotification = (token, title, body, iconUrl) => __awaiter(void 0, void 0, void 0, function* () {
    const message = {
        token,
        notification: {
            title: title || "Hello from Doruk!",
            body: body || "This is a test notification.",
            imageUrl: iconUrl
        },
        android: {
            priority: "high",
            notification: {
                icon: iconUrl
            },
        },
        apns: {
            payload: {
                aps: {
                    sound: "default",
                },
            },
        },
    };
    if (!token)
        return;
    admin.messaging().send(message)
        .then(response => {
        console.log(`Successfully sent ${response} messages.`);
    })
        .catch(error => {
        console.error("Error sending notification:", error);
    });
});
exports.sendNotification = sendNotification;
const sendMultiNotifications = (tokens, title, body, iconUrl) => __awaiter(void 0, void 0, void 0, function* () {
    const message = {
        tokens,
        notification: {
            title: title || "Hello from Doruk!",
            body,
        },
        android: {
            priority: "high",
            notification: {
                icon: iconUrl
            },
        },
        apns: {
            payload: {
                aps: {
                    sound: "default",
                },
            },
        },
    };
    if (!tokens.length)
        return;
    console.log("sending notifications: ", tokens);
    admin.messaging().sendEachForMulticast(message)
        .then(response => {
        console.log(`Successfully sent ${response.successCount} messages, ${response.failureCount} failed.`);
        console.log(response.responses[0].error);
    })
        .catch(error => {
        console.error("Error sending notifications:", error);
    });
});
exports.sendMultiNotifications = sendMultiNotifications;
const sendBulkNotifications = (tokens, title, body, iconUrl) => __awaiter(void 0, void 0, void 0, function* () {
    const max_len = 490;
    if (!tokens.length)
        return;
    for (let i = 0; i < tokens.length; i += max_len) {
        const chunk = tokens.slice(i, i + max_len);
        yield sendMultiNotifications(chunk, title, body, iconUrl);
    }
});
exports.sendBulkNotifications = sendBulkNotifications;
