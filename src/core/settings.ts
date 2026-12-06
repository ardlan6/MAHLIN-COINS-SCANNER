import { useState } from 'react';
import { Route } from '../App';
import { loadSettings, saveSettings, Settings as S, WordCount, ScanType } from '../core/settings';
import './Settings.css';

export default function Settings({ go, back }: { go: (r: Route) => void; back: Route }) {
  const [s, setS] = useState<S>(() => loadSettings());

  const save = () => { 
    saveSettings(s); 
    go(back); 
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

        {/* باکس ورودی تعداد تکرار که کاملا آزاد است */}
        <div className="set-group">
          <div className="set-label">تعداد تکرار هیبرید (۲ تا ۲۳)</div>
          <input 
            className="set-input" 
            type="number" 
            min={2} 
            max={23} 
            value={s.hybridRepeat || 2}
            onChange={e => {
               const val = parseInt(e.target.value, 10);
               setS({ ...s, hybridRepeat: isNaN(val) ? 2 : Math.min(23, Math.max(2, val)) });
            }} 
          />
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
      </div>

      <button className="save-btn" onClick={save}>ذخیره و بازگشت</button>
    </div>
  );
                }
