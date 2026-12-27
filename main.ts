// Entry: last-line deduper, fastest Node. Each distinct line
// of the input is kept exactly once, at its LAST occurrence,
// and the kept lines come out in the order of those last
// occurrences. Lines are compared and written byte-exactly,
// so the file is handled as a Buffer and split on the newline
// byte; latin1 strings key the Map without ever decoding or
// altering a single byte of a line.
//
// A grader run reads the only file in /input (<id>.in) and
// writes /output/<id>.out. With no /input file present the
// same transform runs stdin -> stdout, which is how the
// local tests drive it. Input ends with a single trailing
// newline and so does the output.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

function dedupe(buf: Buffer): Buffer {
  const text = buf.toString('latin1');
  const lines = text.split('\n');
  // A single trailing newline leaves one empty tail piece.
  if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  const kept = new Map<string, true>();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Delete then set moves the key to its last occurrence,
    // so Map order is exactly last-occurrence order.
    if (kept.has(line)) kept.delete(line);
    kept.set(line, true);
  }
  if (kept.size === 0) return Buffer.alloc(0);
  return Buffer.from([...kept.keys()].join('\n') + '\n', 'latin1');
}

let inputFile: string | null = null;
try {
  const names = readdirSync('/input').filter((n) => n.endsWith('.in'));
  if (names.length > 0) inputFile = names[0];
} catch {
  inputFile = null;
}

if (inputFile !== null) {
  const data = readFileSync(join('/input', inputFile));
  mkdirSync('/output', { recursive: true });
  writeFileSync(join('/output', inputFile.replace(/\.in$/, '.out')), dedupe(data));
} else {
  const data = readFileSync(0);
  process.stdout.write(dedupe(data));
}
