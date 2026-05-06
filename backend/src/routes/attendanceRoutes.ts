import { Router } from 'express';
import { markAttendance, startSession } from '../controllers/attendanceController';
import { requireAuth, requireRole } from '../middleware/authMiddleware';

const router = Router();

// Hoca yoklamayı başlatır
router.post('/start', requireAuth, requireRole('TEACHER'), startSession);

//Öğrenci yoklamaya katılır.
router.post('/attend', requireAuth, requireRole('STUDENT'), markAttendance);

export default router;