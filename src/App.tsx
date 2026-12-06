import { useState, useEffect } from 'react';
import Splash from './screens/Splash';
import WalletSelect from './screens/WalletSelect';
import TrustWallet from './screens/TrustWallet';
import SafePal from './screens/SafePal';
import MetaMask from './screens/MetaMask';
import Electrum from './screens/Electrum';
import Zenhir from './screens/Zenhir';
import Settings from './screens/Settings';
import Found from './screens/Found';
import Coins from './screens/Coins';
import { loadSettings, Settings as S } from './core/settings';

export type Route =
  | { name: 'splash' } | { name: 'wallets' } | { name: 'trust' } | { name: 'safepal' }
  | { name: 'metamask' } | { name: 'electrum' } | { name: 'zenhir' }
  | { name: 'settings'; back: Route } | { name: 'found'; back: Route } | { name: 'coins'; back: Route };

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'splash' });
  const [settings, setSettings] = useState<S>(() => loadSettings());

  useEffect(() => {
    setSettings(loadSettings());
  }, [route]);

  const go = (r: Route) => setRoute(r);

  if (route.name === 'splash') return <Splash onDone={() => go({ name: 'wallets' })} />;
  if (route.name === 'wallets') return <WalletSelect go={go} />;
  // اضافه کردن key به کامپوننت ها برای فورس رفرش شدن با تغییر تنظیمات
  if (route.name === 'trust') return <TrustWallet go={go} settings={settings} key={JSON.stringify(settings)} />;
  if (route.name === 'safepal') return <SafePal go={go} settings={settings} key={JSON.stringify(settings)} />;
  if (route.name === 'metamask') return <MetaMask go={go} settings={settings} key={JSON.stringify(settings)} />;
  if (route.name === 'electrum') return <Electrum go={go} settings={settings} key={JSON.stringify(settings)} />;
  if (route.name === 'zenhir') return <Zenhir go={go} settings={settings} key={JSON.stringify(settings)} />;
  if (route.name === 'settings') return <Settings go={go} back={route.back} />;
  if (route.name === 'found') return <Found go={go} back={route.back} />;
  if (route.name === 'coins') return <Coins go={go} back={route.back} />;
  return null;
}
