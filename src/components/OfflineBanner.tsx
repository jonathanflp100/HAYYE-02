import React from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { useOnlineStatus } from '@/src/hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="bg-amber-100 border-b border-amber-300/60 px-4 py-2.5 text-amber-950 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <WifiOff className="h-4 w-4 shrink-0 text-amber-800 stroke-[1.7]" />
        <p className="text-xs font-medium leading-tight">
          Sem conexão. Exibindo conteúdo salvo quando disponível.
        </p>
      </div>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center gap-1 rounded-lg bg-amber-900/10 px-2.5 py-1 text-xs font-semibold text-amber-950 whitespace-nowrap shrink-0"
      >
        <RefreshCw className="h-3 w-3" />
        Atualizar
      </button>
    </div>
  );
}
