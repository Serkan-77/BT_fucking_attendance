import bcrypt from 'bcryptjs';
import { login } from '../controllers/authController';
import { createMockRequest, createMockResponse } from './testUtils';

jest.mock('../config/database', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      update: jest.fn()
    }
  }
}));

const { prisma } = jest.requireMock('../config/database');

describe('authController.login', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns token on successful student login', async () => {
    const hashedPassword = await bcrypt.hash('123456', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 'student-1',
      role: 'STUDENT',
      name: 'Test Student',
      email: 's@test.com',
      password: hashedPassword,
      deviceId: 'dev-1'
    });

    const req = createMockRequest({
      body: { email: 's@test.com', password: '123456', deviceId: 'dev-1' }
    });
    const res = createMockResponse();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      accessToken: expect.any(String),
      user: expect.objectContaining({ id: 'student-1', role: 'STUDENT' })
    }));
  });

  it('rejects student login when device id mismatches', async () => {
    const hashedPassword = await bcrypt.hash('123456', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 'student-1',
      role: 'STUDENT',
      name: 'Test Student',
      email: 's@test.com',
      password: hashedPassword,
      deviceId: 'registered-dev'
    });

    const req = createMockRequest({
      body: { email: 's@test.com', password: '123456', deviceId: 'other-dev' }
    });
    const res = createMockResponse();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
  });
});

