import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('API body size and auth rate limit configuration', () => {
  it('caps JSON payload limit to 2mb in server.ts', () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../src/server.ts'), 'utf8');
    expect(src).toContain("express.json({ limit: '2mb' })");
    expect(src).not.toContain("limit: '50mb'");
  });

  it('applies dedicated authRateLimiter to login and register routes', () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../src/routes/index.ts'), 'utf8');
    expect(src).toContain('authRateLimiter');
    expect(src).toContain("authRouter.post('/login', authRateLimiter");
    expect(src).toContain("authRouter.post('/register', authRateLimiter");
  });
});
