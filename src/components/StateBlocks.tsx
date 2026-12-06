import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3.5">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="hayye-card p-3 animate-pulse">
          <div className="aspect-[4/3] w-full rounded-[14px] bg-[#163A2B]/10 mb-3" />
          <div className="h-3 w-16 rounded bg-[#163A2B]/10 mb-2" />
          <div className="h-4 w-full rounded bg-[#163A2B]/12 mb-1.5" />
          <div className="h-4 w-2/3 rounded bg-[#163A2B]/10 mb-3" />
          <div className="h-9 w-full rounded-xl bg-[#163A2B]/12" />
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="hayye-card p-4 animate-pulse space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 rounded bg-[#163A2B]/12" />
            <div className="h-4 w-20 rounded bg-[#163A2B]/10" />
          </div>
          <div className="h-3 w-3/4 rounded bg-[#163A2B]/10" />
          <div className="h-3 w-1/2 rounded bg-[#163A2B]/10" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({
  title = 'Não foi possível carregar',
  message = 'Verifique sua conexão e tente novamente.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="hayye-card p-6 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-100 text-rose-800">
        <AlertCircle className="h-5 w-5 stroke-[1.7]" />
      </div>
      <h3 className="font-serif-display text-xl font-semibold text-[#163A2B]">{title}</h3>
      <p className="mt-1 text-sm text-[#24533F]">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#163A2B] px-4 py-2.5 text-xs font-semibold text-[#FBF8F2] transition active:scale-[0.98]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Tentar novamente
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="hayye-card p-7 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#163A2B]/8 text-[#163A2B]">
        {icon}
      </div>
      <h3 className="font-serif-display text-xl font-semibold text-[#163A2B]">{title}</h3>
      <p className="mt-1.5 text-sm text-[#24533F] leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
