import { describe, it, expect } from 'vitest';
import { errorHandler, notFoundHandler } from '../src/middleware/errorHandler';
import { ZodError } from 'zod';

function createRes() {
  const res: any = { statusCode: 200, payload: null };
  res.status = (code: number) => { res.statusCode = code; return res; };
  res.json = (body: any) => { res.payload = body; return res; };
  return res;
}

describe('SecureGuard errorHandler & notFoundHandler', () => {
  it('formats ZodError as 400 with field errors', () => {
    const res = createRes();
    const zodErr = new ZodError([{ code: 'custom', path: ['email'], message: 'Invalid email' }]);
    errorHandler(zodErr, { method: 'POST', url: '/auth/login', ip: '127.0.0.1', headers: {} } as any, res, () => {});
    expect(res.statusCode).toBe(400);
    expect(res.payload.errors.email).toEqual(['Invalid email']);
  });

  it('returns 400 for malformed JSON SyntaxError and masks 500 in production', () => {
    const jsonErr: any = new SyntaxError('Unexpected token');
    jsonErr.status = 400;
    jsonErr.body = '{bad';
    const jsonRes = createRes();
    errorHandler(jsonErr, { method: 'POST', url: '/api', ip: '127.0.0.1', headers: {} } as any, jsonRes, () => {});
    expect(jsonRes.statusCode).toBe(400);

    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const prodRes = createRes();
    errorHandler(new Error('DB connection string leak'), { method: 'GET', url: '/', ip: '127.0.0.1', headers: {} } as any, prodRes, () => {});
    process.env.NODE_ENV = prev;
    expect(prodRes.statusCode).toBe(500);
    expect(prodRes.payload.error).toBe('Internal Server Error');
  });

  it('returns 404 JSON in notFoundHandler', () => {
    const res = createRes();
    notFoundHandler({ method: 'GET', originalUrl: '/api/missing' } as any, res);
    expect(res.statusCode).toBe(404);
    expect(res.payload.success).toBe(false);
  });
});
