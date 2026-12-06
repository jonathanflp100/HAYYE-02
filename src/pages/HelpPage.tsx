import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Mail, MessageSquare } from 'lucide-react';
import { useAuth } from '@/src/hooks/useAuth';
import { AppShell } from '@/src/components/AppShell';
import { HayyeLogo } from '@/src/components/BotanicalDecor';

const FAQS = [
  {
    q: 'Como funciona o preço profissional?',
    a: 'Profissionais de saúde podem enviar seu registro de conselho na tela Perfil. Após a aprovação, o catálogo exibe automaticamente o preço profissional reduzido.',
  },
  {
    q: 'Como funciona o código de indicação?',
    a: 'Ao se cadastrar usando o link ou código de um indicador, o vínculo direto e permanente é registrado automaticamente.',
  },
  {
    q: 'Onde acompanho a entrega do meu pedido?',
    a: 'Em Meus pedidos você acompanha a linha do tempo completa do pedido e visualiza o código de rastreio assim que ele for enviado.',
  },
];

function HelpContent() {
  return (
    <div className="space-y-4">
      <section className="hayye-card p-5 space-y-2">
        <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
          Como podemos ajudar?
        </h2>
        <p className="text-sm text-[#24533F] leading-relaxed">
          Consulte as dúvidas principais ou entre em contato com o suporte HAYYE.
        </p>
      </section>

      <section className="space-y-2.5">
        {FAQS.map((item) => (
          <div key={item.q} className="hayye-card p-4 space-y-1.5">
            <h3 className="text-sm font-semibold text-[#163A2B]">{item.q}</h3>
            <p className="text-xs leading-relaxed text-[#24533F]">{item.a}</p>
          </div>
        ))}
      </section>

      <section className="hayye-card p-5 space-y-3">
        <h3 className="font-serif-display text-xl font-semibold text-[#163A2B]">
          Canais de atendimento
        </h3>
        <div className="space-y-2 text-xs text-[#24533F]">
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 text-[#C9A35A]" />
            <span>atendimento@hayye.com.br</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MessageSquare className="h-4 w-4 text-[#C9A35A]" />
            <span>Segunda a sexta, das 9h às 18h (horário de Brasília)</span>
          </div>
        </div>

        <div className="flex gap-4 pt-2 border-t border-[#163A2B]/10 text-xs font-medium text-[#163A2B]">
          <Link to="/termos" className="underline underline-offset-2">
            Termos de Uso
          </Link>
          <Link to="/privacidade" className="underline underline-offset-2">
            Política de Privacidade
          </Link>
        </div>
      </section>
    </div>
  );
}

export function HelpPage({ isPublic = false }: { isPublic?: boolean }) {
  const navigate = useNavigate();
  const { session } = useAuth();

  if (!isPublic && session) {
    return (
      <AppShell title="Ajuda" showBack>
        <HelpContent />
      </AppShell>
    );
  }

  return (
    <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
      <div className="flex min-h-dvh w-full max-w-[480px] flex-col bg-[#FBF8F2] shadow-2xl">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#163A2B]/10 bg-[#FBF8F2]/95 px-4 backdrop-blur-md">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Voltar"
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-[#163A2B] hover:bg-[#F6EFE3]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <HayyeLogo size="sm" />
          <div className="w-9" />
        </header>
        <div className="p-4">
          <HelpContent />
        </div>
      </div>
    </div>
  );
}
