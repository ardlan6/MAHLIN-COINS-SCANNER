import axios from 'axios';
import { PUBLIC_SOURCES, Source } from './sources';

export type BalanceStatus = 'ok' | 'error' | 'has-tx' | 'has-balance';

export interface BalanceResult {
  address: string;
  coin: string;
  balance: number;
  status: BalanceStatus;
  source: string;
  error?: string;
}

interface SourceHealth { fails: number; disabled: boolean; }

export class BalanceChecker {
  private health: Map<string, SourceHealth> = new Map();
  private rr: Map<string, number> = new Map();

  private pickSource(coin: string): Source | null {
    const sources = PUBLIC_SOURCES[coin] || [];
    if (sources.length === 0) return null;
    const start = this.rr.get(coin) || 0;
    for (let i = 0; i < sources.length; i++) {
      const s = sources[(start + i) % sources.length];
      const h = this.health.get(s.id) || { fails: 0, disabled: false };
      if (h.disabled) continue;
      this.rr.set(coin, (start + i + 1) % sources.length);
      return s;
    }
    return null;
  }

  async check(address: string, coin: string): Promise<BalanceResult> {
    const src = this.pickSource(coin);
    if (!src) {
      return { address, coin, balance: 0, status: 'error', source: 'none', error: 'no source' };
    }
    try {
      const url = src.buildUrl(address);
      const method = src.id === 'nearrpc' ? 'post' : 'get';
      const body = src.id === 'nearrpc'
        ? { jsonrpc: '2.0', id: 'dontcare', method: 'query', params: { request_type: 'view_account', finality: 'final', account_id: address } }
        : undefined;
      const res = method === 'post' ? await axios.post(url, body, { timeout: 8000 }) : await axios.get(url, { timeout: 8000 });
      const balance = src.parseBalance(res.data);
      const h = this.health.get(src.id) || { fails: 0, disabled: false };
      h.fails = 0;
      this.health.set(src.id, h);
      let status: BalanceStatus = 'ok';
      if (balance > 0) status = 'has-balance';
      return { address, coin, balance, status, source: src.id };
    } catch (e: any) {
      const h = this.health.get(src.id) || { fails: 0, disabled: false };
      h.fails++;
      if (h.fails >= 4) h.disabled = true;
      this.health.set(src.id, h);
      return { address, coin, balance: 0, status: 'error', source: src.id, error: e.message };
    }
  }
}