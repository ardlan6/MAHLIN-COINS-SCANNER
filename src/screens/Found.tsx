import { useState } from 'react';
import { Route } from '../App';
import { loadFound, clearFound } from '../core/settings';
import './Found.css';

export default function Found({ go, back }: { go: (r: Route) => void; back: Route }) {
  const [items, setItems] = useState(() => loadFound());

  return (
    <div className="found">
      <div className="found-header">
        <button className="back-btn" onClick={() => go(back)}>←</button>
        <span>یافت‌شده‌ها ({items.length})</span>
        <button className="clr-btn" onClick={() => { clearFound(); setItems([]); }}>پاک</button>
      </div>
      <div className="found-scroll">
        {items.length === 0 && <div className="empty">هیچ موردی با موجودی غیر صفر پیدا نشده</div>}
        {items.map((it, i) => (
          <div key={i} className="found-card">
            <div className="row"><b>کیف:</b> <span>{it.wallet}</span></div>
            <div className="row"><b>کوین:</b> <span>{it.coin.toUpperCase()}</span></div>
            <div className="row"><b>موجودی:</b> <span className="green-txt">{it.balance}</span></div>
            <div className="row"><b>منبع:</b> <span>{it.source}</span></div>
            <div className="row"><b>آدرس:</b></div>
            <div className="mono addr-full">{it.address}</div>
            <div className="row"><b>عبارت:</b></div>
            <div className="mono mnemonic-full">{it.mnemonic}</div>
            <div className="row small">{new Date(it.ts).toLocaleString('fa-IR')}</div>
          </div>
        ))}
      </div>
    </div>
  );
}