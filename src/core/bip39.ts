import { generateMnemonic, wordlists } from 'bip39';

const english = wordlists.english;
const ENTROPY_BITS: Record<number, number> = { 12: 128, 15: 160, 18: 192, 21: 224, 24: 256 };

export function makeMnemonic(
  wordCount: number,
  type: string,
  repeat = 2,
  positions: ('start' | 'middle' | 'end')[] = ['start', 'middle', 'end']
): string {
  const bits = ENTROPY_BITS[wordCount] || 128;
  const baseMnemonic = generateMnemonic(bits, undefined, english);

  if (type === 'sequence' || type === 'random') {
    return baseMnemonic;
  }

  const baseWords = baseMnemonic.split(' ');
  
  if (type === 'hybrid') {
    const idx = Math.floor(Math.random() * baseWords.length);
    const word = baseWords[idx];
    const reps = Math.min(23, Math.max(2, repeat));
    const out: string[] = [];
    for (let i = 0; i < baseWords.length; i++) {
      out.push(baseWords[i]);
      if (i === idx) {
        for (let r = 1; r < reps; r++) out.push(word);
      }
    }
    return out.slice(0, wordCount).join(' ');
  }

  if (type === 'hybrid-scalar') {
    const word = baseWords[Math.floor(Math.random() * baseWords.length)];
    const reps = Math.min(23, Math.max(2, repeat));
    const out: string[] = [];
    
    for (let i = 0; i < reps; i++) out.push(positions.includes('start') ? word : baseWords[i % baseWords.length]);
    for (let i = Math.floor(reps / 2); i < baseWords.length - Math.floor(reps / 2); i++) out.push(baseWords[i]);
    for (let i = 0; i < reps; i++) out.push(positions.includes('end') ? word : baseWords[(i + 3) % baseWords.length]);
    if (positions.includes('middle')) { const m = Math.floor(out.length / 2); for (let i = 0; i < reps; i++) out.splice(m, 0, word); }
    
    return out.slice(0, wordCount).join(' ');
  }

  return baseMnemonic;
}
