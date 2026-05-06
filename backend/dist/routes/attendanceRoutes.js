"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const attendanceController_1 = require("../controllers/attendanceController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = (0, express_1.Router)();
// Hoca yoklamayı başlatır
router.post('/start', authMiddleware_1.requireAuth, (0, authMiddleware_1.requireRole)('TEACHER'), attendanceController_1.startSession);
//Öğrenci yoklamaya katılır.
router.post('/attend', authMiddleware_1.requireAuth, (0, authMiddleware_1.requireRole)('STUDENT'), attendanceController_1.markAttendance);
exports.default = router;
