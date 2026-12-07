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
const express_1 = __importDefault(require("express"));
const usersModel_1 = require("./usersModel");
const auth_1 = require("../../middlewares/auth");
const SingleFileForm_1 = __importDefault(require("../../middlewares/SingleFileForm"));
const users = express_1.default.Router();
users.post("/register", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.registerUser)(req.body);
    res.status(statusCode).json(error || data);
}));
users.post("/add", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { error, statusCode, data } = yield (0, usersModel_1.registerUser)(req.body, (_a = req.session) === null || _a === void 0 ? void 0 : _a.userRole);
    res.status(statusCode).json(error || data);
}));
// complete details
users.put("/details", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.updateDetails)(req.session.userId, req.body);
    res.status(statusCode).json(error || data);
}));
// complete health profile
users.put("/health", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.updateHealthProfile)(req.session.userId, req.body);
    res.status(statusCode).json(error || data);
}));
// update profile pic
users.put("/profile/picture", [auth_1.authorize, SingleFileForm_1.default], (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.updateProfilePic)(req.session.userId, req.filePath);
    res.status(statusCode).json(error || data);
}));
// update profile
users.put("/profile", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.updateProfile)(req.session.userId, req.body);
    res.status(statusCode).json(error || data);
}));
// admin update user profile
users.put("/profile/:userId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.updateProfile)(req.params.userId, req.body);
    res.status(statusCode).json(error || data);
}));
// admin update user roles
users.put("/roles/:userId/:role", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { error, statusCode, data } = yield (0, usersModel_1.updateUserRole)(req.params.userId, req.params.role, (_a = req.session) === null || _a === void 0 ? void 0 : _a.userRole);
    res.status(statusCode).json(error || data);
}));
// admin view/paginate users
users.get("/view", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data, info } = yield (0, usersModel_1.paginateUsers)(req.query);
    res.status(statusCode).json(error ? error : { data, info });
}));
users.get("/me", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.getUser)(req.session.userId);
    res.status(statusCode).json(error || data);
}));
users.put("/change-password/:userId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.adminChangePassword)(req.params.userId, req.body);
    res.status(statusCode).json(error || data);
}));
users.put("/change-password", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.changePassword)(req.session.userId, req.body);
    res.status(statusCode).json(error || data);
}));
users.put("/change-email", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.changeEmail)(req.session.userId, req.body);
    res.status(statusCode).json(error || data);
}));
users.put("/change-username", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.changeUserName)(req.session.userId, req.body);
    res.status(statusCode).json(error || data);
}));
// admin get user
users.get("/:userId", auth_1.adminAuth, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.getUser)(req.params.userId);
    res.status(statusCode).json(error || data);
}));
users.put("/update-contact", auth_1.authorize, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { error, statusCode, data } = yield (0, usersModel_1.changePhone)(req.session.userId, req.body);
    res.status(statusCode).json(error || data);
}));
exports.default = users;
