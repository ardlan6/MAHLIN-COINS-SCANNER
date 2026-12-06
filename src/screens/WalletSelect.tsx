import { Route } from '../App';
import './WalletSelect.css';

const WALLETS = [
  { id: 'trust', name: 'Trust Wallet', color: '#3375bb', img: '/wallets/trust.png' },
  { id: 'safepal', name: 'SafePal', color: '#1a2a5e', img: '/wallets/safepal.png' },
  { id: 'metamask', name: 'MetaMask', color: '#f6851b', img: '/wallets/metamask.png' },
  { id: 'electrum', name: 'Electrum', color: '#c9a0ff', img: '/wallets/electrum.png' },
  { id: 'zenhir', name: 'Zenhir', color: '#14b8a6', img: '/wallets/zenhir.png' }
];

export default function WalletSelect({ go }: { go: (r: Route) => void }) {
  const pick = (id: string) => {
    if (id === 'trust') go({ name: 'trust' });
    else if (id === 'safepal') go({ name: 'safepal' });
    else if (id === 'metamask') go({ name: 'metamask' });
    else if (id === 'electrum') go({ name: 'electrum' });
    else go({ name: 'zenhir' });
  };

  return (
    <div className="ws">
      <h1 className="ws-title">نوع کیف پول</h1>
      <p className="ws-sub">کیف پول موردنظر را انتخاب کنید</p>
      <div className="ws-grid">
        {WALLETS.map(w => (
          <button key={w.id} className="ws-card" onClick={() => pick(w.id)} style={{ borderColor: w.color }}>
            <div className="ws-icon-wrap" style={{ background: w.color }}>
              <img src={w.img} alt={w.name} className="ws-icon"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
              <span className="ws-fallback">{w.name[0]}</span>
            </div>
            <span className="ws-name">{w.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}