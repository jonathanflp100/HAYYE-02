import React from 'react';
import { AlertTriangle, KeyRound } from 'lucide-react';
import { missingSupabaseVars } from '@/src/lib/supabase';
import { BotanicalCorner, HayyeLogo } from './BotanicalDecor';

export function SupabaseMissingScreen() {
  return (
    <div className="min-h-dvh bg-[#EFE8DB] flex items-center justify-center p-4">
      <div className="w-full max-w-[480px] rounded-[20px] bg-[#FBF8F2] p-6 sm:p-8 shadow-xl relative overflow-hidden border border-[#163A2B]/10">
        <BotanicalCorner className="absolute -top-2 -right-2 h-28 w-28 text-[#163A2B]" />
        <div className="mb-6">
          <HayyeLogo size="md" />
        </div>

        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-900 mb-4">
          <AlertTriangle className="h-6 w-6 stroke-[1.6]" />
        </div>

        <h1 className="font-serif-display text-2xl font-semibold text-[#163A2B] mb-2">
          Configuração do Supabase pendente
        </h1>
        <p className="text-sm text-[#24533F] leading-relaxed mb-5">
          O aplicativo HAYYE precisa se conectar ao seu projeto Supabase para autenticar usuários, carregar o catálogo real de suplementos e registrar pedidos.
        </p>

        <div className="rounded-[16px] bg-[#F6EFE3] p-4 mb-5 border border-[#C9A35A]/30">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#163A2B] mb-2">
            <KeyRound className="h-4 w-4 text-[#C9A35A]" />
            Variáveis de ambiente ausentes
          </div>
          <ul className="space-y-1.5 text-sm font-mono text-[#163A2B]">
            {missingSupabaseVars.map((envVar) => (
              <li key={envVar} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C9A35A]" />
                {envVar}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-[#24533F]/90 leading-relaxed">
          Defina essas variáveis no painel de Secrets ou no arquivo <code className="bg-[#F6EFE3] px-1.5 py-0.5 rounded">.env</code> e recarregue a aplicação.
        </p>
      </div>
    </div>
  );
}
