import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  Copy,
  Download,
  Info,
  Loader2,
  ReceiptText,
  Share2,
  Users,
  Wallet,
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { supabase } from '@/src/lib/supabase';
import { formatBRL, formatDateBR } from '@/src/lib/format';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/hooks/useToast';
import type {
  CommissionEntry,
  CommissionPayout,
  CommissionStatus,
  DirectReferral,
  PixKeyType,
  ReferralSummary,
} from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { BotanicalCorner } from '@/src/components/BotanicalDecor';
import { EmptyState, ErrorState, ListSkeleton } from '@/src/components/StateBlocks';

const COMMISSION_STATUS_META: Record<
  CommissionStatus,
  { label: string; bgClass: string; textClass: string; dotClass: string }
> = {
  pendente: {
    label: 'Pendente',
    bgClass: 'bg-amber-100/80',
    textClass: 'text-amber-900',
    dotClass: 'bg-amber-600',
  },
  aprovada: {
    label: 'Aprovada',
    bgClass: 'bg-sky-100/80',
    textClass: 'text-sky-900',
    dotClass: 'bg-sky-600',
  },
  disponivel: {
    label: 'Disponível',
    bgClass: 'bg-emerald-100/80',
    textClass: 'text-emerald-900',
    dotClass: 'bg-emerald-600',
  },
  paga: {
    label: 'Paga',
    bgClass: 'bg-[#163A2B]/10',
    textClass: 'text-[#163A2B]',
    dotClass: 'bg-[#163A2B]',
  },
  estornada: {
    label: 'Estornada',
    bgClass: 'bg-rose-100/80',
    textClass: 'text-rose-900',
    dotClass: 'bg-rose-600',
  },
};

const STATUS_FILTER_OPTIONS: Array<{ value: 'todos' | CommissionStatus; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'pendente', label: 'Pendente' },
  { value: 'aprovada', label: 'Aprovada' },
  { value: 'disponivel', label: 'Disponível' },
  { value: 'paga', label: 'Paga' },
  { value: 'estornada', label: 'Estornada' },
];

const PIX_KEY_OPTIONS: Array<{ value: PixKeyType; label: string; placeholder: string }> = [
  { value: 'cpf', label: 'CPF', placeholder: '000.000.000-00' },
  { value: 'cnpj', label: 'CNPJ', placeholder: '00.000.000/0000-00' },
  { value: 'email', label: 'E-mail', placeholder: 'seu@email.com' },
  { value: 'telefone', label: 'Telefone', placeholder: '+55 11 99999-9999' },
  { value: 'aleatoria', label: 'Chave aleatória', placeholder: 'Cole sua chave aleatória' },
];

