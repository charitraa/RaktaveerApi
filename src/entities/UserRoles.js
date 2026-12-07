"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRolesNames = exports.ReverseUserRoles = exports.MapUserRoles = void 0;
var UserRoles;
(function (UserRoles) {
    UserRoles[UserRoles["SuperAdmin"] = 4] = "SuperAdmin";
    UserRoles[UserRoles["Manager"] = 3] = "Manager";
    UserRoles[UserRoles["Admin"] = 2] = "Admin";
    UserRoles[UserRoles["General"] = 1] = "General";
})(UserRoles || (UserRoles = {}));
// for zod
const UserRolesNames = ["SuperAdmin", "Manager", "Admin", "General"];
exports.UserRolesNames = UserRolesNames;
const MapUserRoles = {
    [UserRoles.SuperAdmin]: "SuperAdmin",
    [UserRoles.Manager]: "Manager",
    [UserRoles.Admin]: "Admin",
    [UserRoles.General]: "General"
};
exports.MapUserRoles = MapUserRoles;
const ReverseUserRoles = {
    "SuperAdmin": UserRoles.SuperAdmin,
    "Manager": UserRoles.Manager,
    "Admin": UserRoles.Admin,
    "General": UserRoles.General
};
exports.ReverseUserRoles = ReverseUserRoles;
exports.default = UserRoles;
