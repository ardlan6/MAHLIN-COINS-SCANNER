 
import { useState } from 'react';
import { Route } from '../App';
import { loadSettings, saveSettings, Settings as S, WordCount, ScanType, ApiKey } from '../core/settings';
import './Settings.css';

export default function Settings({ go, back }: { go: (r: Route) => void; back: Route }) {
  const [s, setS] = useState<S>(() => loadSettings());
  const [newApiType, setNewApiType] = useState<ApiKey['provider']>('etherscan');
  const [newApiValue, setNewApiValue] = useState('');
  const [newSource, setNewSource] = useState('');

  const save = () => { 
    saveSettings(s); 
    go(back); 
  };

  const addApi = () => {
    if (!newApiValue.trim()) return;
    setS({ ...s, apiKeys: [...s.apiKeys, { id: Date.now().toString(), provider: newApiType, value: newApiValue.trim(), active: true }] });
    setNewApiValue('');
  };

  const addSource = () => {
    if (!newSource.trim()) return;
    setS({ ...s, publicSources: [...s.publicSources, newSource.trim()] });
    setNewSource('');
  };

  return (
    <div className="settings">
      <div className="settings-header">
        <button className="back-btn" onClick={() => go(back)}>←</button>
        <span>تنظیمات</span>
      </div>

      <div className="set-scroll">
        <div className="set-group">
          <div className="set-label">تعداد کلمات</div>
          <div className="set-row">
            {([12, 15, 18, 21, 24] as WordCount[]).map(n => (
              <button key={n} className={`chip ${s.wordCount === n ? 'active' : ''}`} onClick={() => setS({ ...s, wordCount: n })}>{n}</button>
            ))}
          </div>
        </div>

        <div className="set-group">
          <div className="set-label">نوع اسکن</div>
          <div className="set-row">
            {([['sequence','ترتیبی'],['random','رندم'],['hybrid','هیبرید'],['hybrid-scalar','هیبرید اسکالر'],['ai-weight','وزنی AI']] as [ScanType,string][]).map(([k,l]) => (
              <button key={k} className={`chip ${s.scanType === k ? 'active' : ''}`} onClick={() => setS({ ...s, scanType: k })}>{l}</button>
            ))}
          </div>
        </div>

        <div className="set-group">
          <div className="set-label">تعداد تکرار هیبرید (۲ تا ۲۳)</div>
          <div className="set-row" style={{ alignItems: 'center', gap: '10px', direction: 'ltr', justifyContent: 'center' }}>
            <button 
              className="chip active" 
              onClick={() => setS({ ...s, hybridRepeat: Math.min(23, (s.hybridRepeat || 2) + 1) })}
              style={{ fontSize: '20px', padding: '4px 16px' }}
            >+</button>
            
            <input 
              className="set-input" 
              type="text" 
              inputMode="numeric"
              value={s.hybridRepeat ?? 2} 
              onChange={e => {
                const val = parseInt(e.target.value, 10);
                if (!isNaN(val)) {
                  setS({ ...s, hybridRepeat: Math.min(23, Math.max(2, val)) });
                }
              }}
              style={{ textAlign: 'center', width: '60px', fontSize: '18px', padding: '8px' }}
            />

            <button 
              className="chip active" 
              onClick={() => setS({ ...s, hybridRepeat: Math.max(2, (s.hybridRepeat || 2) - 1) })}
              style={{ fontSize: '20px', padding: '4px 16px' }}
            >-</button>
          </div>
        </div>

        <div className="set-group">
          <div className="set-label">موقعیت تکرار در هیبرید اسکالر</div>
          <div className="set-row">
            {(['start','middle','end'] as const).map(p => (
              <button key={p} className={`chip ${s.hybridPositions.includes(p) ? 'active' : ''}`}
                onClick={() => {
                  const has = s.hybridPositions.includes(p);
                  const next = has ? s.hybridPositions.filter(x => x !== p) : [...s.hybridPositions, p];
                  setS({ ...s, hybridPositions: next.length ? next : ['middle'] });
                }}>{p === 'start' ? 'اول' : p === 'middle' ? 'وسط' : 'آخر'}</button>
            ))}
          </div>
        </div>

        <div className="set-group">
          <div className="set-label">کلیدهای API</div>
          <div className="set-row">
            <select className="set-input" value={newApiType} onChange={e => setNewApiType(e.target.value as any)}>
              <option value="etherscan">Etherscan</option>
              <option value="infura">Infura</option>
              <option value="goldrush">GoldRush</option>
              <option value="blockscout">Blockscout</option>
              <option value="custom">سفارشی</option>
            </select>
          </div>
          <div className="set-row">
            <input className="set-input" placeholder="مقدار کلید" value={newApiValue} onChange={e => setNewApiValue(e.target.value)} />
            <button className="chip active" onClick={addApi}>+</button>
          </div>
          <div className="api-list">
            {s.apiKeys.map(k => (
              <div key={k.id} className="api-item">
                <span>{k.provider}</span>
                <span className="api-val mono">{k.value.slice(0, 8)}…</span>
                <button onClick={() => setS({ ...s, apiKeys: s.apiKeys.filter(x => x.id !== k.id) })}>✕</button>
              </div>
            ))}
          </div>
        </div>

        <div className="set-group">
          <div className="set-label">منابع عمومی بررسی</div>
          <div className="set-row">
            <input className="set-input" placeholder="https://..." value={newSource} onChange={e => setNewSource(e.target.value)} />
            <button className="chip active" onClick={addSource}>+</button>
          </div>
          <div className="api-list">
            {s.publicSources.map((src, i) => (
              <div key={i} className="api-item">
                <span className="api-val mono">{src}</span>
                <button onClick={() => setS({ ...s, publicSources: s.publicSources.filter((_, x) => x !== i) })}>✕</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button className="save-btn" onClick={save}>ذخیره و بازگشت</button>
    </div>
  );
}
