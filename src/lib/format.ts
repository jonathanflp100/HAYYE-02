import type { OrderStatus } from '@/src/types';

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatBRL(value: number | null | undefined): string {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return brlFormatter.format(num);
}

export function formatDateBR(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeBR(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getFirstName(fullName?: string | null): string {
  if (!fullName) return 'você';
  const trimmed = fullName.trim();
  if (!trimmed) return 'você';
  return trimmed.split(/\s+/)[0];
}

const REF_STORAGE_KEY = 'hayye_referral_code';

export function saveRefCodeToStorage(rawCode: string | null | undefined): string | null {
  if (!rawCode) return null;
  const sanitized = rawCode.trim().replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
  if (!sanitized) return null;
  try {
    localStorage.setItem(REF_STORAGE_KEY, sanitized);
  } catch {
    // Ignore storage quota errors
  }
  return sanitized;
}

export function getRefCodeFromStorage(): string {
  try {
    return localStorage.getItem(REF_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; bgClass: string; textClass: string; dotClass: string }
> = {
  pagamento_pendente: {
    label: 'Aguardando pagamento',
    bgClass: 'bg-amber-100/80',
    textClass: 'text-amber-900',
    dotClass: 'bg-amber-600',
  },
  pago: {
    label: 'Pago',
    bgClass: 'bg-emerald-100/80',
    textClass: 'text-emerald-900',
    dotClass: 'bg-emerald-600',
  },
  em_separacao: {
    label: 'Em separação',
    bgClass: 'bg-sky-100/80',
    textClass: 'text-sky-900',
    dotClass: 'bg-sky-600',
  },
  enviado: {
    label: 'Enviado',
    bgClass: 'bg-indigo-100/80',
    textClass: 'text-indigo-900',
    dotClass: 'bg-indigo-600',
  },
  entregue: {
    label: 'Entregue',
    bgClass: 'bg-[#163A2B]/10',
    textClass: 'text-[#163A2B]',
    dotClass: 'bg-[#163A2B]',
  },
  cancelado: {
    label: 'Cancelado',
    bgClass: 'bg-rose-100/80',
    textClass: 'text-rose-900',
    dotClass: 'bg-rose-600',
  },
  devolvido: {
    label: 'Devolvido',
    bgClass: 'bg-stone-200',
    textClass: 'text-stone-800',
    dotClass: 'bg-stone-600',
  },
};

export function isSafeHttpUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
