// app/components/AutoRefresh.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Rafraîchit les données serveur de la page à intervalle régulier (sans rechargement complet). */
export default function AutoRefresh({ intervalMs = 300000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh();
    }, intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
