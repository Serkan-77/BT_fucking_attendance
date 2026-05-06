import { Router } from 'express';
import { markAttendance, startSession } from '../controllers/attendanceController';

const router = Router();

// Hoca yoklamayı başlatır
router.post('/start', startSession);

//Öğrenci yoklamaya katılır.
router.post('/attend', markAttendance);

export default router;