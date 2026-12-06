import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/hooks/useToast';
import { HayyeLogo } from '@/src/components/BotanicalDecor';

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const { clearRecoveryMode, session } = useAuth();
  const toast = useToast();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    if (password.length < 6) {
      setErrorMsg('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirm) {
      setErrorMsg('As senhas não coincidem.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMsg(error.message);
        toast.error(error.message);
        return;
      }

      clearRecoveryMode();
      toast.success('Senha atualizada com sucesso!');
      navigate(session ? '/inicio' : '/entrar', { replace: true });
    } catch {
      setErrorMsg('Não foi possível salvar a nova senha.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
      <div className="flex min-h-dvh w-full max-w-[480px] flex-col bg-[#FBF8F2] px-6 py-8 shadow-2xl">
        <div className="mb-8">
          <HayyeLogo size="sm" />
        </div>

        <h1 className="font-serif-display text-3xl font-semibold text-[#163A2B]">
          Definir nova senha
        </h1>
        <p className="mt-1.5 text-sm text-[#24533F] mb-6">
          Escolha uma nova senha segura para sua conta HAYYE.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-900">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="new-pass" className="block text-xs font-medium text-[#163A2B] mb-1.5">
              Nova senha
            </label>
            <div className="relative">
              <input
                id="new-pass"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="h-12 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 pl-4 pr-12 text-sm text-[#163A2B] focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Alternar visibilidade"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-xl text-[#24533F]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="confirm-pass" className="block text-xs font-medium text-[#163A2B] mb-1.5">
              Confirmar nova senha
            </label>
            <input
              id="confirm-pass"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repita a nova senha"
              className="h-12 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-4 text-sm text-[#163A2B] focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="hayye-btn-gold flex h-13 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold shadow-md transition active:scale-[0.98] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>
      </div>
    </div>
  );
}
