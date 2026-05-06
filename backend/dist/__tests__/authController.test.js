"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const authController_1 = require("../controllers/authController");
const testUtils_1 = require("./testUtils");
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
        const hashedPassword = await bcryptjs_1.default.hash('123456', 10);
        prisma.user.findUnique.mockResolvedValue({
            id: 'student-1',
            role: 'STUDENT',
            name: 'Test Student',
            email: 's@test.com',
            password: hashedPassword,
            deviceId: 'dev-1'
        });
        const req = (0, testUtils_1.createMockRequest)({
            body: { email: 's@test.com', password: '123456', deviceId: 'dev-1' }
        });
        const res = (0, testUtils_1.createMockResponse)();
        await (0, authController_1.login)(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
            accessToken: expect.any(String),
            user: expect.objectContaining({ id: 'student-1', role: 'STUDENT' })
        }));
    });
    it('rejects student login when device id mismatches', async () => {
        const hashedPassword = await bcryptjs_1.default.hash('123456', 10);
        prisma.user.findUnique.mockResolvedValue({
            id: 'student-1',
            role: 'STUDENT',
            name: 'Test Student',
            email: 's@test.com',
            password: hashedPassword,
            deviceId: 'registered-dev'
        });
        const req = (0, testUtils_1.createMockRequest)({
            body: { email: 's@test.com', password: '123456', deviceId: 'other-dev' }
        });
        const res = (0, testUtils_1.createMockResponse)();
        await (0, authController_1.login)(req, res);
        expect(res.status).toHaveBeenCalledWith(403);
    });
});
