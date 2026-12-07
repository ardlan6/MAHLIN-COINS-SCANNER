import { generateMnemonic, wordlists, entropyToMnemonic } from 'bip39';

const english = wordlists.english;
const ENTROPY_BITS: Record<number, number> = { 12: 128, 15: 160, 18: 192, 21: 224, 24: 256 };

// این تابع تضمین می‌کنه که هر آرایه‌ای از کلمات، چکسام معتبر BIP39 داشته باشه
function fixChecksum(words: string[], wordCount: number): string {
  const targetBits = ENTROPY_BITS[wordCount] || 128;
  const entropyBytes = targetBits / 8;
  const indexMap = new Map<string, number>();
  english.forEach((w, i) => indexMap.set(w, i));

  let bitString = '';
  for (const w of words) {
    const idx = indexMap.get(w);
    // اگر کلمه پیدا نشد، یک ایندکس تصادفی می‌ذاریم تا کرش نکنه
    const safeIdx = idx !== undefined ? idx : Math.floor(Math.random() * 2048);
    bitString += safeIdx.toString(2).padStart(11, '0');
  }

  // برش دادن به اندازه آنتروپی مورد نیاز
  const entropyBitsStr = bitString.slice(0, targetBits).padEnd(targetBits, '0');
  const entropy = new Uint8Array(entropyBytes);
  
  for (let i = 0; i < entropyBytes; i++) {
    const byteStr = entropyBitsStr.slice(i * 8, i * 8 + 8);
    entropy[i] = parseInt(byteStr, 2);
  }

  // تولید مجدد عبارت با چکسام صحیح
  return entropyToMnemonic(entropy, english).split(' ').slice(0, wordCount).join(' ');
}

export function makeMnemonic(
  wordCount: number,
  type: string,
  repeat = 2,
  positions: ('start' | 'middle' | 'end')[] = ['start', 'middle', 'end']
): string {
  const bits = ENTROPY_BITS[wordCount] || 128;
  const baseMnemonic = generateMnemonic(bits, undefined, english);

  // حالت‌های ترتیبی، رندم و هوش مصنوعی (همه استاندارد)
  if (type === 'sequence' || type === 'random' || type === 'ai-weight') {
    return baseMnemonic;
  }

  const baseWords = baseMnemonic.split(' ');
  
  // حالت هیبرید (تکرار یک کلمه خاص در یک نقطه)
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
    // اصلاح چکسام پس از دستکاری
    return fixChecksum(out.slice(0, wordCount), wordCount);
  }

  // حالت هیبرید اسکالر (تکرار کلمه از جهت‌های مختلف)
  if (type === 'hybrid-scalar') {
    const word = baseWords[Math.floor(Math.random() * baseWords.length)];
    const reps = Math.min(23, Math.max(2, repeat));
    const out: string[] = [];
    
    for (let i = 0; i < reps; i++) out.push(positions.includes('start') ? word : baseWords[i % baseWords.length]);
    for (let i = Math.floor(reps / 2); i < baseWords.length - Math.floor(reps / 2); i++) out.push(baseWords[i]);
    for (let i = 0; i < reps; i++) out.push(positions.includes('end') ? word : baseWords[(i + 3) % baseWords.length]);
    if (positions.includes('middle')) { 
        const m = Math.floor(out.length / 2); 
        for (let i = 0; i < reps; i++) out.splice(m, 0, word); 
    }
    
    // اصلاح چکسام پس از دستکاری
    return fixChecksum(out.slice(0, wordCount), wordCount);
  }

  return baseMnemonic;
}
