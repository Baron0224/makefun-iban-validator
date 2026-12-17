// Fastest Bulk IBAN Checksum Validator
// One pass over the input Buffer. A 256-entry byte table classifies each byte
// (digit 0..9 / letter 10..35 / space / LF / other / UTF-8 continuation), so
// the hot loop is a table load plus one compare for the common digit case.
// Per line: a 4-char head phase captures CC and the check digits as a single
// combined value; the body phase feeds mod-97 through precomputed step
// tables. The first pattern violation already determines the answer, so the
// line ends there and its tail is skipped with a tight LF scan. Output bytes
// are written directly into a preallocated Buffer. No regex, no splits,
// no toUpperCase, no per-line allocation.
const fs = require('fs');

// Byte table: digit -> 0..9, letter (either case) -> 10..35 (IBAN value),
// 36 space, 37 LF, 38 other ASCII or UTF-8 lead byte, 39 continuation byte.
const T = new Uint8Array(256).fill(38);
for (let d = 0; d < 10; d++) T[48 + d] = d;
for (let l = 0; l < 26; l++) { T[65 + l] = 10 + l; T[97 + l] = 10 + l; }
T[32] = 36; T[10] = 37;
for (let b = 128; b < 192; b++) T[b] = 39;

// Mod-97 step tables: M10[m*10+d] and M100[m*100+v] for m in 0..96.
const M10 = new Uint8Array(970);
for (let x = 0; x < 970; x++) M10[x] = x % 97;
const M100 = new Uint8Array(9736);
for (let x = 0; x < 9736; x++) M100[x] = x % 97;

const files = fs.readdirSync('/input');
let inName = null;
for (let i = 0; i < files.length; i++) {
  if (files[i].endsWith('.in')) { inName = files[i]; break; }
}
if (inName === null) inName = files[0];
const id = inName.endsWith('.in') ? inName.slice(0, -3) : inName;
const buf = fs.readFileSync('/input/' + inName);
const n = buf.length;

let cap = n > 65536 ? n : 65536;
let out = Buffer.allocUnsafe(cap);
let o = 0;

let i = 0;
while (i < n) {
  let c0 = -1, c1 = -1, bad = 0, m = 0, head = 0, pos = 0, body = 0, eol = 0;

  // Head phase: first 4 characters (country code + check digits). head
  // accumulates v0*10000 + v1*100 + d2*10 + d3 for the final combined feed.
  while (pos < 4) {
    if (i >= n) break;
    const t = T[buf[i++]];
    if (t === 37) { eol = 1; break; }
    if (t === 36 || t === 39) continue;
    if (pos === 0) { if (t >= 10 && t < 36) { c0 = t - 10; head = t * 10000; } else { bad = 1; break; } }
    else if (pos === 1) { if (t >= 10 && t < 36) { c1 = t - 10; head += t * 100; } else { bad = 1; break; } }
    else if (pos === 2) { if (t < 10) { head += t * 10; } else { bad = 1; break; } }
    else { if (t < 10) { head += t; } else { bad = 1; break; } }
    pos++;
  }

  // Body phase: characters from position 4 on, fed to mod-97 in order.
  if (!bad && !eol && pos === 4) {
    while (i < n) {
      const t = T[buf[i++]];
      if (t < 10) m = M10[m * 10 + t];
      else if (t < 36) m = M100[m * 100 + t];
      else if (t === 36 || t === 39) continue;
      else if (t === 37) { eol = 1; break; }
      else { bad = 1; break; }
      body++;
      if (body > 30) { bad = 1; break; } // total length would exceed 34
    }
  }

  // A violation fixes the answer; skip the rest of the line.
  if (bad && !eol) {
    while (i < n && buf[i] !== 10) i++;
    if (i < n) i++;
  }

  if (o + 11 > cap) {
    const bigger = Buffer.allocUnsafe(cap * 2);
    out.copy(bigger, 0, 0, o);
    out = bigger;
    cap *= 2;
  }
  if (c0 < 0 || c1 < 0) {
    out[o] = 88; out[o + 1] = 88; out[o + 2] = 32; out[o + 3] = 73;
    out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65; out[o + 7] = 76;
    out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10; o += 11;
  } else if (!bad && body >= 11 && (m * 27 + head) % 97 === 1) {
    // Feeding the held head after m is m*10^6 + head, and 10^6 % 97 = 27.
    out[o] = 65 + c0; out[o + 1] = 65 + c1; out[o + 2] = 32; out[o + 3] = 86;
    out[o + 4] = 65; out[o + 5] = 76; out[o + 6] = 73; out[o + 7] = 68;
    out[o + 8] = 10; o += 9;
  } else {
    out[o] = 65 + c0; out[o + 1] = 65 + c1; out[o + 2] = 32; out[o + 3] = 73;
    out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65; out[o + 7] = 76;
    out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10; o += 11;
  }
}

fs.mkdirSync('/output', { recursive: true });
fs.writeFileSync('/output/' + id + '.out', out.subarray(0, o));
