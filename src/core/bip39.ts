import { generateMnemonic, wordlists } from 'bip39';

const english = wordlists.english;

export function makeMnemonic(
  wordCount: number, 
  type: string, 
  repeat = 2, 
  positions: ('start'|'middle'|'end')[] = ['start','middle','end']
): string {
  const entropyBits: Record<number, number> = { 12: 128, 15: 160, 18: 192, 21: 224, 24: 256 };
  const bits = entropyBits[wordCount] || 128;

  // تابع کمکی برای تولید عبارت استاندارد (بدون مشکل تداخل)
  const getBase = () => generateMnemonic(bits, undefined, english).split(' ');

  if (type === 'sequence' || type === 'random' || type === 'ai-weight') {
    return getBase().join(' ');
  }

  if (type === 'hybrid') {
    const base = getBase();
    const idx = Math.floor(Math.random() * base.length);
    const word = base[idx];
    const reps = Math.min(23, Math.max(2, repeat));
    const out: string[] = [];
    for (let i = 0; i < base.length; i++) {
      out.push(base[i]);
      if (i === idx) {
        for (let r = 1; r < reps; r++) out.push(word);
      }
    }
    return out.slice(0, wordCount).join(' ');
  }

  if (type === 'hybrid-scalar') {
    const base = getBase();
    const word = base[Math.floor(Math.random() * base.length)];
    const reps = Math.min(23, Math.max(2, repeat));
    const out: string[] = [];
    
    for (let i = 0; i < reps; i++) out.push(positions.includes('start') ? word : base[i % base.length]);
    for (let i = Math.floor(reps / 2); i < base.length - Math.floor(reps / 2); i++) out.push(base[i]);
    for (let i = 0; i < reps; i++) out.push(positions.includes('end') ? word : base[(i + 3) % base.length]);
    if (positions.includes('middle')) { const m = Math.floor(out.length / 2); for (let i = 0; i < reps; i++) out.splice(m, 0, word); }
    
    return out.slice(0, wordCount).join(' ');
  }

  return getBase().join(' ');
}
