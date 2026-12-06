import { useState } from 'react';
import { Route } from '../App';
import { loadSettings, saveSettings } from '../core/settings';
import './Coins.css';

const ALL_COINS = [
  { id: 'btc', name: 'Bitcoin', sym: 'BTC', color: '#f7931a' },
  { id: 'bch', name: 'Bitcoin Cash', sym: 'BCH', color: '#8dc351' },
  { id: 'ltc', name: 'Litecoin', sym: 'LTC', color: '#a6a9aa' },
  { id: 'doge', name: 'Dogecoin', sym: 'DOGE', color: '#c2a633' },
  { id: 'eth', name: 'Ethereum', sym: 'ETH', color: '#627eea' },
  { id: 'bnb', name: 'BNB', sym: 'BNB', color: '#f3ba2f' },
  { id: 'usdt', name: 'Tether', sym: 'USDT', color: '#26a17b' },
  { id: 'pepe', name: 'Pepe', sym: 'PEPE', color: '#3d8130' },
  { id: 'shiba', name: 'Shiba Inu', sym: 'SHIB', color: '#f00500' },
  { id: 'tron', name: 'Tron', sym: 'TRX', color: '#ff060a' },
  { id: 'xrp', name: 'XRP', sym: 'XRP', color: '#25a768' },
  { id: 'near', name: 'NEAR', sym: 'NEAR', color: '#00ec97' },
  { id: 'okx', name: 'OKB', sym: 'OKB', color: '#2081e2' }
];

export default function Coins({ go, back }: { go: (r: Route) => void; back: Route }) {
  const [sel, setSel] = useState<string[]>(() => loadSettings().selectedCoins);

  const toggle = (id: string) => {
    setSel(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const save = () => {
    const s = loadSettings();
    s.selectedCoins = sel.length ? sel : ['btc'];
    saveSettings(s);
    go(back);
  };

  return (
    <div className="coins">
      <div className="coins-header">
        <button className="back-btn" onClick={() => go(back)}>←</button>
        <span>انتخاب کوین‌ها</span>
        <button className="sel-all" onClick={() => setSel(ALL_COINS.map(c => c.id))}>همه</button>
      </div>
      <div className="coins-scroll">
        {ALL_COINS.map(c => (
          <button key={c.id} className={`coin-card ${sel.includes(c.id) ? 'active' : ''}`} onClick={() => toggle(c.id)}>
            <div className="coin-circle" style={{ background: c.color }}>
              <span className="coin-sym">{c.sym.slice(0, 3)}</span>
            </div>
            <div className="coin-info">
              <div className="coin-name">{c.name}</div>
              <div className="coin-sub">{c.sym}</div>
            </div>
            <div className="coin-check">{sel.includes(c.id) ? '✓' : ''}</div>
          </button>
        ))}
      </div>
      <button className="save-btn" onClick={save}>ذخیره و بازگشت</button>
    </div>
  );
}