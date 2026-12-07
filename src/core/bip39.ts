import { generateMnemonic, wordlists, entropyToMnemonic, validateMnemonic } from 'bip39';

const english = wordlists.english;
const ENTROPY_BITS: Record<number, number> = { 12: 128, 15: 160, 18: 192, 21: 224, 24: 256 };

// تبدیل بیت‌ها به عبارت معتبر BIP39
function bitsToMnemonic(bits: string, wordCount: number): string {
  const targetBits = ENTROPY_BITS[wordCount] || 128;
  const entropyBytes = targetBits / 8;
  
  // اطمینان از اینکه رشته بیت به اندازه کافی طول دارد
  const safeBits = bits.padEnd(targetBits, '0').slice(0, targetBits);
  
  const entropy = new Uint8Array(entropyBytes);
  for (let i = 0; i < entropyBytes; i++) {
    entropy[i] = parseInt(safeBits.slice(i * 8, i * 8 + 8), 2);
  }
  
  return entropyToMnemonic(entropy, english);
}

// تبدیل عبارت به رشته بیت
function mnemonicToBits(words: string[]): string {
  const indexMap = new Map<string, number>();
  english.forEach((w, i) => indexMap.set(w, i));
  return words.map(w => (indexMap.get(w) || 0).toString(2).padStart(11, '0')).join('');
}

export function makeMnemonic(
  wordCount: number,
  type: string,
  repeat = 2,
  positions: ('start' | 'middle' | 'end')[] = ['start', 'middle', 'end']
): string {
  const bits = ENTROPY_BITS[wordCount] || 128;
  
  // حالت استاندارد
  if (type === 'sequence' || type === 'random' || type === 'ai-weight') {
    let m = generateMnemonic(bits, undefined, english);
    // حلقه اطمینان برای اینکه حتماً معتبر باشه
    while (!validateMnemonic(m, english)) {
      m = generateMnemonic(bits, undefined, english);
    }
    return m;
  }

  const baseMnemonic = generateMnemonic(bits, undefined, english);
  const baseWords = baseMnemonic.split(' ');
  let out: string[] = [];

  if (type === 'hybrid') {
    const idx = Math.floor(Math.random() * baseWords.length);
    const word = baseWords[idx];
    const reps = Math.min(23, Math.max(2, repeat));
    
    for (let i = 0; i < baseWords.length; i++) {
      out.push(baseWords[i]);
      if (i === idx) {
        for (let r = 1; r < reps; r++) out.push(word);
      }
    }
    
    // تبدیل خروجی به بیت و تولید مجدد با چکسام معتبر
    const bitStr = mnemonicToBits(out.slice(0, wordCount));
    return bitsToMnemonic(bitStr, wordCount);
  }

  if (type === 'hybrid-scalar') {
    const word = baseWords[Math.floor(Math.random() * baseWords.length)];
    const reps = Math.min(23, Math.max(2, repeat));
    
    for (let i = 0; i < reps; i++) out.push(positions.includes('start') ? word : baseWords[i % baseWords.length]);
    for (let i = Math.floor(reps / 2); i < baseWords.length - Math.floor(reps / 2); i++) out.push(baseWords[i]);
    for (let i = 0; i < reps; i++) out.push(positions.includes('end') ? word : baseWords[(i + 3) % baseWords.length]);
    if (positions.includes('middle')) { 
      const m = Math.floor(out.length / 2); 
      for (let i = 0; i < reps; i++) out.splice(m, 0, word); 
    }
    
    // تبدیل خروجی به بیت و تولید مجدد با چکسام معتبر
    const bitStr = mnemonicToBits(out.slice(0, wordCount));
    return bitsToMnemonic(bitStr, wordCount);
  }

  return baseMnemonic;
}
