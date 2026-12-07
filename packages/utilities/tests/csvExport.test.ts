import { describe, it, expect } from 'vitest';
import { exportToCSV } from '../src/index';

describe('exportToCSV formula injection neutralization', () => {
  it('escapes quotes and neutralizes spreadsheet formula prefixes', () => {
    const csv = exportToCSV(
      [
        { name: '=CMD|calc', notes: 'normal "quoted"' },
        { name: '+SUM(A1:A2)', notes: '-1+1' },
        { name: '@macro', notes: 'safe' }
      ],
      [
        { key: 'name', header: 'Name' },
        { key: 'notes', header: 'Notes' }
      ]
    );

    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('"Name","Notes"');
    expect(lines[1]).toBe(`"'=CMD|calc","normal ""quoted"""`);
    expect(lines[2]).toBe(`"'+SUM(A1:A2)","'-1+1"`);
    expect(lines[3]).toBe(`"'@macro","safe"`);
  });
});