function formatPercentBR(value: number | null | undefined): string {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

function getMonthKey(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!year || !month) return monthKey;
  const date = new Date(year, month - 1, 1);
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function getPayoutStatusMeta(status?: string | null) {
  const normalized = (status ?? 'solicitado').toLowerCase();
  if (normalized.includes('pag') || normalized === 'paid' || normalized === 'concluido') {
    return {
      label: 'Pago',
      bgClass: 'bg-[#163A2B]/10',
      textClass: 'text-[#163A2B]',
      dotClass: 'bg-[#163A2B]',
    };
  }
  if (normalized.includes('recus') || normalized.includes('cancel') || normalized.includes('rejeit')) {
    return {
      label: status || 'Cancelado',
      bgClass: 'bg-rose-100/80',
      textClass: 'text-rose-900',
      dotClass: 'bg-rose-600',
    };
  }
  if (normalized.includes('aprov') || normalized.includes('process')) {
    return {
      label: status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Em processamento',
      bgClass: 'bg-sky-100/80',
      textClass: 'text-sky-900',
      dotClass: 'bg-sky-600',
    };
  }
  return {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Solicitado',
    bgClass: 'bg-amber-100/80',
    textClass: 'text-amber-900',
    dotClass: 'bg-amber-600',
  };
}

function getPixTypeLabel(type?: string | null): string {
  const found = PIX_KEY_OPTIONS.find((opt) => opt.value === (type ?? '').toLowerCase());
  return found ? found.label : type || 'Pix';
}

export function ReferralsPage() {
  const { profile, user, refreshProfile } = useAuth();
  const toast = useToast();
  const qrWrapperRef = useRef<HTMLDivElement | null>(null);

  const referralCode = profile?.referral_code?.trim() || '';
  const referralLink = referralCode
    ? `${window.location.origin}/?ref=${encodeURIComponent(referralCode)}`
    : '';

  // Summary state
  const [summary, setSummary] = useState<ReferralSummary | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  // Direct referrals state
  const [referrals, setReferrals] = useState<DirectReferral[]>([]);
  const [loadingReferrals, setLoadingReferrals] = useState(true);
  const [referralsError, setReferralsError] = useState<string | null>(null);

  // Commissions ledger state
  const [commissions, setCommissions] = useState<CommissionEntry[]>([]);
  const [loadingCommissions, setLoadingCommissions] = useState(true);
  const [commissionsError, setCommissionsError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'todos' | CommissionStatus>('todos');
  const [monthFilter, setMonthFilter] = useState<string>('todos');

  // Payouts state
  const [payouts, setPayouts] = useState<CommissionPayout[]>([]);
  const [loadingPayouts, setLoadingPayouts] = useState(true);
  const [payoutsError, setPayoutsError] = useState<string | null>(null);
  const [showPayoutForm, setShowPayoutForm] = useState(false);
  const [pixType, setPixType] = useState<PixKeyType>('cpf');
  const [pixKey, setPixKey] = useState('');
  const [submittingPayout, setSubmittingPayout] = useState(false);

  const loadSummary = useCallback(async () => {
    if (!supabase) return;
    setLoadingSummary(true);
    setSummaryError(null);
    try {
      const { data, error } = await supabase.rpc('my_referral_summary');
      if (error) {
        setSummaryError(error.message || 'Erro ao carregar resumo.');
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      setSummary({
        total_referrals: Number(row?.total_referrals ?? 0),
        buyers: Number(row?.buyers ?? 0),
        commission_pending: Number(row?.commission_pending ?? 0),
        commission_available: Number(row?.commission_available ?? 0),
        commission_paid: Number(row?.commission_paid ?? 0),
      });
    } catch {
      setSummaryError('Não foi possível carregar o resumo de comissões.');
    } finally {
      setLoadingSummary(false);
    }
  }, []);

  const loadReferrals = useCallback(async () => {
    if (!supabase) return;
    setLoadingReferrals(true);
    setReferralsError(null);
    try {
      const { data, error } = await supabase.rpc('my_referrals');
      if (error) {
        setReferralsError(error.message || 'Erro ao carregar indicados.');
        return;
      }
      setReferrals((data as DirectReferral[]) ?? []);
    } catch {
      setReferralsError('Não foi possível carregar seus indicados diretos.');
    } finally {
      setLoadingReferrals(false);
    }
  }, []);

  const loadCommissions = useCallback(async () => {
    if (!supabase) return;
    setLoadingCommissions(true);
    setCommissionsError(null);
    try {
      const { data, error } = await supabase
        .from('commissions')
        .select('created_at, amount, percent, base_amount, status, available_at')
        .order('created_at', { ascending: false });

      if (error) {
        setCommissionsError(error.message || 'Erro ao carregar extrato.');
        return;
      }
      setCommissions((data as CommissionEntry[]) ?? []);
    } catch {
      setCommissionsError('Não foi possível carregar o extrato de comissões.');
    } finally {
      setLoadingCommissions(false);
    }
  }, []);

  const loadPayouts = useCallback(async () => {
    if (!supabase) return;
    setLoadingPayouts(true);
    setPayoutsError(null);
    try {
      const { data, error } = await supabase.from('commission_payouts').select('*');
      if (error) {
        setPayoutsError(error.message || 'Erro ao carregar saques.');
        return;
      }
      const rows = ((data as CommissionPayout[]) ?? []).slice().sort((a, b) => {
        const da = new Date(a.created_at || a.requested_at || 0).getTime();
        const db = new Date(b.created_at || b.requested_at || 0).getTime();
        return db - da;
      });
      setPayouts(rows);
    } catch {
      setPayoutsError('Não foi possível carregar sua lista de saques.');
    } finally {
      setLoadingPayouts(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    loadSummary();
    loadReferrals();
    loadCommissions();
    loadPayouts();
  }, [user?.id, loadSummary, loadReferrals, loadCommissions, loadPayouts]);

  useEffect(() => {
    if (!user?.id || profile?.referral_code) return;
    refreshProfile();
  }, [user?.id, profile?.referral_code, refreshProfile]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    commissions.forEach((c) => {
      const key = getMonthKey(c.created_at);
      if (key) set.add(key);
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [commissions]);

  const filteredCommissions = useMemo(() => {
    return commissions.filter((c) => {
      if (statusFilter !== 'todos' && c.status !== statusFilter) return false;
      if (monthFilter !== 'todos' && getMonthKey(c.created_at) !== monthFilter) return false;
      return true;
    });
  }, [commissions, statusFilter, monthFilter]);

  const handleCopyLink = async () => {
    if (!referralLink) return;
    try {
      await navigator.clipboard.writeText(referralLink);
      toast.success('Link de indicação copiado!');
    } catch {
      toast.info(referralLink);
    }
  };

  const handleShare = async () => {
    if (!referralLink || !referralCode) return;
    const shareText = `Conheça a HAYYE — saúde integrativa e suplementos selecionados! Use meu código ${referralCode} ao criar sua conta:`;
    const fullMessage = `${shareText} ${referralLink}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Convite HAYYE',
          text: shareText,
          url: referralLink,
        });
        return;
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(fullMessage);
      toast.success('Mensagem pronta para WhatsApp copiada!');
    } catch {
      toast.info(fullMessage);
    }
  };

  const handleDownloadQrPng = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) {
      toast.error('Não foi possível gerar a imagem do QR Code.');
      return;
    }
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `hayye-indicacao-${referralCode || 'qrcode'}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('QR Code salvo em PNG!');
    } catch {
      toast.error('Não foi possível baixar o QR Code.');
    }
  };

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    const cleanKey = pixKey.trim();
    if (!cleanKey) {
      toast.error('Informe sua chave Pix.');
      return;
    }
    if (pixType === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanKey)) {
      toast.error('Informe um e-mail válido para a chave Pix.');
      return;
    }
    if (cleanKey.length > 140) {
      toast.error('A chave Pix informada é muito longa.');
      return;
    }

    setSubmittingPayout(true);
    try {
      const { error } = await supabase.rpc('request_payout', {
        p_pix_key_type: pixType,
        p_pix_key: cleanKey,
      });

      if (error) {
        toast.error(error.message || 'Não foi possível solicitar o saque.');
        return;
      }

      toast.success('Solicitação de saque enviada!');
      setPixKey('');
      setShowPayoutForm(false);
      await Promise.all([loadSummary(), loadCommissions(), loadPayouts()]);
    } catch {
      toast.error('Erro ao solicitar saque. Tente novamente.');
    } finally {
      setSubmittingPayout(false);
    }
  };

  const canRequestPayout = (summary?.commission_available ?? 0) > 0;
  const selectedPixMeta =
    PIX_KEY_OPTIONS.find((opt) => opt.value === pixType) ?? PIX_KEY_OPTIONS[0];

  return (
    <AppShell title="Indicações">
      <div className="space-y-5">
        {/* Card verde: Código, Link, Compartilhar e QR Code */}
        <section className="relative overflow-hidden rounded-[20px] bg-[#163A2B] p-5 text-[#FBF8F2] shadow-lg">
          <BotanicalCorner className="absolute -right-3 -top-3 h-32 w-32 text-[#FBF8F2]" />

          <div className="relative z-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B872]">
              Seu código de indicação
            </p>

            {referralCode ? (
              <>
                <p className="mt-1 font-serif-display text-3xl font-semibold tracking-[0.12em] text-[#FBF8F2]">
                  {referralCode}
                </p>
                <p className="mt-1 text-xs text-[#FBF8F2]/75 break-all">
                  {referralLink}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="hayye-btn-gold flex h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition active:scale-[0.98]"
                  >
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                    <span className="whitespace-nowrap">Copiar link</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#FBF8F2]/35 bg-[#FBF8F2]/10 px-3 text-xs font-semibold text-[#FBF8F2] backdrop-blur-xs transition hover:bg-[#FBF8F2]/18 active:scale-[0.98]"
                  >
                    <Share2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="whitespace-nowrap">Compartilhar</span>
                  </button>
                </div>

                {/* QR Code do link + Baixar PNG */}
                <div className="mt-5 flex items-center gap-4 rounded-2xl bg-[#FBF8F2] p-3.5 text-[#163A2B]">
                  <div
                    ref={qrWrapperRef}
                    className="shrink-0 overflow-hidden rounded-xl bg-white p-1.5 shadow-xs"
                  >
                    <QRCodeCanvas
                      value={referralLink}
                      size={256}
                      level="M"
                      marginSize={2}
                      fgColor="#163A2B"
                      bgColor="#FFFFFF"
                      style={{ width: 112, height: 112 }}
                      className="block"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <p className="font-serif-display text-lg font-semibold leading-tight text-[#163A2B]">
                        QR Code de convite
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#24533F]">
                        Mostre ou envie para quem deseja se cadastrar com sua indicação.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadQrPng}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#163A2B] px-3 text-xs font-semibold text-[#FBF8F2] transition hover:bg-[#24533F] active:scale-[0.98]"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0" />
                      <span className="whitespace-nowrap">Baixar PNG</span>
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-3 rounded-2xl bg-[#FBF8F2]/10 p-4 text-xs text-[#FBF8F2]/85">
                Seu código de indicação ainda está sendo preparado. Atualize a página em instantes.
              </div>
            )}
          </div>
        </section>

        {/* Resumo: 3 cards (Pendente, Disponível, Pago) + Solicitar saque */}
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
              Resumo
            </h2>
            {!loadingSummary && summary && (
              <p className="text-xs text-[#24533F] tabular-nums">
                {summary.total_referrals}{' '}
                {summary.total_referrals === 1 ? 'indicado' : 'indicados'} ·{' '}
                {summary.buyers} {summary.buyers === 1 ? 'comprador' : 'compradores'}
              </p>
            )}
          </div>

          {loadingSummary ? (
            <div className="grid grid-cols-3 gap-2.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="hayye-card p-3.5 animate-pulse space-y-2">
                  <div className="h-3 w-14 rounded bg-[#163A2B]/12" />
                  <div className="h-5 w-full rounded bg-[#163A2B]/15" />
                </div>
              ))}
            </div>
          ) : summaryError ? (
            <ErrorState message={summaryError} onRetry={loadSummary} />
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              <div className="hayye-card p-3 text-center">
                <p className="text-[11px] font-medium text-[#24533F]">Pendente</p>
                <p className="mt-1 text-[13px] sm:text-sm font-bold text-[#163A2B] tabular-nums truncate">
                  {formatBRL(summary?.commission_pending)}
                </p>
              </div>
              <div className="hayye-card p-3 text-center ring-1 ring-[#C9A35A]/50">
                <p className="text-[11px] font-medium text-[#24533F]">Disponível</p>
                <p className="mt-1 text-[13px] sm:text-sm font-bold text-[#163A2B] tabular-nums truncate">
                  {formatBRL(summary?.commission_available)}
                </p>
              </div>
              <div className="hayye-card p-3 text-center">
                <p className="text-[11px] font-medium text-[#24533F]">Pago</p>
                <p className="mt-1 text-[13px] sm:text-sm font-bold text-[#163A2B] tabular-nums truncate">
                  {formatBRL(summary?.commission_paid)}
                </p>
              </div>
            </div>
          )}

          {/* Solicitar saque */}
          <button
            type="button"
            disabled={!canRequestPayout || loadingSummary}
            onClick={() => setShowPayoutForm((prev) => !prev)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#163A2B] text-sm font-semibold text-[#FBF8F2] shadow-sm transition hover:bg-[#24533F] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#163A2B]/30"
          >
            <ArrowDownToLine className="h-4 w-4" />
            Solicitar saque
          </button>

          {showPayoutForm && canRequestPayout && (
            <form onSubmit={handleRequestPayout} className="hayye-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                  Receber via Pix
                </h3>
                <span className="text-xs font-semibold text-[#24533F] tabular-nums">
                  {formatBRL(summary?.commission_available)}
                </span>
              </div>

              <div>
                <label
                  htmlFor="pix-type"
                  className="block text-[11px] font-medium text-[#163A2B] mb-1"
                >
                  Tipo de chave Pix
                </label>
                <select
                  id="pix-type"
                  value={pixType}
                  onChange={(e) => setPixType(e.target.value as PixKeyType)}
                  className="h-11 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm text-[#163A2B] focus:border-[#C9A35A] focus:outline-none"
                >
                  {PIX_KEY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="pix-key"
                  className="block text-[11px] font-medium text-[#163A2B] mb-1"
                >
                  Chave Pix
                </label>
                <input
                  id="pix-key"
                  type="text"
                  required
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  placeholder={selectedPixMeta.placeholder}
                  className="h-11 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3.5 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowPayoutForm(false)}
                  className="h-11 flex-1 rounded-xl border border-[#163A2B]/20 text-xs font-semibold text-[#163A2B]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submittingPayout}
                  className="hayye-btn-gold flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition active:scale-[0.98] disabled:opacity-60"
                >
                  {submittingPayout && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {submittingPayout ? 'Enviando...' : 'Confirmar saque'}
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Saques (commission_payouts) */}
        <section className="space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
            Saques
          </h2>

          {loadingPayouts ? (
            <ListSkeleton count={2} />
          ) : payoutsError ? (
            <ErrorState message={payoutsError} onRetry={loadPayouts} />
          ) : payouts.length === 0 ? (
            <EmptyState
              icon={<Wallet className="h-6 w-6 stroke-[1.5]" />}
              title="Nenhum saque solicitado"
              description="Quando você solicitar um saque via Pix, o andamento aparecerá aqui."
            />
          ) : (
            <div className="hayye-card divide-y divide-[#163A2B]/8 overflow-hidden">
              {payouts.map((payout, idx) => {
                const statusMeta = getPayoutStatusMeta(payout.status);
                const createdDate = payout.created_at || payout.requested_at;
                return (
                  <div
                    key={payout.id ?? `payout-${idx}`}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#163A2B] tabular-nums">
                          {formatBRL(Number(payout.amount ?? 0))}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${statusMeta.bgClass} ${statusMeta.textClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                          {statusMeta.label}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#24533F] truncate">
                        {getPixTypeLabel(payout.pix_key_type)}
                        {payout.pix_key ? ` · ${payout.pix_key}` : ''}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#24533F]/75 tabular-nums">
                        {createdDate ? `Solicitado em ${formatDateBR(createdDate)}` : ''}
                        {payout.paid_at ? ` · Pago em ${formatDateBR(payout.paid_at)}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Meus indicados diretos */}
        <section className="space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
            Meus indicados diretos
          </h2>

          {loadingReferrals ? (
            <ListSkeleton count={2} />
          ) : referralsError ? (
            <ErrorState message={referralsError} onRetry={loadReferrals} />
          ) : referrals.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6 stroke-[1.5]" />}
              title="Nenhum indicado ainda"
              description="Compartilhe seu link ou QR Code acima para começar."
            />
          ) : (
            <div className="hayye-card divide-y divide-[#163A2B]/8 overflow-hidden">
              {referrals.map((person, idx) => (
                <div
                  key={`${person.first_name ?? 'ref'}-${person.joined_at ?? idx}-${idx}`}
                  className="flex min-h-[56px] items-center justify-between gap-3 px-4 py-3"
                >
                  <p className="text-sm font-semibold text-[#163A2B] truncate">
                    {person.first_name || 'Indicado'}
                  </p>
                  <p className="text-xs text-[#24533F] tabular-nums shrink-0">
                    {formatDateBR(person.joined_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Extrato de comissões */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
              Extrato
            </h2>

            <select
              aria-label="Filtrar por mês"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="h-9 rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3] px-3 text-xs font-medium text-[#163A2B] focus:border-[#C9A35A] focus:outline-none"
            >
              <option value="todos">Todos os meses</option>
              {availableMonths.map((mk) => (
                <option key={mk} value={mk}>
                  {formatMonthLabel(mk)}
                </option>
              ))}
            </select>
          </div>

          {/* Interactive status filter tabs */}
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5">
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFilter(opt.value)}
                className={`min-h-[36px] shrink-0 rounded-xl px-3.5 text-xs font-medium whitespace-nowrap transition ${
                  statusFilter === opt.value
                    ? 'bg-[#163A2B] text-[#FBF8F2] shadow-xs'
                    : 'bg-[#F6EFE3] text-[#24533F] hover:bg-[#163A2B]/10'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {loadingCommissions ? (
            <ListSkeleton count={3} />
          ) : commissionsError ? (
            <ErrorState message={commissionsError} onRetry={loadCommissions} />
          ) : filteredCommissions.length === 0 ? (
            <EmptyState
              icon={<ReceiptText className="h-6 w-6 stroke-[1.5]" />}
              title="Nenhuma comissão encontrada"
              description={
                commissions.length === 0
                  ? 'As comissões geradas pelas compras pagas dos seus indicados diretos aparecerão aqui.'
                  : 'Nenhum lançamento corresponde aos filtros selecionados.'
              }
              action={
                (statusFilter !== 'todos' || monthFilter !== 'todos') && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('todos');
                      setMonthFilter('todos');
                    }}
                    className="rounded-xl bg-[#163A2B] px-4 py-2.5 text-xs font-semibold text-[#FBF8F2]"
                  >
                    Limpar filtros
                  </button>
                )
              }
            />
          ) : (
            <div className="hayye-card divide-y divide-[#163A2B]/8 overflow-hidden">
              {filteredCommissions.map((entry, idx) => {
                const meta =
                  COMMISSION_STATUS_META[entry.status] ?? COMMISSION_STATUS_META.pendente;
                return (
                  <div
                    key={entry.id ?? `${entry.created_at}-${idx}`}
                    className="flex items-start justify-between gap-3 p-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${meta.bgClass} ${meta.textClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                          {meta.label}
                        </span>
                        <span className="text-[11px] text-[#24533F]/80 tabular-nums">
                          {formatDateBR(entry.created_at)}
                        </span>
                      </div>
                      <p className="text-xs text-[#24533F] tabular-nums">
                        {formatPercentBR(entry.percent)}% sobre {formatBRL(entry.base_amount)}
                      </p>
                      {entry.available_at && (
                        <p className="text-[11px] text-[#24533F]/75 tabular-nums">
                          Disponível em {formatDateBR(entry.available_at)}
                        </p>
                      )}
                    </div>

                    <p
                      className={`text-sm font-bold tabular-nums shrink-0 ${
                        entry.status === 'estornada'
                          ? 'text-rose-800 line-through'
                          : 'text-[#163A2B]'
                      }`}
                    >
                      {formatBRL(entry.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Bloco fixo "Como funciona" */}
        <section className="flex items-start gap-3 rounded-[20px] border border-[#C9A35A]/40 bg-[#F6EFE3] p-4">
          <Info className="h-4 w-4 shrink-0 text-[#B98E45] mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-serif-display text-lg font-semibold leading-tight text-[#163A2B]">
              Como funciona
            </h2>
            <p className="text-xs leading-relaxed text-[#24533F]">
              Você ganha comissão sobre as compras pagas das pessoas que você indicou diretamente, para sempre. Não existe ganho sobre indicados de indicados.
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
