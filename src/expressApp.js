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
require("express-async-errors");
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const routes_1 = __importDefault(require("./startup/routes"));
const errorHandler_1 = __importDefault(require("./middlewares/errorHandler"));
const routesLogger_1 = __importDefault(require("./utils/routesLogger"));
require("./utils/bigintSerializer");
const production_1 = __importDefault(require("./startup/production"));
const constants_1 = require("./entities/constants");
dotenv_1.default.config();
const app = (0, express_1.default)();
const corsConfig = (0, cors_1.default)({
    credentials: true,
    origin: (origin, callback) => {
        const allowedOrigins = ["http://10.42.0.1:3000", "http://localhost:5173", "http://localhost:3000", "http://localhost:8080"];
        // just for testing
        // callback(null, true);
        // return;
        if (!origin || allowedOrigins.includes(origin))
            callback(null, true);
        else
            callback(new Error("Whoa Whoa Whoa, Not allowed by cors"));
    },
});
app.use(corsConfig);
// increase the payload size
app.use(express_1.default.json({ limit: "2048mb" }));
// enabling logging in development
if (process.env.NODE_ENV === "development")
    app.use((0, routesLogger_1.default)());
// apply production settings and protections
if (process.env.NODE_ENV === "production")
    (0, production_1.default)(app);
(0, routes_1.default)(app);
app.get("/", (req, res) => {
    res.json({ message: "Welcome to my app" });
});
app.get("/test", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    // await sendMail({email: "chrishdev.chd@gmail.com", name: "Chrishdev"},
    //     "Test Subject",
    //     "This is a test email.");
    res.send(`
    <html>
    <body>
        <h1>Test</h1>
        <script src="https://cdn.socket.io/4.7.2/socket.io.min.js"></script>
    </body>
    </html>
    `);
}));
app.get("/public/storage/uploads/*", (req, res) => {
    res.sendFile(req.params[0], { root: constants_1.UPLOADS_DIR_ABS }, (err) => {
        if (err && !res.headersSent)
            res.status(err.status === 404 || err.code === "ENOENT" ? 404 : 500).json({ error: "File not found" });
    });
});
// sendSms('9829293466', 'How was your hike ? care to share ?');
// handle and log async errors
app.use(errorHandler_1.default);
exports.default = app;
