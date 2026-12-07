import { describe, it, expect, beforeAll } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  generateTokenPair,
  verifyAccessToken,
  verifyRefreshToken,
  hasPermission,
  checkAccountLockout,
  calculateFailedLoginResult,
  sanitizeString,
  sanitizeObject
} from '../src/index';
import { UserRole, type IUser } from '@secureguard/types';

describe('@secureguard/security RBAC, tokens, lockout, and sanitization', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'vitest-access-secret-123456';
    process.env.JWT_REFRESH_SECRET = 'vitest-refresh-secret-123456';
  });

  it('hashes and verifies passwords and rejects invalid inputs', async () => {
    const hash = await hashPassword('StrongPass!2026');
    expect(await verifyPassword('StrongPass!2026', hash)).toBe(true);
    expect(await verifyPassword('WrongPass', hash)).toBe(false);
    expect(await verifyPassword('', hash)).toBe(false);
  });

  it('issues and verifies JWT access and refresh token pairs', () => {
    const user = { id: 'u-1', email: 'soc@secureguard.io', role: UserRole.SOC_ANALYST } as IUser;
    const pair = generateTokenPair(user, 'sess-1');
    const access = verifyAccessToken(pair.accessToken);
    expect(access.userId).toBe('u-1');
    expect(access.sessionId).toBe('sess-1');

    const refresh = verifyRefreshToken(pair.refreshToken);
    expect(refresh.userId).toBe('u-1');
    expect(() => verifyRefreshToken(pair.accessToken)).toThrow();
  });

  it('evaluates account lockout thresholds and sanitizes XSS payloads', () => {
    const unlocked = checkAccountLockout({ lockoutUntil: null } as IUser);
    expect(unlocked.isLocked).toBe(false);

    const locked = checkAccountLockout({ lockoutUntil: new Date(Date.now() + 60000).toISOString() } as IUser);
    expect(locked.isLocked).toBe(true);
    expect(locked.remainingMinutes).toBeGreaterThanOrEqual(1);

    const fifthFailure = calculateFailedLoginResult(4);
    expect(fifthFailure.shouldLock).toBe(true);
    expect(fifthFailure.lockoutUntil).toBeTruthy();

    expect(sanitizeString('<script>alert("xss")</script>')).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;');
    expect(sanitizeObject({ nested: { note: '<b>hi</b>' } })).toEqual({ nested: { note: '&lt;b&gt;hi&lt;&#x2F;b&gt;' } });
    expect(hasPermission(UserRole.SUPER_ADMIN, 'users:delete' as any)).toBe(true);
  });
});
