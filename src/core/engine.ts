import { makeMnemonic } from './bip39';
import { deriveAddresses } from './derivation';
import { BalanceChecker, BalanceResult } from './balance-checker';
import { WorkerPool } from './worker-pool';
import { Settings, addFound } from './settings';

export interface EngineCallbacks {
  onMnemonic: (m: string) => void;
  onBalance: (r: BalanceResult) => void;
  onFound: (data: { mnemonic: string; wallet: string; address: string; coin: string; balance: number; source: string }) => void;
  onError: (msg: string) => void;
}

export class Engine {
  private genPool: WorkerPool;
  private checkPool: WorkerPool;
  private checker = new BalanceChecker();
  private running = false;
  private cb: EngineCallbacks;
  private settings: Settings;
  private wallet: string;

  constructor(wallet: string, settings: Settings, cb: EngineCallbacks) {
    this.wallet = wallet;
    this.settings = settings;
    this.cb = cb;
    this.genPool = new WorkerPool(settings.workers.gen, settings.workers.queue);
    this.checkPool = new WorkerPool(settings.workers.check, settings.workers.queue);
  }

  start() { this.running = true; this.loop(); }

  stop() { this.running = false; this.genPool.stop(); this.checkPool.stop(); }

  private async loop() {
    while (this.running) {
      this.genPool.push(async () => {
        if (!this.running) return;
        try {
          const mnemonic = makeMnemonic(this.settings.wordCount, this.settings.scanType, this.settings.hybridRepeat, this.settings.hybridPositions);
          this.cb.onMnemonic(mnemonic);
          const derived = deriveAddresses(this.wallet, mnemonic, this.settings.selectedCoins);
          for (const coin of Object.keys(derived)) {
            for (const address of derived[coin]) {
              this.checkPool.push(async () => {
                if (!this.running) return;
                const r = await this.checker.check(address, coin);
                this.cb.onBalance(r);
                if (r.status === 'has-balance' && r.balance > 0) {
                  addFound({ wallet: this.wallet, mnemonic, address, coin, balance: String(r.balance), source: r.source, ts: Date.now() });
                  this.cb.onFound({ mnemonic, wallet: this.wallet, address, coin, balance: r.balance, source: r.source });
                }
              });
            }
          }
        } catch (e: any) { this.cb.onError(e.message); }
      });
    }
  }
}