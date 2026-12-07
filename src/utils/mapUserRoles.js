"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const UserRoles_1 = require("../entities/UserRoles");
const mapUserRole = (obj) => {
    if (!obj.userRole)
        return;
    obj.role = UserRoles_1.MapUserRoles[obj.userRole];
    delete obj.userRole;
    return obj;
};
const mapUserRoles = (obj, isPagination = false) => {
    if (!obj)
        return [];
    if (!isPagination)
        return mapUserRole(obj);
    if (!obj.data)
        return obj;
    obj.data.forEach((item) => mapUserRole(item));
    return obj;
};
exports.default = mapUserRoles;
