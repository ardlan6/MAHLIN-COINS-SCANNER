import { generateMnemonic, validateMnemonic, wordlists, entropyToMnemonic } from 'bip39';
import { randomBytes } from '@noble/hashes/utils';

const english = wordlists.english;
const ENTROPY_BITS: Record<number, number> = { 12: 128, 15: 160, 18: 192, 21: 224, 24: 256 };

export function makeMnemonic(wordCount: number, type: string, repeat = 2, positions: ('start'|'middle'|'end')[] = ['start','middle','end']): string {
  if (type === 'sequence') {
    return generateMnemonic(ENTROPY_BITS[wordCount] || 128, () => randomBytes(32), english);
  }

  if (type === 'random') {
    const n = ENTROPY_BITS[wordCount] || 128;
    return entropyToMnemonic(Buffer.from(randomBytes(n / 8)), english);
  }

  if (type === 'hybrid') {
    const base = generateMnemonic(ENTROPY_BITS[wordCount] || 128, () => randomBytes(32), english).split(' ');
    const idx = Math.floor(Math.random() * base.length);
    const word = base[idx];
    const repeats = Math.min(23, Math.max(2, repeat));
    const out: string[] = [];
    for (let i = 0; i < base.length; i++) {
      out.push(base[i]);
      if (i === idx) for (let r = 1; r < repeats; r++) out.push(word);
    }
    return fixChecksum(out.slice(0, wordCount), wordCount);
  }

  if (type === 'hybrid-scalar') {
    const base = generateMnemonic(ENTROPY_BITS[wordCount] || 128, () => randomBytes(32), english).split(' ');
    const word = base[Math.floor(Math.random() * base.length)];
    const repeats = Math.min(23, Math.max(2, repeat));
    const out: string[] = [];
    const useStart = positions.includes('start');
    const useMid = positions.includes('middle');
    const useEnd = positions.includes('end');

    for (let i = 0; i < repeats; i++) out.push(useStart ? word : base[i % base.length]);
    for (let i = Math.floor(repeats / 2); i < base.length - Math.floor(repeats / 2); i++) out.push(base[i]);
    for (let i = 0; i < repeats; i++) out.push(useEnd ? word : base[(i + 3) % base.length]);
    if (useMid) { const m = Math.floor(out.length / 2); for (let i = 0; i < repeats; i++) out.splice(m, 0, word); }
    return fixChecksum(out.slice(0, wordCount), wordCount);
  }

  if (type === 'ai-weight') {
    return weightedMnemonic(wordCount);
  }

  return generateMnemonic(128, () => randomBytes(32), english);
}

function weightedMnemonic(wordCount: number): string {
  const entropyBits = ENTROPY_BITS[wordCount] || 128;
  const entropy = randomBytes(entropyBits / 8);
  let mnemonic = entropyToMnemonic(Buffer.from(entropy), english);
  if (!validateMnemonic(mnemonic, english)) mnemonic = generateMnemonic(entropyBits, () => randomBytes(32), english);
  return mnemonic;
}

function fixChecksum(words: string[], wordCount: number): string {
  const target = ENTROPY_BITS[wordCount] || 128;
  const entropyBytes = target / 8;
  const list = english;
  const indexMap = new Map<string, number>();
  list.forEach((w, i) => indexMap.set(w, i));

  const bits: string[] = [];
  for (const w of words) {
    const idx = indexMap.get(w);
    if (idx === undefined) bits.push(randomBits(11));
    else bits.push(idx.toString(2).padStart(11, '0'));
  }

  const full = bits.join('').slice(0, target);
  const entropy = Buffer.from(
    Array.from({ length: entropyBytes }, (_, i) =>
      parseInt(full.slice(i * 8, i * 8 + 8).padEnd(8, '0'), 2)
    )
  );
  const m = entropyToMnemonic(entropy, list).split(' ');
  return m.slice(0, wordCount).join(' ');
}

function randomBits(n: number): string {
  let s = '';
  const r = randomBytes(Math.ceil(n / 8));
  for (let i = 0; i < n; i++) s += ((r[i >> 3] >> (7 - (i & 7))) & 1).toString();
  return s;
}

export { validateMnemonic, english };