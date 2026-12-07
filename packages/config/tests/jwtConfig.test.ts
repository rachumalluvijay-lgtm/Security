import { describe, it, afterEach } from 'vitest';
import { expect } from 'vitest';
import { SERVER_CONFIG } from '../src/index';

describe('SecureGuard JWT secret enforcement', () => {
  const prevJwt = process.env.JWT_SECRET;
  const prevRefresh = process.env.JWT_REFRESH_SECRET;
  const prevEnv = process.env.NODE_ENV;

  afterEach(() => {
    if (prevJwt === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwt;
    if (prevRefresh === undefined) delete process.env.JWT_REFRESH_SECRET;
    else process.env.JWT_REFRESH_SECRET = prevRefresh;
    if (prevEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = prevEnv;
  });

  it('throws in production when JWT secrets are unset', () => {
    delete process.env.JWT_SECRET;
    delete process.env.JWT_REFRESH_SECRET;
    process.env.NODE_ENV = 'production';
    expect(() => SERVER_CONFIG.JWT.ACCESS_SECRET).toThrow(/JWT_SECRET/);
    expect(() => SERVER_CONFIG.JWT.REFRESH_SECRET).toThrow(/JWT_REFRESH_SECRET/);
  });

  it('returns configured secrets when provided and random dev secrets otherwise', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'test';
    const devSecret = SERVER_CONFIG.JWT.ACCESS_SECRET;
    expect(devSecret.length).toBeGreaterThanOrEqual(32);

    process.env.JWT_SECRET = 'explicit-test-secret';
    expect(SERVER_CONFIG.JWT.ACCESS_SECRET).toBe('explicit-test-secret');
  });
});
