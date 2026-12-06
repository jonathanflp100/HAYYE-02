import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { HayyeLogo } from '@/src/components/BotanicalDecor';

export function LegalPage({ type }: { type: 'termos' | 'privacidade' }) {
  const navigate = useNavigate();
  const isTerms = type === 'termos';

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

        <div className="p-6 space-y-5 text-sm leading-relaxed text-[#24533F]">
          <h1 className="font-serif-display text-3xl font-semibold text-[#163A2B]">
            {isTerms ? 'Termos de Uso' : 'Política de Privacidade'}
          </h1>

          {isTerms ? (
            <>
              <div className="hayye-card p-5 space-y-3">
                <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                  1. Sobre a plataforma HAYYE
                </h2>
                <p>
                  O aplicativo HAYYE oferece acesso à loja oficial de suplementos de saúde integrativa, acompanhamento pessoal, conteúdos educativos e programa de indicação direta para profissionais habilitados e clientes.
                </p>
              </div>
              <div className="hayye-card p-5 space-y-3">
                <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                  2. Uso responsável e orientação profissional
                </h2>
                <p>
                  Os produtos disponibilizados no catálogo são suplementos alimentares e fórmulas integrativas. Nenhum produto ou conteúdo do aplicativo substitui a consulta e a orientação individualizada de um profissional de saúde habilitado.
                </p>
              </div>
              <div className="hayye-card p-5 space-y-3">
                <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                  3. Cadastro de profissionais e indicações
                </h2>
                <p>
                  A condição de profissional aprovado depende da validação do registro em conselho de classe e documentação enviada. O vínculo de indicação é direto e permanente, sendo calculado exclusivamente no servidor.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="hayye-card p-5 space-y-3">
                <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                  1. Coleta e uso de dados
                </h2>
                <p>
                  Coletamos dados cadastrais fornecidos por você (nome, e-mail, telefone, data de nascimento, cidade e país) e endereços de entrega exclusivamente para autenticação, processamento de pedidos, emissão fiscal e acompanhamento no aplicativo.
                </p>
              </div>
              <div className="hayye-card p-5 space-y-3">
                <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                  2. Documentos profissionais
                </h2>
                <p>
                  Documentos enviados para validação de perfil profissional são armazenados em área privada e utilizados exclusivamente para conferência de habilitação junto ao conselho correspondente.
                </p>
              </div>
              <div className="hayye-card p-5 space-y-3">
                <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                  3. Seus direitos (LGPD)
                </h2>
                <p>
                  Você pode consultar, atualizar ou solicitar a exclusão dos seus dados pessoais a qualquer momento através dos nossos canais de atendimento na seção Ajuda.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
