import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Loader2, MailCheck } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/hooks/useToast';
import { HayyeLogo } from '@/src/components/BotanicalDecor';

export function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/nova-senha`,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      setSent(true);
      toast.success('E-mail de recuperação enviado!');
    } catch {
      toast.error('Erro ao enviar solicitação. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
      <div className="flex min-h-dvh w-full max-w-[480px] flex-col bg-[#FBF8F2] px-6 py-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <Link
            to="/entrar"
            aria-label="Voltar"
            className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-[#163A2B] hover:bg-[#F6EFE3]"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <HayyeLogo size="sm" />
          <div className="w-9" />
        </div>

        <div className="mt-8 mb-6">
          <h1 className="font-serif-display text-3xl font-semibold text-[#163A2B]">
            Recuperar senha
          </h1>
          <p className="mt-1.5 text-sm text-[#24533F]">
            Informe seu e-mail cadastrado para enviarmos um link seguro de redefinição.
          </p>
        </div>

        {sent ? (
          <div className="hayye-card p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#163A2B] text-[#C9A35A]">
              <MailCheck className="h-6 w-6" />
            </div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
              Verifique sua caixa de entrada
            </h2>
            <p className="mt-2 text-sm text-[#24533F]">
              Se o e-mail <strong>{email}</strong> estiver cadastrado, você receberá as instruções em instantes.
            </p>
            <Link
              to="/entrar"
              className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl bg-[#163A2B] text-sm font-semibold text-[#FBF8F2]"
            >
              Voltar para Entrar
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block text-xs font-medium text-[#163A2B] mb-1.5">
                E-mail
              </label>
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="h-12 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-4 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#163A2B] text-base font-semibold text-[#FBF8F2] transition active:scale-[0.98] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Enviando...' : 'Enviar link de recuperação'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
