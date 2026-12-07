"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const routesLogger = () => (req, res, next) => {
    console.log(`[${req.ip}][${req.method}]: ${req.originalUrl}`);
    if (req.method === "POST" || req.method === "PUT")
        console.log("Body", req.body, "\n");
    next();
};
exports.default = routesLogger;
