"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const attendanceController_1 = require("../controllers/attendanceController");
const router = (0, express_1.Router)();
// Hoca yoklamayı başlatır
router.post('/start', attendanceController_1.startSession);
//Öğrenci yoklamaya katılır.
router.post('/attend', attendanceController_1.markAttendance);
exports.default = router;
