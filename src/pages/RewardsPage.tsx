import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Award,
  CalendarCheck,
  Check,
  FileBadge,
  Gem,
  Gift,
  History,
  Loader2,
  Lock,
  MapPin,
  Medal,
  Package,
  Plane,
  Repeat,
  ShoppingBag,
  Target,
  Ticket,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { getProductImageUrl, supabase } from '@/src/lib/supabase';
import { formatBRL, formatDateBR } from '@/src/lib/format';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/hooks/useToast';
import type {
  Achievement,
  Address,
  CampaignHistoryEntry,
  PublicCampaign,
  RewardDeliveryMode,
  RewardItem,
  RewardRedemption,
  RewardsPillar,
  RewardsPillarKey,
  RewardsProgress,
  RewardsTier,
  UserAchievement,
} from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { BotanicalCorner } from '@/src/components/BotanicalDecor';
import { EmptyState, ErrorState, ListSkeleton } from '@/src/components/StateBlocks';

const TIER_ORDER: RewardsTier[] = ['bronze', 'prata', 'ouro', 'diamante'];

const TIER_RANK: Record<RewardsTier, number> = {
  bronze: 1,
  prata: 2,
  ouro: 3,
  diamante: 4,
};

const TIER_META: Record<
  RewardsTier,
  {
    label: string;
    medalBgClass: string;
    medalTextClass: string;
    chipClass: string;
  }
> = {
  bronze: {
    label: 'Bronze',
    medalBgClass: 'bg-gradient-to-br from-[#D7A270] to-[#996236]',
    medalTextClass: 'text-[#FBF8F2]',
    chipClass: 'bg-[#B07B4A]/15 text-[#7A4B22]',
  },
  prata: {
    label: 'Prata',
    medalBgClass: 'bg-gradient-to-br from-slate-200 to-slate-500',
    medalTextClass: 'text-slate-900',
    chipClass: 'bg-slate-200/80 text-slate-800',
  },
  ouro: {
    label: 'Ouro',
    medalBgClass: 'bg-gradient-to-br from-[#E4C982] to-[#B5883B]',
    medalTextClass: 'text-[#163A2B]',
    chipClass: 'bg-[#D9B872]/25 text-[#7D5B1C]',
  },
  diamante: {
    label: 'Diamante',
    medalBgClass: 'bg-gradient-to-br from-sky-300 to-blue-600',
    medalTextClass: 'text-white',
    chipClass: 'bg-sky-100 text-sky-900',
  },
};

