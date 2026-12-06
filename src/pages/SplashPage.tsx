import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import { HayyeLogo, BotanicalCorner } from '@/src/components/BotanicalDecor';
import { PWAInstallBanner } from '@/src/components/PWAInstallBanner';

export function SplashPage() {
  const { session, loading, isRecoveryMode } = useAuth();

  if (!loading && session && !isRecoveryMode) {
    return <Navigate to="/inicio" replace />;
  }

  return (
    <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
      <div className="relative flex min-h-dvh w-full max-w-[480px] flex-col justify-between overflow-hidden bg-[#163A2B] text-[#FBF8F2] shadow-2xl">
        {/* Background photo with protective gradient scrim */}
        <img
          src="/src/assets/images/splash_botanical_hero_1796518071316.jpg"
          alt="Ambiente botânico integrativo HAYYE"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#163A2B] via-[#163A2B]/70 to-[#163A2B]/40"
        />
        <BotanicalCorner className="absolute top-0 right-0 h-36 w-36 text-[#FBF8F2]" />

        {/* Top Bar */}
        <div className="relative z-10 px-6 pt-8">
          <PWAInstallBanner variant="dark" />
          <div className="mt-6 flex items-center justify-between">
            <HayyeLogo light size="lg" />
          </div>
        </div>

        {/* Bottom Content */}
        <div className="relative z-10 px-6 pb-10 pt-12">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-[#D9B872] mb-2">
            BEM-ESTAR INTEGRATIVO
          </p>
          <h1 className="font-serif-display text-4xl font-semibold leading-[1.1] text-[#FBF8F2] text-balance">
            Saúde integrativa. Vida plena.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#FBF8F2]/85">
            Suplementação botânica de precisão, acompanhamento contínuo e recomendações confiáveis em um só lugar.
          </p>

          <div className="mt-8 space-y-3">
            <Link
              to="/entrar"
              className="hayye-btn-gold flex h-13 w-full items-center justify-center rounded-2xl text-base font-semibold shadow-lg transition active:scale-[0.98]"
            >
              Entrar
            </Link>
            <Link
              to="/cadastro"
              className="flex h-13 w-full items-center justify-center rounded-2xl border border-[#FBF8F2]/45 bg-[#163A2B]/40 text-base font-medium text-[#FBF8F2] backdrop-blur-xs transition hover:bg-[#FBF8F2]/10 active:scale-[0.98]"
            >
              Criar conta
            </Link>
          </div>

          <div className="mt-6 flex justify-center">
            <Link
              to="/ajuda-publica"
              className="inline-flex items-center gap-1.5 py-2 text-xs font-medium text-[#FBF8F2]/85 hover:text-[#D9B872] transition"
            >
              <HelpCircle className="h-4 w-4 stroke-[1.6]" />
              Precisa de ajuda?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
