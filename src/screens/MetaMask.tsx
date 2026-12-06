import { useEffect, useRef, useState } from 'react';
import { Route } from '../App';
import { Engine } from '../core/engine';
import { Settings } from '../core/settings';
import { BalanceResult } from '../core/balance-checker';
import './wallet.css';

export default function MetaMask({ go, settings }: { go: (r: Route) => void; settings: Settings }) {
  const [mnemonics, setMnemonics] = useState<string[]>([]);
  const [balances, setBalances] = useState<BalanceResult[]>([]);
  const [running, setRunning] = useState(false);
  const engineRef = useRef<Engine | null>(null);

  const start = () => {
    if (running) return;
    setRunning(true);
    const engine = new Engine('metamask', settings, {
      onMnemonic: m => setMnemonics(p => [m, ...p].slice(0, 100)),
      onBalance: b => setBalances(p => [b, ...p].slice(0, 200)),
      onFound: () => {}, onError: () => {}
    });
    engineRef.current = engine;
    engine.start();
  };
  const stop = () => { engineRef.current?.stop(); engineRef.current = null; setRunning(false); };
  useEffect(() => () => engineRef.current?.stop(), []);

  const colorOf = (s: BalanceResult) => s.status === 'error' ? 'red' : s.status === 'has-balance' ? 'green' : s.balance > 0 ? 'yellow' : 'blue';

  return (
    <div className="wallet metamask">
      <div className="wallet-header">
        <button className="hdr-btn" onClick={() => go({ name: 'settings', back: { name: 'metamask' } })}>⚙</button>
        <button className="hdr-btn" onClick={() => go({ name: 'found', back: { name: 'metamask' } })}>🔍</button>
        <button className="hdr-btn" onClick={() => go({ name: 'coins', back: { name: 'metamask' } })}>🪙</button>
        <span className="wallet-title">MetaMask</span>
      </div>
      <div className="panel">
        <div className="panel-title">عبارت‌ها</div>
        <div className="scroll mono">
          {mnemonics.length === 0 ? <div className="empty">—</div> : mnemonics.map((m, i) => <div key={i} className="mnemonic-line">{m}</div>)}
        </div>
      </div>
      <div className="panel">
        <div className="panel-title">آدرس‌ها</div>
        <div className="scroll mono">
          {balances.length === 0 ? <div className="empty">—</div> : balances.map((b, i) => (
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