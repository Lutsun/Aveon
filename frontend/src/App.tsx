import { lazy, Suspense } from 'react';
import { boutiqueFermee, THEME } from './config/site';

const ClassicApp = lazy(() => import('./ClassicApp'));
const NoelApp = lazy(() => import('./noel/NoelApp'));
const Fermeture = lazy(() => import('./noel/Fermeture'));

export default function App() {
  const fermee = boutiqueFermee();
  const Boutique = THEME === 'noel' ? NoelApp : ClassicApp;
  const fond = fermee ? '#8F0B14' : THEME === 'noel' ? '#14203A' : '#f9fafb';
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: fond }} />}>
      {fermee ? <Fermeture /> : <Boutique />}
    </Suspense>
  );
}