function normalizeText(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function normalizeTier(raw?: string | null): RewardsTier | null {
  const clean = normalizeText(raw);
  if (!clean) return null;
  if (clean.includes('diamant') || clean.includes('diamond')) return 'diamante';
  if (clean.includes('ouro') || clean.includes('gold')) return 'ouro';
  if (clean.includes('prat') || clean.includes('silver')) return 'prata';
  if (clean.includes('bronz')) return 'bronze';
  return null;
}

function formatTierLabel(raw?: string | null): string {
  const norm = normalizeTier(raw);
  if (norm) return TIER_META[norm].label;
  if (!raw) return 'Inicial';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function isGoldHighlightKind(kind?: string | null): boolean {
  const clean = normalizeText(kind);
  return clean.includes('viag') || clean.includes('trip') || clean.includes('trof') || clean.includes('troph');
}

function getRewardKindMeta(kind?: string | null): {
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  highlighted: boolean;
} {
  const clean = normalizeText(kind);
  if (clean.includes('viag') || clean.includes('trip')) {
    return { label: 'Viagem', Icon: Plane, highlighted: true };
  }
  if (clean.includes('trof') || clean.includes('troph')) {
    return { label: 'Troféu', Icon: Trophy, highlighted: true };
  }
  if (clean.includes('plac') || clean.includes('plaque')) {
    return { label: 'Placa', Icon: Award, highlighted: false };
  }
  if (clean.includes('certif')) {
    return { label: 'Certificado', Icon: FileBadge, highlighted: false };
  }
  if (clean.includes('event') || clean.includes('encontro') || clean.includes('jantar')) {
    return { label: 'Evento', Icon: CalendarCheck, highlighted: false };
  }
  if (clean.includes('voucher') || clean.includes('vale') || clean.includes('cupom')) {
    return { label: 'Vale', Icon: Ticket, highlighted: false };
  }
  if (clean.includes('kit') || clean.includes('produt') || clean.includes('box')) {
    return { label: 'Kit', Icon: Package, highlighted: false };
  }
  return {
    label: kind ? kind.charAt(0).toUpperCase() + kind.slice(1) : 'Prêmio',
    Icon: Gift,
    highlighted: false,
  };
}

function TierEmblem({
  tier,
  size = 'md',
}: {
  tier: string | null | undefined;
  size?: 'sm' | 'md' | 'lg';
}) {
  const norm = normalizeTier(tier);
  const meta = norm ? TIER_META[norm] : null;
  const boxClass =
    size === 'lg'
      ? 'h-14 w-14 rounded-2xl'
      : size === 'sm'
        ? 'h-8 w-8 rounded-xl'
        : 'h-11 w-11 rounded-2xl';
  const iconClass =
    size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  if (norm === 'diamante') {
    return (
      <div
        className={`flex shrink-0 items-center justify-center shadow-sm ${boxClass} bg-gradient-to-br from-sky-300 via-sky-500 to-blue-600 text-white`}
      >
        <Gem className={`${iconClass} stroke-[1.7]`} />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center shadow-sm ${boxClass} ${
        meta ? `${meta.medalBgClass} ${meta.medalTextClass}` : 'bg-[#163A2B]/15 text-[#163A2B]'
      }`}
    >
      <Medal className={`${iconClass} stroke-[1.7]`} />
    </div>
  );
}

const PILLAR_DEFAULT_LABELS: Record<RewardsPillarKey, string> = {
  compras: 'Cota de compras',
  indicacoes: 'Novos indicados compradores',
  recompras: 'Clientes que recompraram',
};

function PillarIcon({ pillarKey }: { pillarKey: RewardsPillarKey }) {
  if (pillarKey === 'compras') return <ShoppingBag className="h-4 w-4 text-[#B98E45]" />;
  if (pillarKey === 'indicacoes') return <Users className="h-4 w-4 text-[#B98E45]" />;
  return <Repeat className="h-4 w-4 text-[#B98E45]" />;
}

function formatPillarValue(key: RewardsPillarKey, value: number): string {
  if (key === 'compras') return formatBRL(value);
  return new Intl.NumberFormat('pt-BR').format(value);
}

function clampPercent(value: number | null | undefined): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function getAchievementCriteriaText(ach: Achievement): string | null {
  if (ach.criteria_text) return ach.criteria_text;
  if (ach.criteria_label) return ach.criteria_label;
  if (ach.criterion) return ach.criterion;
  if (ach.requirement) return ach.requirement;
  if (typeof ach.criteria === 'string' && ach.criteria.trim()) return ach.criteria.trim();
  if (ach.description) return ach.description;

  const targetVal =
    typeof ach.target === 'number'
      ? ach.target
      : typeof ach.threshold === 'number'
        ? ach.threshold
        : typeof ach.criteria === 'object' && ach.criteria
          ? Number(
              (ach.criteria as Record<string, unknown>).target ??
                (ach.criteria as Record<string, unknown>).threshold ??
                (ach.criteria as Record<string, unknown>).value ??
                0
            )
          : 0;

  const metricRaw = normalizeText(
    ach.metric ||
      (typeof ach.criteria === 'object' && ach.criteria
        ? String(
            (ach.criteria as Record<string, unknown>).metric ??
              (ach.criteria as Record<string, unknown>).type ??
              ''
          )
        : '')
  );

  if (targetVal > 0 && metricRaw) {
    if (metricRaw.includes('compr') || metricRaw.includes('purchas')) {
      return `${formatBRL(targetVal)} em compras`;
    }
    if (metricRaw.includes('recomp') || metricRaw.includes('repurch')) {
      return `${targetVal} ${targetVal === 1 ? 'cliente que recomprou' : 'clientes que recompraram'}`;
    }
    if (metricRaw.includes('indic') || metricRaw.includes('refer') || metricRaw.includes('buyer')) {
      return `${targetVal} ${targetVal === 1 ? 'indicado que comprou' : 'indicados que compraram'}`;
    }
    if (metricRaw.includes('pedid') || metricRaw.includes('order')) {
      return `${targetVal} ${targetVal === 1 ? 'pedido pago' : 'pedidos pagos'}`;
    }
  }

  return null;
}

function getRedemptionStatusMeta(status?: string | null) {
  const normalized = normalizeText(status ?? 'solicitado');
  if (normalized.includes('entreg') || normalized.includes('conclu') || normalized.includes('delivered')) {
    return {
      label: 'Entregue',
      bgClass: 'bg-[#163A2B]/10',
      textClass: 'text-[#163A2B]',
      dotClass: 'bg-[#163A2B]',
    };
  }
  if (normalized.includes('enviad') || normalized.includes('shipped')) {
    return {
      label: 'Enviado',
      bgClass: 'bg-indigo-100/80',
      textClass: 'text-indigo-900',
      dotClass: 'bg-indigo-600',
    };
  }
  if (normalized.includes('aprov') || normalized.includes('approved')) {
    return {
      label: 'Aprovado',
      bgClass: 'bg-emerald-100/80',
      textClass: 'text-emerald-900',
      dotClass: 'bg-emerald-600',
    };
  }
  if (normalized.includes('recus') || normalized.includes('cancel') || normalized.includes('rejected')) {
    return {
      label: status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Cancelado',
      bgClass: 'bg-rose-100/80',
      textClass: 'text-rose-900',
      dotClass: 'bg-rose-600',
    };
  }
  return {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Solicitado',
    bgClass: 'bg-amber-100/80',
    textClass: 'text-amber-900',
    dotClass: 'bg-amber-600',
  };
}

function RewardCardMedia({ reward }: { reward: RewardItem }) {
  const [failed, setFailed] = useState(false);
  const rawImg = reward.image_url || reward.image || reward.images?.[0] || null;
  const imgUrl = !failed ? getProductImageUrl(rawImg) : null;
  const title = reward.name || reward.title || 'Prêmio HAYYE';
  const kindMeta = getRewardKindMeta(reward.kind);
  const KindIcon = kindMeta.Icon;

  if (imgUrl) {
    return (
      <div className="relative h-full w-full">
        <img
          src={imgUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
        <span
          aria-label={kindMeta.label}
          className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg shadow-sm backdrop-blur-xs ${
            kindMeta.highlighted
              ? 'bg-gradient-to-br from-[#D9B872] to-[#B98E45] text-[#163A2B]'
              : 'bg-[#163A2B]/80 text-[#FBF8F2]'
          }`}
        >
          <KindIcon className="h-3.5 w-3.5 stroke-[1.8]" />
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-1 ${
        kindMeta.highlighted
          ? 'bg-gradient-to-br from-[#EBD599]/60 via-[#FBF8F2] to-[#D9B872]/35 text-[#9A7129]'
          : 'bg-gradient-to-br from-[#FBF8F2] to-[#E8DEC8] text-[#B98E45]'
      }`}
    >
      <KindIcon className="h-8 w-8 stroke-[1.5]" />
      <span className="text-[10px] font-semibold uppercase tracking-wider opacity-85">
        {kindMeta.label}
      </span>
    </div>
  );
}

export function RewardsPage() {
  const { profile, user, loading: authLoading } = useAuth();
  const toast = useToast();

  const isApprovedProfessional =
    profile?.role === 'profissional' && profile?.professional_status === 'aprovado';

  const [campaign, setCampaign] = useState<PublicCampaign | null>(null);
  const [bannerFailed, setBannerFailed] = useState(false);

  const [progress, setProgress] = useState<RewardsProgress | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [progressError, setProgressError] = useState<string | null>(null);

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);
  const [loadingAchievements, setLoadingAchievements] = useState(true);
  const [achievementsError, setAchievementsError] = useState<string | null>(null);

  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [loadingRewards, setLoadingRewards] = useState(true);
  const [rewardsError, setRewardsError] = useState<string | null>(null);
  const [rewardTab, setRewardTab] = useState<RewardDeliveryMode>('resgate');

  // Redeem modal with shipping address
  const [redeemTarget, setRedeemTarget] = useState<RewardItem | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [useCustomAddress, setUseCustomAddress] = useState(false);
  const [shipRecipient, setShipRecipient] = useState('');
  const [shipCep, setShipCep] = useState('');
  const [shipStreet, setShipStreet] = useState('');
  const [shipNumber, setShipNumber] = useState('');
  const [shipComplement, setShipComplement] = useState('');
  const [shipDistrict, setShipDistrict] = useState('');
  const [shipCity, setShipCity] = useState('');
  const [shipState, setShipState] = useState('');
  const [loadingCep, setLoadingCep] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [loadingRedemptions, setLoadingRedemptions] = useState(true);
  const [redemptionsError, setRedemptionsError] = useState<string | null>(null);

  const [campaignHistory, setCampaignHistory] = useState<CampaignHistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const loadCampaign = useCallback(async () => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase.rpc('public_campaign');
      if (error || !data) return;
      const row = Array.isArray(data) ? data[0] : data;
      if (row && typeof row === 'object') {
        setCampaign(row as PublicCampaign);
        setBannerFailed(false);
      }
    } catch {
      // Fallback to progress campaign metadata silently
    }
  }, []);

  const loadProgress = useCallback(async () => {
    if (!supabase) return;
    setLoadingProgress(true);
    setProgressError(null);
    try {
      const { data, error } = await supabase.rpc('my_rewards_progress');
      if (error) {
        setProgressError(error.message || 'Erro ao carregar progresso.');
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      const pillars: RewardsPillar[] = Array.isArray(row?.pillars)
        ? row.pillars.map((p: Partial<RewardsPillar>) => ({
            key: (p.key as RewardsPillarKey) || 'compras',
            label:
              p.label ||
              PILLAR_DEFAULT_LABELS[(p.key as RewardsPillarKey) || 'compras'] ||
              'Pilar',
            value: Number(p.value ?? 0),
            target: Number(p.target ?? 0),
            percent: Number(p.percent ?? 0),
          }))
        : [];
      setProgress({
        campaign_name: row?.campaign_name ?? null,
        period_start: row?.period_start ?? null,
        period_end: row?.period_end ?? null,
        current_tier: row?.current_tier ?? null,
        next_tier: row?.next_tier ?? null,
        overall_percent: Number(row?.overall_percent ?? 0),
        pillars,
      });
    } catch {
      setProgressError('Não foi possível carregar seu progresso.');
    } finally {
      setLoadingProgress(false);
    }
  }, []);

  const loadAchievements = useCallback(async () => {
    if (!supabase) return;
    setLoadingAchievements(true);
    setAchievementsError(null);
    try {
      const [achRes, userAchRes] = await Promise.all([
        supabase.from('achievements').select('*'),
        supabase.from('user_achievements').select('*'),
      ]);

      if (achRes.error) {
        setAchievementsError(achRes.error.message || 'Erro ao carregar conquistas.');
        return;
      }
      if (userAchRes.error) {
        setAchievementsError(userAchRes.error.message || 'Erro ao carregar suas conquistas.');
        return;
      }

      const sortedAch = ((achRes.data as Achievement[]) ?? []).slice().sort((a, b) => {
        return Number(a.sort_order ?? 999) - Number(b.sort_order ?? 999);
      });
      setAchievements(sortedAch);
      setUserAchievements((userAchRes.data as UserAchievement[]) ?? []);
    } catch {
      setAchievementsError('Não foi possível carregar conquistas.');
    } finally {
      setLoadingAchievements(false);
    }
  }, []);

  const loadRewards = useCallback(async () => {
    if (!supabase) return;
    setLoadingRewards(true);
    setRewardsError(null);
    try {
      const { data, error } = await supabase.from('rewards').select('*');
      if (error) {
        setRewardsError(error.message || 'Erro ao carregar prêmios.');
        return;
      }
      const list = ((data as RewardItem[]) ?? []).filter(
        (r) => r.is_active !== false && r.active !== false
      );
      setRewards(list);
    } catch {
      setRewardsError('Não foi possível carregar o catálogo de prêmios.');
    } finally {
      setLoadingRewards(false);
    }
  }, []);

  const loadRedemptions = useCallback(async () => {
    if (!supabase) return;
    setLoadingRedemptions(true);
    setRedemptionsError(null);
    try {
      const { data, error } = await supabase.from('reward_redemptions').select('*');
      if (error) {
        setRedemptionsError(error.message || 'Erro ao carregar histórico de resgates.');
        return;
      }
      const rows = ((data as RewardRedemption[]) ?? []).slice().sort((a, b) => {
        const da = new Date(a.created_at || a.requested_at || 0).getTime();
        const db = new Date(b.created_at || b.requested_at || 0).getTime();
        return db - da;
      });
      setRedemptions(rows);
    } catch {
      setRedemptionsError('Não foi possível carregar seu histórico de resgates.');
    } finally {
      setLoadingRedemptions(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    if (!supabase) return;
    setLoadingHistory(true);
    setHistoryError(null);
    try {
      const { data, error } = await supabase.rpc('my_campaign_history');
      if (error) {
        setHistoryError(error.message || 'Erro ao carregar histórico de campanhas.');
        return;
      }
      const rows = Array.isArray(data) ? (data as CampaignHistoryEntry[]) : [];
      setCampaignHistory(rows);
    } catch {
      setHistoryError('Não foi possível carregar suas campanhas.');
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  const loadAddresses = useCallback(async () => {
    if (!supabase || !user?.id) return;
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false });
    const list = (data as Address[]) ?? [];
    setSavedAddresses(list);
    if (list.length > 0) {
      const def = list.find((a) => a.is_default) ?? list[0];
      setSelectedAddressId(def.id);
      setUseCustomAddress(false);
    } else {
      setUseCustomAddress(true);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id || !isApprovedProfessional) return;
    loadCampaign();
    loadProgress();
    loadAchievements();
    loadRewards();
    loadRedemptions();
    loadHistory();
    loadAddresses();
  }, [
    user?.id,
    isApprovedProfessional,
    loadCampaign,
    loadProgress,
    loadAchievements,
    loadRewards,
    loadRedemptions,
    loadHistory,
    loadAddresses,
  ]);

  const unlockedMap = useMemo(() => {
    const map = new Map<string, UserAchievement>();
    userAchievements.forEach((ua) => {
      if (ua.achievement_id) map.set(ua.achievement_id, ua);
    });
    return map;
  }, [userAchievements]);

  const rewardNameMap = useMemo(() => {
    const map = new Map<string, string>();
    rewards.forEach((r) => {
      map.set(r.id, r.name || r.title || 'Prêmio');
    });
    return map;
  }, [rewards]);

  const redeemRewards = useMemo(
    () =>
      rewards.filter(
        (r) => normalizeText(r.delivery_mode) !== 'campanha'
      ),
    [rewards]
  );

  const campaignRewards = useMemo(
    () =>
      rewards.filter(
        (r) => normalizeText(r.delivery_mode) === 'campanha'
      ),
    [rewards]
  );

  if (!authLoading && profile && !isApprovedProfessional) {
    return <Navigate to="/mais" replace />;
  }

  if (authLoading || !profile) {
    return (
      <AppShell title="Rewards" showBack>
        <ListSkeleton count={4} />
      </AppShell>
    );
  }

  const campaignName =
    campaign?.name || campaign?.title || progress?.campaign_name || 'HAYYE Rewards';
  const campaignStart =
    campaign?.period_start || campaign?.starts_at || campaign?.start_date || progress?.period_start;
  const campaignEnd =
    campaign?.period_end || campaign?.ends_at || campaign?.end_date || progress?.period_end;
  const campaignBannerRaw =
    campaign?.banner_url || campaign?.banner || campaign?.image_url || null;
  const campaignBannerUrl = !bannerFailed ? getProductImageUrl(campaignBannerRaw) : null;

  const currentTierNorm = normalizeTier(progress?.current_tier);
  const currentTierRank = currentTierNorm ? TIER_RANK[currentTierNorm] : 0;
  const overallPercent = clampPercent(progress?.overall_percent);
  const hasNextTier = Boolean(progress?.next_tier);

  const missingPillars = (progress?.pillars ?? []).map((p) => ({
    ...p,
    remaining: Math.max(0, p.target - p.value),
  }));

  const openRedeemModal = (reward: RewardItem) => {
    setRedeemTarget(reward);
    setShipRecipient(profile?.full_name || '');
    if (savedAddresses.length > 0) {
      const def = savedAddresses.find((a) => a.is_default) ?? savedAddresses[0];
      setSelectedAddressId(def.id);
      setUseCustomAddress(false);
    } else {
      setUseCustomAddress(true);
    }
  };

  const handleCepLookup = async (rawCep: string) => {
    const digits = rawCep.replace(/\D/g, '').slice(0, 8);
    setShipCep(digits);
    if (digits.length !== 8) return;
    setLoadingCep(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (data && !data.erro) {
        setShipStreet(data.logradouro ?? '');
        setShipDistrict(data.bairro ?? '');
        setShipCity(data.localidade ?? '');
        setShipState(data.uf ?? '');
      } else {
        toast.error('CEP não encontrado.');
      }
    } catch {
      toast.error('Erro ao buscar CEP.');
    } finally {
      setLoadingCep(false);
    }
  };

  const handleConfirmRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !redeemTarget) return;

    let shippingAddress: Record<string, string | null>;
    if (!useCustomAddress && selectedAddressId) {
      const addr = savedAddresses.find((a) => a.id === selectedAddressId);
      if (!addr) {
        toast.error('Selecione um endereço de entrega.');
        return;
      }
      shippingAddress = {
        recipient: shipRecipient.trim() || profile?.full_name || null,
        label: addr.label,
        cep: addr.cep,
        street: addr.street,
        number: addr.number,
        complement: addr.complement,
        district: addr.district,
        city: addr.city,
        state: addr.state,
      };
    } else {
      const cleanCep = shipCep.replace(/\D/g, '');
      if (
        cleanCep.length !== 8 ||
        !shipStreet.trim() ||
        !shipNumber.trim() ||
        !shipDistrict.trim() ||
        !shipCity.trim() ||
        shipState.trim().length !== 2
      ) {
        toast.error('Preencha todos os campos obrigatórios do endereço.');
        return;
      }
      shippingAddress = {
        recipient: shipRecipient.trim() || profile?.full_name || null,
        cep: cleanCep,
        street: shipStreet.trim(),
        number: shipNumber.trim(),
        complement: shipComplement.trim() || null,
        district: shipDistrict.trim(),
        city: shipCity.trim(),
        state: shipState.trim().toUpperCase(),
      };
    }

    const rewardTitle = redeemTarget.name || redeemTarget.title || 'Prêmio';
    setRedeeming(true);
    try {
      const { error } = await supabase.rpc('redeem_reward', {
        p_reward_id: redeemTarget.id,
        p_shipping_address: shippingAddress,
      });

      if (error) {
        toast.error(error.message || 'Não foi possível resgatar este prêmio.');
        return;
      }

      toast.success(`Resgate de "${rewardTitle}" solicitado!`);
      setRedeemTarget(null);
      setShipCep('');
      setShipStreet('');
      setShipNumber('');
      setShipComplement('');
      setShipDistrict('');
      setShipCity('');
      setShipState('');
      await Promise.all([loadRewards(), loadRedemptions()]);
    } catch {
      toast.error('Erro ao solicitar resgate. Tente novamente.');
    } finally {
      setRedeeming(false);
    }
  };

  const activeRewardsList = rewardTab === 'resgate' ? redeemRewards : campaignRewards;

  return (
    <AppShell title="Rewards" showBack>
      <div className="space-y-5">
        {/* Topo: Campanha atual (banner, nome, período) + Troféu, Nível atual e Barra dourada */}
        {loadingProgress ? (
          <div className="rounded-[20px] bg-[#163A2B] p-6 animate-pulse space-y-4">
            <div className="h-5 w-40 rounded bg-[#FBF8F2]/15" />
            <div className="h-9 w-56 rounded bg-[#FBF8F2]/20" />
            <div className="h-3 w-full rounded-full bg-[#FBF8F2]/15" />
          </div>
        ) : progressError ? (
          <ErrorState message={progressError} onRetry={loadProgress} />
        ) : (
          <section className="relative overflow-hidden rounded-[20px] bg-[#163A2B] text-[#FBF8F2] shadow-lg">
            {campaignBannerUrl && (
              <>
                <img
                  src={campaignBannerUrl}
                  alt={campaignName}
                  referrerPolicy="no-referrer"
                  onError={() => setBannerFailed(true)}
                  className="absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#163A2B] via-[#163A2B]/80 to-[#163A2B]/45"
                />
              </>
            )}
            <BotanicalCorner className="absolute -right-3 -top-3 h-32 w-32 text-[#FBF8F2]" />

            <div className="relative z-10 p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B872]">
                    <Trophy className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{campaignName}</span>
                  </div>

                  {(campaignStart || campaignEnd) && (
                    <p className="mt-0.5 text-[11px] text-[#FBF8F2]/80 tabular-nums">
                      {campaignStart ? formatDateBR(campaignStart) : ''}
                      {campaignStart && campaignEnd ? ' — ' : ''}
                      {campaignEnd ? formatDateBR(campaignEnd) : ''}
                    </p>
                  )}

                  <h1 className="mt-2 font-serif-display text-3xl font-semibold leading-tight text-[#FBF8F2]">
                    Seu nível atual: {formatTierLabel(progress?.current_tier)}
                  </h1>

                  {(campaign?.description || campaign?.subtitle) && (
                    <p className="mt-1 text-xs leading-snug text-[#FBF8F2]/85 line-clamp-2">
                      {campaign.description || campaign.subtitle}
                    </p>
                  )}
                </div>

                <TierEmblem tier={progress?.current_tier} size="lg" />
              </div>

              {/* Barra dourada overall_percent */}
              <div className="space-y-2 pt-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-[#FBF8F2]/85">Progresso da campanha</span>
                  <span className="font-semibold text-[#D9B872] tabular-nums">
                    {overallPercent}% da meta geral
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#FBF8F2]/15">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${overallPercent}%`,
                      background: 'linear-gradient(90deg, #D9B872 0%, #C9A35A 55%, #B98E45 100%)',
                    }}
                  />
                </div>
              </div>

              {/* Trilha de níveis: Bronze, Prata, Ouro, Diamante */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {TIER_ORDER.map((tier) => {
                  const isCurrent = currentTierNorm === tier;
                  const isReached = currentTierRank >= TIER_RANK[tier];
                  return (
                    <div
                      key={tier}
                      className={`flex flex-col items-center gap-1 rounded-xl py-2 px-1 transition ${
                        isCurrent
                          ? 'bg-[#FBF8F2]/18 ring-1 ring-[#D9B872]/75'
                          : isReached
                            ? 'bg-[#FBF8F2]/10'
                            : 'bg-[#FBF8F2]/[0.04] opacity-55'
                      }`}
                    >
                      <TierEmblem tier={tier} size="sm" />
                      <span className="text-[10px] font-semibold tracking-wide text-[#FBF8F2]">
                        {TIER_META[tier].label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Três barras de pilar */}
        {!loadingProgress && !progressError && (progress?.pillars?.length ?? 0) > 0 && (
          <section className="space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
              Metas do período
            </h2>

            <div className="hayye-card divide-y divide-[#163A2B]/8 overflow-hidden">
              {progress!.pillars.map((pillar) => {
                const pct = clampPercent(pillar.percent);
                return (
                  <div key={pillar.key} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FBF8F2]">
                          <PillarIcon pillarKey={pillar.key} />
                        </div>
                        <p className="text-sm font-semibold text-[#163A2B] leading-tight">
                          {pillar.label || PILLAR_DEFAULT_LABELS[pillar.key]}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#163A2B] tabular-nums shrink-0">
                        {pct}%
                      </span>
                    </div>

                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#163A2B]/10">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: 'linear-gradient(90deg, #D9B872 0%, #B98E45 100%)',
                        }}
                      />
                    </div>

                    <p className="text-xs text-[#24533F] tabular-nums">
                      <strong className="text-[#163A2B]">
                        {formatPillarValue(pillar.key, pillar.value)}
                      </strong>{' '}
                      de {formatPillarValue(pillar.key, pillar.target)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Próxima conquista */}
        {!loadingProgress && !progressError && (
          <section className="hayye-card p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#B98E45]">
                  <Target className="h-3.5 w-3.5" />
                  Próxima conquista
                </div>
                <h2 className="mt-0.5 font-serif-display text-2xl font-semibold text-[#163A2B]">
                  {hasNextTier
                    ? `Nível ${formatTierLabel(progress?.next_tier)}`
                    : 'Nível máximo alcançado'}
                </h2>
              </div>
              <TierEmblem
                tier={hasNextTier ? progress?.next_tier : progress?.current_tier}
                size="md"
              />
            </div>

            {hasNextTier ? (
              <div className="space-y-2 border-t border-[#163A2B]/10 pt-3">
                {missingPillars.map((pillar) => (
                  <div
                    key={`next-${pillar.key}`}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="text-[#24533F] truncate">
                      {pillar.label || PILLAR_DEFAULT_LABELS[pillar.key]}
                    </span>
                    {pillar.remaining > 0 ? (
                      <span className="font-semibold text-[#163A2B] tabular-nums whitespace-nowrap shrink-0">
                        Faltam {formatPillarValue(pillar.key, pillar.remaining)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 whitespace-nowrap shrink-0">
                        <Check className="h-3.5 w-3.5" />
                        Concluído
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-[#24533F]">
                Você atingiu o nível máximo da campanha atual. Continue acompanhando suas conquistas e aproveite o catálogo de prêmios.
              </p>
            )}
          </section>
        )}

        {/* Suas conquistas */}
        <section className="space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
            Suas conquistas
          </h2>

          {loadingAchievements ? (
            <ListSkeleton count={2} />
          ) : achievementsError ? (
            <ErrorState message={achievementsError} onRetry={loadAchievements} />
          ) : achievements.length === 0 ? (
            <EmptyState
              icon={<Award className="h-6 w-6 stroke-[1.5]" />}
              title="Nenhuma conquista disponível"
              description="Novas medalhas e marcos aparecerão aqui em breve."
            />
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {achievements.map((ach) => {
                const unlocked = unlockedMap.get(ach.id);
                const isEarned = Boolean(unlocked);
                const earnedDate =
                  unlocked?.earned_at || unlocked?.unlocked_at || unlocked?.created_at;
                const achTitle = ach.title || ach.name || 'Conquista';
                const achTier = normalizeTier(ach.tier);
                const criteriaText = getAchievementCriteriaText(ach);

                return (
                  <div
                    key={ach.id}
                    className={`hayye-card flex flex-col items-center p-4 text-center transition ${
                      isEarned ? 'ring-1 ring-[#C9A35A]/50' : 'opacity-70 grayscale'
                    }`}
                  >
                    <div
                      className={`mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs ${
                        isEarned
                          ? achTier === 'diamante'
                            ? 'bg-gradient-to-br from-sky-300 to-blue-600 text-white'
                            : 'bg-gradient-to-br from-[#E4C982] to-[#B5883B] text-[#163A2B]'
                          : 'bg-stone-200 text-stone-500'
                      }`}
                    >
                      {achTier === 'diamante' ? (
                        <Gem className="h-6 w-6 stroke-[1.7]" />
                      ) : (
                        <Medal className="h-6 w-6 stroke-[1.7]" />
                      )}
                    </div>

                    <h3 className="font-serif-display text-lg font-semibold leading-tight text-[#163A2B]">
                      {achTitle}
                    </h3>

                    {criteriaText && (
                      <p className="mt-1 text-[11px] leading-snug text-[#24533F] line-clamp-3">
                        {criteriaText}
                      </p>
                    )}

                    <p className="mt-auto pt-2 text-[10px] font-semibold uppercase tracking-wider text-[#24533F]/80 tabular-nums">
                      {isEarned
                        ? earnedDate
                          ? `Conquistada · ${formatDateBR(earnedDate)}`
                          : 'Conquistada'
                        : 'Não conquistada'}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Prêmios com duas abas: Resgatar agora | Prêmios da campanha */}
        <section className="space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
            Prêmios
          </h2>

          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#F6EFE3] p-1">
            <button
              type="button"
              onClick={() => setRewardTab('resgate')}
              className={`min-h-[40px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition ${
                rewardTab === 'resgate'
                  ? 'bg-[#163A2B] text-[#FBF8F2] shadow-xs'
                  : 'text-[#24533F] hover:text-[#163A2B]'
              }`}
            >
              Resgatar agora
            </button>
            <button
              type="button"
              onClick={() => setRewardTab('campanha')}
              className={`min-h-[40px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition ${
                rewardTab === 'campanha'
                  ? 'bg-[#163A2B] text-[#FBF8F2] shadow-xs'
                  : 'text-[#24533F] hover:text-[#163A2B]'
              }`}
            >
              Prêmios da campanha
            </button>
          </div>

          {loadingRewards ? (
            <ListSkeleton count={3} />
          ) : rewardsError ? (
            <ErrorState message={rewardsError} onRetry={loadRewards} />
          ) : activeRewardsList.length === 0 ? (
            <EmptyState
              icon={<Gift className="h-6 w-6 stroke-[1.5]" />}
              title={
                rewardTab === 'resgate'
                  ? 'Nenhum prêmio para resgate'
                  : 'Nenhum prêmio de campanha'
              }
              description={
                rewardTab === 'resgate'
                  ? 'Novos itens disponíveis para resgate imediato aparecerão aqui.'
                  : 'Os prêmios entregues ao final da campanha aparecerão aqui.'
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-3.5">
              {activeRewardsList.map((reward) => {
                const title = reward.name || reward.title || 'Prêmio HAYYE';
                const stock = typeof reward.stock === 'number' ? reward.stock : null;
                const outOfStock = stock !== null && stock <= 0;
                const minTierNorm = normalizeTier(reward.min_tier);
                const minTierRank = minTierNorm ? TIER_RANK[minTierNorm] : 0;
                const lockedByTier = minTierRank > 0 && currentTierRank < minTierRank;
                const kindMeta = getRewardKindMeta(reward.kind);
                const KindIcon = kindMeta.Icon;
                const goldHighlight = isGoldHighlightKind(reward.kind);
                const minTierLabel = formatTierLabel(reward.min_tier);

                return (
                  <article
                    key={reward.id}
                    className={`hayye-card flex flex-col justify-between overflow-hidden p-3 ${
                      goldHighlight
                        ? 'ring-1 ring-[#C9A35A]/80 bg-gradient-to-b from-[#FBF4E3] to-[#F6EFE3]'
                        : ''
                    }`}
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-[#FBF8F2]">
                        <RewardCardMedia reward={reward} />
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-1.5 text-[11px] font-semibold">
                        {minTierNorm ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 ${TIER_META[minTierNorm].chipClass}`}
                          >
                            {minTierNorm === 'diamante' ? (
                              <Gem className="h-3 w-3" />
                            ) : (
                              <Medal className="h-3 w-3" />
                            )}
                            {TIER_META[minTierNorm].label}+
                          </span>
                        ) : (
                          <span className="text-[#24533F]">Todos</span>
                        )}

                        <span
                          className={`inline-flex items-center gap-1 text-[10px] ${
                            goldHighlight ? 'text-[#9A7129]' : 'text-[#24533F]/75'
                          }`}
                        >
                          <KindIcon className="h-3 w-3 shrink-0" />
                          <span className="truncate">{kindMeta.label}</span>
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-serif-display text-lg font-semibold leading-snug text-[#163A2B] line-clamp-2">
                        {title}
                      </h3>

                      {rewardTab === 'resgate' && (
                        <p className="mt-0.5 text-[11px] text-[#24533F] tabular-nums">
                          {stock === null
                            ? 'Disponível'
                            : stock > 0
                              ? `${stock} em estoque`
                              : 'Esgotado'}
                        </p>
                      )}
                    </div>

                    {rewardTab === 'resgate' ? (
                      <button
                        type="button"
                        disabled={outOfStock || lockedByTier}
                        onClick={() => openRedeemModal(reward)}
                        className={`mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition active:scale-[0.98] ${
                          outOfStock || lockedByTier
                            ? 'cursor-not-allowed bg-[#163A2B]/12 text-[#24533F]/75'
                            : 'hayye-btn-gold'
                        }`}
                      >
                        {outOfStock ? (
                          'Esgotado'
                        ) : lockedByTier ? (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Nível {TIER_META[minTierNorm!].label}
                          </>
                        ) : (
                          'Resgatar'
                        )}
                      </button>
                    ) : (
                      <p className="mt-3 rounded-xl bg-[#163A2B]/[0.06] px-2.5 py-2 text-[11px] leading-snug text-[#24533F]">
                        Entregue no fim da campanha para quem fechar no nível {minTierNorm ? TIER_META[minTierNorm].label : minTierLabel}.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Minhas campanhas */}
        <section className="space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
            Minhas campanhas
          </h2>

          {loadingHistory ? (
            <ListSkeleton count={2} />
          ) : historyError ? (
            <ErrorState message={historyError} onRetry={loadHistory} />
          ) : campaignHistory.length === 0 ? (
            <EmptyState
              icon={<Trophy className="h-6 w-6 stroke-[1.5]" />}
              title="Nenhuma campanha anterior"
              description="Quando as campanhas forem encerradas, seu nível final, ranking e números ficarão salvos aqui."
            />
          ) : (
            <div className="space-y-3">
              {campaignHistory.map((item, idx) => {
                const name = item.campaign_name || item.name || item.title || 'Campanha HAYYE';
                const start = item.period_start || item.starts_at;
                const end = item.period_end || item.ends_at;
                const finalTier = item.final_tier || item.tier || item.level;
                const rankValue = item.ranking ?? item.rank ?? item.position;
                const purchasesVal =
                  item.purchases_total ?? item.total_compras ?? item.compras ?? item.metrics?.compras;
                const referralsVal =
                  item.referrals_count ??
                  item.new_buyers ??
                  item.buyers ??
                  item.indicacoes ??
                  item.metrics?.indicacoes;
                const repurchasesVal =
                  item.repurchases_count ?? item.recompras ?? item.metrics?.recompras;

                return (
                  <article key={item.id ?? item.campaign_id ?? `camp-${idx}`} className="hayye-card p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <TierEmblem tier={finalTier} size="md" />
                        <div className="min-w-0">
                          <h3 className="font-serif-display text-xl font-semibold leading-tight text-[#163A2B] truncate">
                            {name}
                          </h3>
                          <p className="mt-0.5 text-[11px] text-[#24533F] tabular-nums">
                            {start ? formatDateBR(start) : ''}
                            {start && end ? ' — ' : ''}
                            {end ? formatDateBR(end) : ''}
                            {finalTier ? ` · ${formatTierLabel(finalTier)}` : ''}
                          </p>
                        </div>
                      </div>

                      {rankValue != null && (
                        <span className="shrink-0 rounded-xl bg-[#163A2B] px-2.5 py-1 text-xs font-bold text-[#D9B872] tabular-nums">
                          #{rankValue}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-[#163A2B]/10 pt-3 text-center text-xs">
                      <div>
                        <p className="text-[10px] text-[#24533F]/80">Compras</p>
                        <p className="mt-0.5 font-semibold text-[#163A2B] tabular-nums truncate">
                          {purchasesVal != null ? formatBRL(Number(purchasesVal)) : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#24533F]/80">Indicados</p>
                        <p className="mt-0.5 font-semibold text-[#163A2B] tabular-nums">
                          {referralsVal != null ? Number(referralsVal) : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[#24533F]/80">Recompras</p>
                        <p className="mt-0.5 font-semibold text-[#163A2B] tabular-nums">
                          {repurchasesVal != null ? Number(repurchasesVal) : '—'}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Histórico de resgates */}
        <section className="space-y-3">
          <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
            Histórico de resgates
          </h2>

          {loadingRedemptions ? (
            <ListSkeleton count={2} />
          ) : redemptionsError ? (
            <ErrorState message={redemptionsError} onRetry={loadRedemptions} />
          ) : redemptions.length === 0 ? (
            <EmptyState
              icon={<History className="h-6 w-6 stroke-[1.5]" />}
              title="Nenhum resgate realizado"
              description="Seus prêmios resgatados e o status de entrega aparecerão aqui."
            />
          ) : (
            <div className="hayye-card divide-y divide-[#163A2B]/8 overflow-hidden">
              {redemptions.map((item, idx) => {
                const statusMeta = getRedemptionStatusMeta(item.status);
                const rewardName =
                  item.reward_name ||
                  item.rewards?.name ||
                  item.rewards?.title ||
                  (item.reward_id ? rewardNameMap.get(item.reward_id) : null) ||
                  'Prêmio HAYYE';
                const dateStr = item.created_at || item.requested_at;

                return (
                  <div
                    key={item.id ?? `redemption-${idx}`}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#163A2B] truncate">
                        {rewardName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#24533F]/80 tabular-nums">
                        {dateStr ? formatDateBR(dateStr) : ''}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.bgClass} ${statusMeta.textClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                      {statusMeta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Modal de endereço para resgate */}
      {redeemTarget && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-[480px] rounded-t-[24px] bg-[#FBF8F2] p-5 shadow-2xl max-h-[88dvh] overflow-y-auto">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#163A2B]/20" />
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#163A2B]/10">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B98E45]">
                  Confirmar resgate
                </p>
                <h3 className="font-serif-display text-2xl font-semibold text-[#163A2B] truncate">
                  {redeemTarget.name || redeemTarget.title || 'Prêmio'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRedeemTarget(null)}
                aria-label="Fechar"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#24533F] hover:bg-[#F6EFE3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmRedeem} className="mt-4 space-y-3.5 pb-safe">
              <div>
                <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                  Nome do destinatário
                </label>
                <input
                  type="text"
                  required
                  value={shipRecipient}
                  onChange={(e) => setShipRecipient(e.target.value)}
                  placeholder="Quem vai receber o prêmio"
                  className="h-11 w-full rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3.5 text-sm text-[#163A2B] focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
                />
              </div>

              {savedAddresses.length > 0 && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#163A2B]">
                    Endereço de entrega
                  </span>
                  <button
                    type="button"
                    onClick={() => setUseCustomAddress((v) => !v)}
                    className="text-xs font-semibold text-[#24533F] underline underline-offset-2"
                  >
                    {useCustomAddress ? 'Usar endereço salvo' : 'Informar outro endereço'}
                  </button>
                </div>
              )}

              {!useCustomAddress && savedAddresses.length > 0 ? (
                <div className="space-y-2">
                  {savedAddresses.map((addr) => {
                    const selected = addr.id === selectedAddressId;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`w-full text-left rounded-2xl p-3.5 transition ${
                          selected
                            ? 'bg-[#F6EFE3] ring-2 ring-[#163A2B]'
                            : 'bg-[#F6EFE3]/60 hover:bg-[#F6EFE3]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <MapPin className="h-4 w-4 shrink-0 text-[#C9A35A] mt-0.5" />
                          <div className="min-w-0 text-xs">
                            <p className="font-semibold text-[#163A2B]">
                              {addr.label || 'Endereço'}
                            </p>
                            <p className="text-[#24533F]">
                              {addr.street}, {addr.number}
                              {addr.complement ? ` — ${addr.complement}` : ''}
                            </p>
                            <p className="text-[#24533F]/80">
                              {addr.district} · {addr.city}/{addr.state} · CEP {addr.cep}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      CEP {loadingCep && '(buscando...)'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={9}
                      value={shipCep}
                      onChange={(e) => handleCepLookup(e.target.value)}
                      placeholder="00000000"
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3 text-sm tabular-nums"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={shipStreet}
                    onChange={(e) => setShipStreet(e.target.value)}
                    placeholder="Rua / Avenida"
                    className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3 text-sm"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={shipNumber}
                      onChange={(e) => setShipNumber(e.target.value)}
                      placeholder="Número"
                      className="h-10 rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3 text-sm"
                    />
                    <input
                      type="text"
                      value={shipComplement}
                      onChange={(e) => setShipComplement(e.target.value)}
                      placeholder="Complemento"
                      className="col-span-2 h-10 rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    <input
                      type="text"
                      required
                      value={shipDistrict}
                      onChange={(e) => setShipDistrict(e.target.value)}
                      placeholder="Bairro"
                      className="col-span-2 h-10 rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={shipCity}
                      onChange={(e) => setShipCity(e.target.value)}
                      placeholder="Cidade"
                      className="col-span-2 h-10 rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3 text-sm"
                    />
                    <input
                      type="text"
                      required
                      maxLength={2}
                      value={shipState}
                      onChange={(e) => setShipState(e.target.value.toUpperCase())}
                      placeholder="UF"
                      className="h-10 rounded-xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-2 text-center text-sm uppercase"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRedeemTarget(null)}
                  className="h-12 flex-1 rounded-2xl border border-[#163A2B]/20 text-xs font-semibold text-[#163A2B]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={redeeming}
                  className="hayye-btn-gold flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold transition active:scale-[0.98] disabled:opacity-65"
                >
                  {redeeming && <Loader2 className="h-4 w-4 animate-spin" />}
                  {redeeming ? 'Enviando...' : 'Confirmar resgate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
