import { makeMnemonic } from './bip39';
import { deriveAddresses } from './derivation';
import { BalanceChecker, BalanceResult } from './balance-checker';
import { Settings, addFound } from './settings';

export interface EngineCallbacks {
  onMnemonic: (m: string) => void;
  onBalance: (r: BalanceResult) => void;
  onFound: (data: { mnemonic: string; wallet: string; address: string; coin: string; balance: number; source: string }) => void;
  onError: (msg: string) => void;
}

export class Engine {
  private checker = new BalanceChecker();
  private running = false;
  private cb: EngineCallbacks;
  private settings: Settings;
  private wallet: string;
  private timeout: any = null;

  constructor(wallet: string, settings: Settings, cb: EngineCallbacks) {
    this.wallet = wallet;
    this.settings = settings;
    this.cb = cb;
  }

  start() {
    this.running = true;
    this.loop();
  }

  stop() {
    this.running = false;
    if (this.timeout) clearTimeout(this.timeout);
  }

  private async loop() {
    if (!this.running) return;
    
    try {
      // ۱. تولید یک عبارت
      const mnemonic = makeMnemonic(this.settings.wordCount, this.settings.scanType, this.settings.hybridRepeat, this.settings.hybridPositions);
      this.cb.onMnemonic(mnemonic);
      
      // ۲. استخراج آدرس‌ها
      const derived = deriveAddresses(this.wallet, mnemonic, this.settings.selectedCoins);
      
      // ۳. بررسی موجودی
      for (const coin of Object.keys(derived)) {
        for (const address of derived[coin]) {
          if (!this.running) return;
          const r = await this.checker.check(address, coin);
          this.cb.onBalance(r);
          
          if (r.status === 'has-balance' && r.balance > 0) {
            addFound({ wallet: this.wallet, mnemonic, address, coin, balance: String(r.balance), source: r.source, ts: Date.now() });
            this.cb.onFound({ mnemonic, wallet: this.wallet, address, coin, balance: r.balance, source: r.source });
          }
        }
      }
    } catch (e: any) {
      this.cb.onError(e.message);
    }

    // ۴. مکث کوتاه برای جلوگیری از هنگ کردن
    if (this.running) {
      this.timeout = setTimeout(() => this.loop(), 500);
    }
  }
}
