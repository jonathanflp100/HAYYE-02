import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Copy,
  HeartHandshake,
  HeartPulse,
  MessageCircleHeart,
  Share2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/hooks/useToast';
import { AppShell } from '@/src/components/AppShell';
import { BotanicalCorner } from '@/src/components/BotanicalDecor';

type UpcomingSection =
  | 'meu-cuidado'
  | 'indicacoes'
  | 'rewards'
  | 'conteudos'
  | 'assistente'
  | 'hayye-care'
  | 'historias';

const SECTION_META: Record<
  UpcomingSection,
  {
    title: string;
    subtitle: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    showBack?: boolean;
  }
> = {
  'meu-cuidado': {
    title: 'Meu cuidado',
    subtitle: 'Acompanhamento integrativo personalizado',
    description:
      'Em breve você poderá acompanhar seus protocolos diários, metas de suplementação e evolução do bem-estar em um só lugar.',
    icon: HeartHandshake,
  },
  indicacoes: {
    title: 'Indicações',
    subtitle: 'Indicação direta e transparente',
    description:
      'Em breve você acompanhará por aqui seus indicados diretos e extratos de comissão calculados de forma automática e transparente.',
    icon: Share2,
  },
  rewards: {
    title: 'Rewards',
    subtitle: 'Reconhecimento para profissionais aprovados',
    description:
      'Em breve você terá acesso ao painel completo de recompensas e benefícios exclusivos para profissionais parceiros.',
    icon: Award,
    showBack: true,
  },
  conteudos: {
    title: 'Conteúdos',
    subtitle: 'Biblioteca de saúde integrativa',
    description:
      'Em breve reuniremos aqui guias práticos, artigos científicos comentados e rotinas de longevidade preparadas por especialistas.',
    icon: BookOpen,
    showBack: true,
  },
  assistente: {
    title: 'Assistente',
    subtitle: 'Organização diária do seu cuidado',
    description:
      'Em breve você contará com lembretes inteligentes e apoio para manter a consistência da sua rotina integrativa.',
    icon: Sparkles,
    showBack: true,
  },
  'hayye-care': {
    title: 'HAYYE Care',
    subtitle: 'Cuidado contínuo e acolhimento',
    description:
      'Em breve você poderá acessar jornadas guiadas e canais dedicados de acompanhamento integrativo.',
    icon: HeartPulse,
    showBack: true,
  },
  historias: {
    title: 'Histórias',
    subtitle: 'Relatos reais da comunidade HAYYE',
    description:
      'Em breve você lerá experiências inspiradoras de transformação e cuidado contínuo compartilhadas por nossa comunidade.',
    icon: MessageCircleHeart,
    showBack: true,
  },
};

export function ComingSoonPage({ section }: { section: UpcomingSection }) {
  const { profile } = useAuth();
  const toast = useToast();

  if (section === 'rewards') {
    const isApproved =
      profile?.role === 'profissional' && profile?.professional_status === 'aprovado';
    if (!isApproved) {
      return <Navigate to="/mais" replace />;
    }
  }

  const meta = SECTION_META[section];
  const Icon = meta.icon;
  const referralCode = profile?.referral_code;
  const referralLink = referralCode
    ? `${window.location.origin}/cadastro?ref=${encodeURIComponent(referralCode)}`
    : '';

  const copyReferral = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copiado!`);
    } catch {
      toast.info(text);
    }
  };

  return (
    <AppShell title={meta.title} showBack={Boolean(meta.showBack)}>
      <div className="space-y-4">
        <div className="hayye-card relative overflow-hidden p-7 text-center">
          <BotanicalCorner className="absolute -top-2 -right-2 h-28 w-28 text-[#163A2B]" />

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#163A2B] text-[#D9B872] shadow-sm">
            <Icon className="h-7 w-7 stroke-[1.5]" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B98E45]">
            Em breve
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[#163A2B]">
            {meta.title}
          </h1>
          <p className="mt-1 text-sm font-medium text-[#24533F]">{meta.subtitle}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#24533F]/90">
            {meta.description}
          </p>

          <Link
            to="/loja"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-2xl bg-[#163A2B] px-6 text-xs font-semibold text-[#FBF8F2] transition hover:bg-[#24533F]"
          >
            Explorar a loja
          </Link>
        </div>

        {section === 'indicacoes' && referralCode && (
          <div className="hayye-card p-5 space-y-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#24533F]">
                Seu código de indicação direta
              </p>
              <p className="mt-1 font-serif-display text-2xl font-semibold tracking-wider text-[#163A2B]">
                {referralCode}
              </p>
              <p className="mt-1 text-xs text-[#24533F] leading-relaxed">
                Cada pessoa cadastrada com seu código fica vinculada diretamente a você de forma permanente.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => copyReferral(referralCode, 'Código')}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#FBF8F2] text-xs font-semibold text-[#163A2B] border border-[#163A2B]/15"
              >
                <Copy className="h-3.5 w-3.5" />
                Copiar código
              </button>
              <button
                type="button"
                onClick={() => copyReferral(referralLink, 'Link de indicação')}
                className="hayye-btn-gold flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
              >
                <Share2 className="h-3.5 w-3.5" />
                Copiar link
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
