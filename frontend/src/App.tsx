import { lazy, Suspense } from 'react';
import { boutiqueFermee } from './config/site';

const ClassicApp = lazy(() => import('./ClassicApp'));
const Fermeture = lazy(() => import('./noel/Fermeture'));

export default function App() {
  const fermee = boutiqueFermee();
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: fermee ? '#8F0B14' : '#f9fafb' }} />}>
      {fermee ? <Fermeture /> : <ClassicApp />}
    </Suspense>
  );
}
