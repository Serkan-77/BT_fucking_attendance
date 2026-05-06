import { Request, Response } from 'express';

export const createMockRequest = (overrides: Partial<Request> = {}): Request => {
  return {
    body: {},
    headers: {},
    app: { get: () => ({ to: () => ({ emit: jest.fn() }) }) },
    ...overrides
  } as Request;
};

export const createMockResponse = (): Response => {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

