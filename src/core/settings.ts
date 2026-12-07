export type ScanType = 'sequence' | 'random' | 'hybrid' | 'hybrid-scalar' | 'ai-weight';
export type WordCount = 12 | 15 | 18 | 21 | 24;

export interface ApiKey {
  id: string;
  provider: 'etherscan' | 'infura' | 'goldrush' | 'blockscout' | 'custom';
  value: string;
  active: boolean;
}

export interface Settings {
  wordCount: WordCount;
  scanType: ScanType;
  hybridRepeat: number;
  hybridPositions: ('start' | 'middle' | 'end')[];
  apiKeys: ApiKey[];
  publicSources: string[];
  selectedCoins: string[];
  workers: { gen: number; check: number; queue: number };
}

const KEY = 'bwallet-settings-v1';

const defaultSettings: Settings = {
  wordCount: 12,
  scanType: 'sequence',
  hybridRepeat: 2,
  hybridPositions: ['start', 'middle', 'end'],
  apiKeys: [],
  publicSources: [
    'https://mempool.space/api',
    'https://blockstream.info/api',
    'https://blockchain.info',
    'https://api.blockcypher.com/v1/btc/main',
    'https://chain.api.btc.com/v3'
  ],
  selectedCoins: ['btc', 'eth'],
  workers: { gen: 8, check: 12, queue: 1000 }
};

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch { return defaultSettings; }
}

export function saveSettings(s: Settings) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export interface FoundItem {
  wallet: string;
  mnemonic: string;
  address: string;
  coin: string;
  balance: string;
  source: string;
  ts: number;
}

const FOUND_KEY = 'bwallet-found-v1';

export function loadFound(): FoundItem[] {
  try { return JSON.parse(localStorage.getItem(FOUND_KEY) || '[]'); } catch { return []; }
}

export function addFound(item: FoundItem) {
  const list = loadFound();
  if (list.some(x => x.address === item.address)) return;
  list.unshift(item);
  localStorage.setItem(FOUND_KEY, JSON.stringify(list));
}

export function clearFound() { localStorage.removeItem(FOUND_KEY); }
