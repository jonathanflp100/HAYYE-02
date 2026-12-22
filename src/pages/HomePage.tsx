import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Package,
  Share2,
  ShoppingBag,
  User,
} from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import { getFirstName } from '@/src/lib/format';
import { AppShell } from '@/src/components/AppShell';
import { BotanicalCorner } from '@/src/components/BotanicalDecor';
import { PWAInstallBanner } from '@/src/components/PWAInstallBanner';

const EDITORIAL_PLACEHOLDERS = [
  {
    id: 'ritual-matinal',
    kicker: 'Rotina integrativa',
    title: 'Como organizar seus suplementos ao longo do dia',
    readTime: '4 min de leitura',
    image: '/src/assets/images/content_ritual_care_1796518072671.jpg',
  },
  {
    id: 'sono-reparador',
    kicker: 'Equilíbrio & sono',
    title: 'Higiene noturna e micronutrientes para descanso profundo',
    readTime: '5 min de leitura',
    image: null,
  },
  {
    id: 'intestino-imunidade',
    kicker: 'Base nutricional',
    title: 'Eixo intestino-imunidade: pilares da vitalidade diária',
    readTime: '6 min de leitura',
    image: null,
  },
];

export function HomePage() {
  const { profile, user } = useAuth();
  const firstName = getFirstName(
    profile?.full_name || (user?.user_metadata?.full_name as string | undefined)
  );

  // Placeholder progress ring (72%)
  const progress = 72;
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <AppShell>
      <div className="space-y-5">
        <PWAInstallBanner />

        {/* Greeting */}
        <section className="relative overflow-hidden rounded-[20px] bg-[#F6EFE3] p-5">
          <BotanicalCorner className="absolute -right-3 -top-3 h-28 w-28 text-[#163A2B]" />
          <p className="text-xs font-medium text-[#24533F]">
            Saúde integrativa. Vida plena.
          </p>
          <h1 className="mt-1 font-serif-display text-3xl font-semibold text-[#163A2B] text-balance">
            Olá, {firstName}!
          </h1>
          <p className="mt-1.5 text-xs text-[#24533F]/90 max-w-[85%] leading-relaxed">
            Seu espaço diário de suplementação consciente, acompanhamento e bem-estar.
          </p>
        </section>

        {/* Card "Seu acompanhamento" */}
        <section>
          <Link
            to="/meu-cuidado"
            className="hayye-card flex items-center justify-between gap-4 p-5 transition hover:shadow-md active:scale-[0.99]"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    fill="none"
                    stroke="#163A2B"
                    strokeOpacity="0.12"
                    strokeWidth="5"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={radius}
                    fill="none"
                    stroke="#C9A35A"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <span className="absolute text-xs font-bold text-[#163A2B] tabular-nums">
                  {progress}%
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#24533F]">
                  Seu acompanhamento
                </p>
                <h2 className="font-serif-display text-xl font-semibold text-[#163A2B] truncate">
                  Protocolo em construção
                </h2>
                <p className="mt-0.5 text-xs text-[#24533F] leading-snug">
                  Acompanhe metas e hábitos integrativos em breve.
                </p>
              </div>
            </div>

            <ArrowRight className="h-5 w-5 shrink-0 text-[#163A2B]/60" />
          </Link>
        </section>

        {/* Banner de produtos "Bem-estar de dentro para fora" */}
        <section>
          <Link
            to="/loja"
            className="group relative block overflow-hidden rounded-[20px] bg-[#163A2B] shadow-md"
          >
            <img
              src="/src/assets/images/home_wellness_banner_1796518071972.jpg"
              alt="Suplementos botânicos HAYYE"
              referrerPolicy="no-referrer"
              className="h-44 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#163A2B] via-[#163A2B]/55 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 text-[#FBF8F2]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D9B872]">
                LOJA OFICIAL HAYYE
              </p>
              <div className="mt-1 flex items-end justify-between gap-3">
                <h2 className="font-serif-display text-2xl font-semibold leading-tight text-balance">
                  Bem-estar de dentro para fora
                </h2>
                <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#D9B872] px-3.5 text-xs font-semibold text-[#163A2B] whitespace-nowrap">
                  Explorar
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        </section>

        {/* Carrossel "Conteúdos para você" */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
              Conteúdos para você
            </h2>
            <Link
              to="/conteudos"
              className="text-xs font-medium text-[#24533F] hover:text-[#163A2B]"
            >
              Ver todos
            </Link>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-1">
            {EDITORIAL_PLACEHOLDERS.map((item) => (
              <Link
                key={item.id}
                to="/conteudos"
                className="hayye-card w-64 shrink-0 overflow-hidden transition hover:shadow-md"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-28 w-full object-cover"
                  />
                ) : (
                  <div className="relative flex h-28 w-full items-center justify-center bg-gradient-to-br from-[#163A2B] to-[#24533F] text-[#D9B872]">
                    <BotanicalCorner className="absolute right-0 top-0 h-20 w-20 text-[#FBF8F2]" />
                    <BookOpen className="h-7 w-7 stroke-[1.4]" />
                  </div>
                )}
                <div className="p-4">
                  <p className="text-[11px] font-medium text-[#24533F]">
                    {item.kicker} · {item.readTime}
                  </p>
                  <h3 className="mt-1 font-serif-display text-lg font-semibold leading-snug text-[#163A2B] line-clamp-2">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Atalhos rápidos */}
        <section>
          <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B] mb-3">
            Atalhos
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {profile?.role === 'profissional' && (
              <Link
                to="/academy"
                className="hayye-card col-span-2 flex items-center justify-between gap-3 p-4 transition hover:shadow-md active:scale-[0.99]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#163A2B] text-[#D9B872]">
                    <GraduationCap className="h-5 w-5 stroke-[1.6]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#163A2B]">HAYYE Academy</p>
                    <p className="text-[11px] text-[#24533F] truncate">
                      Cursos e formações para profissionais
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#163A2B]/60" />
              </Link>
            )}

            <Link
              to="/loja"
              className="hayye-card flex items-center gap-3 p-4 transition hover:shadow-md active:scale-[0.98]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#163A2B] text-[#D9B872]">
                <ShoppingBag className="h-5 w-5 stroke-[1.6]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#163A2B]">Loja</p>
                <p className="text-[11px] text-[#24533F] truncate">Suplementos</p>
              </div>
            </Link>

            <Link
              to="/pedidos"
              className="hayye-card flex items-center gap-3 p-4 transition hover:shadow-md active:scale-[0.98]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#163A2B] text-[#D9B872]">
                <Package className="h-5 w-5 stroke-[1.6]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#163A2B]">Meus pedidos</p>
                <p className="text-[11px] text-[#24533F] truncate">Rastreio e histórico</p>
              </div>
            </Link>

            <Link
              to="/indicacoes"
              className="hayye-card flex items-center gap-3 p-4 transition hover:shadow-md active:scale-[0.98]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#163A2B]/10 text-[#163A2B]">
                <Share2 className="h-5 w-5 stroke-[1.6]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#163A2B]">Indicações</p>
                <p className="text-[11px] text-[#24533F] truncate">Seu código</p>
              </div>
            </Link>

            <Link
              to="/perfil"
              className="hayye-card flex items-center gap-3 p-4 transition hover:shadow-md active:scale-[0.98]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#163A2B]/10 text-[#163A2B]">
                <User className="h-5 w-5 stroke-[1.6]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#163A2B]">Meu perfil</p>
                <p className="text-[11px] text-[#24533F] truncate">Dados e registro</p>
              </div>
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
