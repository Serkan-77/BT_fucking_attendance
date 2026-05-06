import { markAttendance, startSession } from '../controllers/attendanceController';
import { createMockRequest, createMockResponse } from './testUtils';

jest.mock('../config/database', () => ({
  prisma: {
    course: { findFirst: jest.fn() },
    user: { findUnique: jest.fn() },
    enrollment: { findUnique: jest.fn() },
    attendanceSession: { create: jest.fn(), findUnique: jest.fn() },
    attendanceRecord: { findUnique: jest.fn(), create: jest.fn() }
  }
}));

jest.mock('../config/redis', () => ({
  redis: {
    setex: jest.fn(),
    get: jest.fn()
  }
}));

const { prisma } = jest.requireMock('../config/database');
const { redis } = jest.requireMock('../config/redis');

describe('attendanceController.startSession', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates session for authorized teacher', async () => {
    prisma.course.findFirst.mockResolvedValue({ id: 'course-1', teacherId: 'teacher-1' });
    prisma.attendanceSession.create.mockResolvedValue({ id: 'session-1' });

    const req = createMockRequest({
      user: { id: 'teacher-1', role: 'TEACHER' },
      body: { courseId: 'course-1', durationInMinutes: 10 }
    });
    const res = createMockResponse();

    await startSession(req, res);

    expect(prisma.course.findFirst).toHaveBeenCalled();
    expect(redis.setex).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe('attendanceController.markAttendance', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('rejects duplicate attendance', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'student-1', role: 'STUDENT', deviceId: 'dev-1' });
    redis.get.mockResolvedValue(JSON.stringify({ sessionId: 'session-1', courseId: 'course-1' }));
    prisma.attendanceSession.findUnique.mockResolvedValue({ id: 'session-1', status: 'ACTIVE', expiresAt: new Date(Date.now() + 10000) });
    prisma.enrollment.findUnique.mockResolvedValue({ id: 'enroll-1' });
    prisma.attendanceRecord.findUnique.mockResolvedValue({ id: 'existing-record' });

    const req = createMockRequest({
      user: { id: 'student-1', role: 'STUDENT' },
      body: { deviceId: 'dev-1', beaconToken: 'ABC123', rssiValue: -60 }
    });
    const res = createMockResponse();

    await markAttendance(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      error: expect.stringContaining('Zaten')
    }));
  });

  it('rejects when enrollment missing', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'student-1', role: 'STUDENT', deviceId: 'dev-1' });
    redis.get.mockResolvedValue(JSON.stringify({ sessionId: 'session-1', courseId: 'course-1' }));
    prisma.attendanceSession.findUnique.mockResolvedValue({ id: 'session-1', status: 'ACTIVE', expiresAt: new Date(Date.now() + 10000) });
    prisma.enrollment.findUnique.mockResolvedValue(null);

    const req = createMockRequest({
      user: { id: 'student-1', role: 'STUDENT' },
      body: { deviceId: 'dev-1', beaconToken: 'ABC123', rssiValue: -60 }
    });
    const res = createMockResponse();

    await markAttendance(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });
});

