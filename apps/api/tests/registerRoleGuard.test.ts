import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { UserRole } from '@secureguard/types';
import { registerSchema } from '@secureguard/validation';

describe('Self-registration privilege escalation guard', () => {
  it('defaults registration schema role to VIEWER', () => {
    const parsed = registerSchema.parse({
      email: 'analyst@secureguard.io',
      password: 'Password@123',
      firstName: 'Alex',
      lastName: 'Chen',
      department: 'SOC',
      title: 'Analyst'
    });
    expect(parsed.role).toBe(UserRole.VIEWER);
  });

  it('enforces UserRole.VIEWER assignment inside AuthController.register', () => {
    const controllerPath = path.resolve(__dirname, '../src/controllers/authController.ts');
    const source = fs.readFileSync(controllerPath, 'utf8');
    expect(source).toContain('role: UserRole.VIEWER');
    expect(source).not.toContain('role: parsed.role');
  });
});
