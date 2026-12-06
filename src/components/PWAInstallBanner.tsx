import React, { useState } from 'react';
import { Download, Share, X, PlusSquare } from 'lucide-react';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';

export function PWAInstallBanner({ variant = 'light' }: { variant?: 'light' | 'dark' }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || dismissed) return null;
  if (!isInstallable && !isIOS) return null;

  const isDark = variant === 'dark';

  return (
    <>
      <div
        className={`flex items-center justify-between gap-3 rounded-[16px] px-4 py-3 transition-colors ${
          isDark
            ? 'bg-[#FBF8F2]/12 text-[#FBF8F2] border border-[#FBF8F2]/20 backdrop-blur-md'
            : 'bg-[#163A2B] text-[#FBF8F2] shadow-md'
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-[#D9B872]">
            Instalar app HAYYE
          </p>
          <p className="text-xs text-[#FBF8F2]/85 leading-snug mt-0.5">
            {isIOS
              ? 'No iPhone: toque em Compartilhar > Adicionar à Tela de Início.'
              : 'Acesse mais rápido direto da tela inicial do seu celular.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isInstallable ? (
            <button
              type="button"
              onClick={install}
              className="hayye-btn-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98]"
            >
              <Download className="h-3.5 w-3.5 stroke-[1.8]" />
              Instalar
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowIOSGuide(true)}
              className="hayye-btn-gold inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition active:scale-[0.98]"
            >
              <Share className="h-3.5 w-3.5 stroke-[1.8]" />
              Como instalar
            </button>
          )}

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dispensar aviso de instalação"
            className="p-1.5 text-[#FBF8F2]/70 hover:text-[#FBF8F2] rounded-lg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="w-full max-w-[440px] rounded-[20px] bg-[#FBF8F2] p-6 text-[#163A2B] shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="font-serif-display text-2xl font-semibold">
                  Instalar no iPhone
                </h3>
                <p className="text-xs text-[#24533F] mt-1">
                  Adicione o HAYYE à sua Tela de Início pelo Safari
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Fechar instruções"
                className="rounded-full p-2 text-[#24533F] hover:bg-[#F6EFE3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ol className="space-y-3 text-sm text-[#163A2B]">
              <li className="flex items-start gap-3 rounded-2xl bg-[#F6EFE3] p-3.5">
                <Share className="h-5 w-5 shrink-0 text-[#C9A35A] mt-0.5 stroke-[1.7]" />
                <span>
                  1. Toque no botão <strong>Compartilhar</strong> na barra inferior do Safari.
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-2xl bg-[#F6EFE3] p-3.5">
                <PlusSquare className="h-5 w-5 shrink-0 text-[#C9A35A] mt-0.5 stroke-[1.7]" />
                <span>
                  2. Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#163A2B] py-3 text-sm font-semibold text-[#FBF8F2]"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
