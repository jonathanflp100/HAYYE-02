import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  ChevronRight,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  MessageCircleHeart,
  Package,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import { AppShell } from '@/src/components/AppShell';
import { PWAInstallBanner } from '@/src/components/PWAInstallBanner';

export function MorePage() {
  const { profile } = useAuth();
  const isApprovedProfessional =
    profile?.role === 'profissional' && profile?.professional_status === 'aprovado';

  const items = [
    ...(isApprovedProfessional
      ? [
          {
            to: '/rewards',
            label: 'Rewards',
            subtitle: 'Benefícios exclusivos para profissionais aprovados',
            icon: Award,
            highlight: true,
          },
        ]
      : []),
    {
      to: '/academy',
      label: 'Academy',
      subtitle: 'Cursos e formações em saúde integrativa',
      icon: GraduationCap,
    },
    {
      to: '/conteudos',
      label: 'Conteúdos',
      subtitle: 'Guias e artigos sobre saúde integrativa',
      icon: BookOpen,
    },
    {
      to: '/assistente',
      label: 'Assistente',
      subtitle: 'Apoio inteligente para sua rotina',
      icon: Sparkles,
    },
    {
      to: '/hayye-care',
      label: 'HAYYE Care',
      subtitle: 'Programas contínuos de cuidado',
      icon: HeartPulse,
    },
    {
      to: '/historias',
      label: 'Histórias',
      subtitle: 'Jornadas reais da comunidade',
      icon: MessageCircleHeart,
    },
    {
      to: '/pedidos',
      label: 'Meus pedidos',
      subtitle: 'Acompanhe entregas e códigos de rastreio',
      icon: Package,
    },
    {
      to: '/perfil',
      label: 'Perfil',
      subtitle: 'Dados pessoais, endereços e registro profissional',
      icon: User,
    },
    {
      to: '/ajuda',
      label: 'Ajuda',
      subtitle: 'Dúvidas frequentes e atendimento',
      icon: HelpCircle,
    },
  ];

  return (
    <AppShell title="Mais">
      <div className="space-y-4">
        <PWAInstallBanner />

        <div className="hayye-card divide-y divide-[#163A2B]/8 overflow-hidden">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex min-h-[68px] items-center justify-between gap-3.5 px-4 py-3.5 transition hover:bg-[#163A2B]/[0.03] active:bg-[#163A2B]/[0.06]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      item.highlight
                        ? 'bg-[#163A2B] text-[#D9B872]'
                        : 'bg-[#FBF8F2] text-[#163A2B]'
                    }`}
                  >
                    <Icon className="h-5 w-5 stroke-[1.6]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#163A2B]">{item.label}</p>
                    <p className="text-xs text-[#24533F] truncate">{item.subtitle}</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#24533F]/60" />
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
