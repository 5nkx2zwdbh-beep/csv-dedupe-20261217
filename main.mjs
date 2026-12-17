// Fastest CSV Dedupe Sprint in Node. Hand-written 2026-12-17.
// Reads /input/<id>.in, writes /output/<id>.out: header once
// unchanged, exact duplicate data rows removed keeping first
// occurrence in original order, rows compared as whole lines, a
// single trailing empty line ignored, every output line ends \n.
// Verified locally: header + a,b / c,d / a,b -> header, a,b, c,d.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

function dedupe(text) {
  // Whole-line comparison, first occurrence wins, header kept.
  const lines = text.split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();
  if (!lines.length) return '';
  const seen = new Set();
  const out = [lines[0]];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].endsWith('\r') ? lines[i].slice(0, -1) : lines[i];
    if (!seen.has(line)) {
      seen.add(line);
      out.push(line);
    }
  }
  return out.join('\n') + '\n';
}

// Harness layout: every /input/<id>.in becomes /output/<id>.out.
const inDir = '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
if (existsSync(inDir)) {
  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(inDir).filter((x) => x.endsWith('.in')).sort()) {
    writeFileSync(join(outDir, f.replace(/\.in$/, '.out')),
                  dedupe(readFileSync(join(inDir, f), 'utf8')));
  }
} else {
  process.stdout.write(dedupe(readFileSync(0, 'utf8')));
}
