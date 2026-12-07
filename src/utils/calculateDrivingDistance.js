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
const fetchDistance = (points) => __awaiter(void 0, void 0, void 0, function* () {
    const url = `http://router.project-osrm.org/table/v1/driving/${points.map(point => `${point.longitude},${point.latitude}`).join(';')}`;
    const response = yield fetch(url + "?sources=0");
    // console.log("url: ", url);
    const data = yield response.json();
    if (data.code !== "Ok" || !data.destinations.length) {
        throw new Error("No route found");
    }
    return data.destinations.map(route => route.distance / 1000).slice(1);
});
const calculateDrivingDistance = (startPoint, destination) => __awaiter(void 0, void 0, void 0, function* () {
    const batchSize = 10;
    const distances = [];
    const passes = Math.ceil(destination.length / batchSize);
    for (let i = 1; i <= passes; i++) {
        const pass = destination.slice((i - 1) * batchSize, i * batchSize);
        const batch = [];
        pass.forEach(p => batch.push(startPoint, p));
        const batchDistances = yield fetchDistance(batch);
        distances.push(...batchDistances);
    }
    return distances;
});
exports.default = calculateDrivingDistance;
