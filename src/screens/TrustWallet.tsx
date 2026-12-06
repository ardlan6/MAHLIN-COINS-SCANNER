import { useEffect, useRef, useState } from 'react';
import { Route } from '../App';
import { Engine } from '../core/engine';
import { Settings } from '../core/settings';
import { BalanceResult } from '../core/balance-checker';
import './wallet.css';

interface Props { go: (r: Route) => void; settings: Settings; }

export default function TrustWallet({ go, settings }: Props) {
  const [mnemonics, setMnemonics] = useState<string[]>([]);
  const [balances, setBalances] = useState<BalanceResult[]>([]);
  const [running, setRunning] = useState(false);
  const engineRef = useRef<Engine | null>(null);

  const start = () => {
    if (running) return;
    setRunning(true);
    const engine = new Engine('trust', settings, {
      onMnemonic: m => setMnemonics(p => [m, ...p].slice(0, 100)),
      onBalance: b => setBalances(p => [b, ...p].slice(0, 200)),
      onFound: () => {},
      onError: () => {}
    });
    engineRef.current = engine;
    engine.start();
  };

  const stop = () => {
    engineRef.current?.stop();
    engineRef.current = null;
    setRunning(false);
  };

  useEffect(() => () => engineRef.current?.stop(), []);

  const colorOf = (s: BalanceResult) => {
    if (s.status === 'error') return 'red';
    if (s.status === 'has-balance') return 'green';
    if (s.balance > 0) return 'yellow';
    return 'blue';
  };

  return (
    <div className="wallet trust">
      <div className="wallet-header">
        <button className="hdr-btn" onClick={() => go({ name: 'settings', back: { name: 'trust' } })}>⚙</button>
        <button className="hdr-btn" onClick={() => go({ name: 'found', back: { name: 'trust' } })}>🔍</button>
        <button className="hdr-btn" onClick={() => go({ name: 'coins', back: { name: 'trust' } })}>🪙</button>
        <span className="wallet-title">Trust Wallet</span>
      </div>

      <div className="panel">
        <div className="panel-title">عبارت‌های تولید شده</div>
        <div className="scroll mono">
          {mnemonics.length === 0 && <div className="empty">هنوز چیزی تولید نشده</div>}
          {mnemonics.map((m, i) => <div key={i} className="mnemonic-line">{m}</div>)}
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">آدرس‌ها و موجودی</div>
        <div className="scroll mono">
          {balances.length === 0 && <div className="empty">هنوز بررسی نشده</div>}
          {balances.map((b, i) => (
            <div key={i} className={`bal-line ${colorOf(b)}`}>
              <span className="coin-tag">{b.coin.toUpperCase()}</span>
              <span className="addr">{b.address}</span>
              <span className="amount">{b.balance}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="controls">
        <button className="btn start" onClick={start} disabled={running}>استارت</button>
        <button className="btn stop" onClick={stop} disabled={!running}>استوپ</button>
      </div>
    </div>
  );
}