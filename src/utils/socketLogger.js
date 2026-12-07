"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const socketLogger = (socket, next) => {
    socket.onAny((event, ...args) => {
        console.log(`Socket [${event}]:`, ...args);
    });
    next();
};
exports.default = socketLogger;
