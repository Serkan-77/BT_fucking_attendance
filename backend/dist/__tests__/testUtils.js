"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMockResponse = exports.createMockRequest = void 0;
const createMockRequest = (overrides = {}) => {
    return {
        body: {},
        headers: {},
        app: { get: () => ({ to: () => ({ emit: jest.fn() }) }) },
        ...overrides
    };
};
exports.createMockRequest = createMockRequest;
const createMockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};
exports.createMockResponse = createMockResponse;
