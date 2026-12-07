import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('Server graceful shutdown registration', () => {
  it('registers SIGINT and SIGTERM shutdown handlers', () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../src/server.ts'), 'utf8');
    expect(src).toContain("process.once('SIGINT'");
    expect(src).toContain("process.once('SIGTERM'");
    expect(src).toContain('server.close');
  });
});
