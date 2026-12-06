import { useEffect, useState } from 'react';
import './Splash.css';

export default function Splash({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const t0 = Date.now();
    const iv = setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / 5000) * 100);
      setProgress(p);
      if (p >= 100) { clearInterval(iv); onDone(); }
    }, 50);
    return () => clearInterval(iv);
  }, [onDone]);

  return (
    <div className="splash">
      <div className="splash-logo">B</div>
      <div className="splash-title">B Wallet Scanner</div>
      <div className="splash-sub">تولید و بررسی عبارت‌های واقعی</div>
      <div className="splash-bar"><div className="splash-bar-fill" style={{ width: `${progress}%` }} /></div>
      <div className="splash-ver">v1.0.0</div>
    </div>
  );
}