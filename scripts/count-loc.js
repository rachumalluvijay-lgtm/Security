/**
 * SECUREGUARD Backend LOC Counter
 */
const fs = require('fs');
const path = require('path');
const rootDir = path.resolve(__dirname, '..');
const TARGET_DIRECTORIES = ['apps', 'packages', 'services', 'docs', 'scripts'];
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.json', '.md', '.yml', '.yaml', '.css', '.html'];
const IGNORED_PATTERNS = ['node_modules', 'dist', 'build', '.git', 'coverage'];
let totalLines = 0;
let fileCount = 0;
const breakdown = {};
function scanDirectory(dir, category) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (IGNORED_PATTERNS.some(pat => fullPath.includes(pat))) continue;
    if (entry.isDirectory()) {
      scanDirectory(fullPath, category || entry.name);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (EXTENSIONS.includes(ext)) {
        try {
          const content = fs.readFileSync(fullPath, 'utf8');
          const lines = content.split('\n').length;
          totalLines += lines;
          fileCount++;
          const cat = category || 'root';
          breakdown[cat] = (breakdown[cat] || 0) + lines;
        } catch (e) {}
      }
    }
  }
}
TARGET_DIRECTORIES.forEach(d => scanDirectory(path.join(rootDir, d), d));
console.log('=== SECUREGUARD BACKEND LOC REPORT ===');
console.log(`Total Files: ${fileCount}`);
console.log(`Total Lines of Code: ${totalLines}`);
console.log('\nBreakdown by category:');
Object.entries(breakdown).sort((a,b)=>b[1]-a[1]).forEach(([k,v]) => console.log(`  ${k}: ${v} lines`));
