import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ChevronLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/hooks/useToast';
import { BotanicalCorner, HayyeLogo } from '@/src/components/BotanicalDecor';

export function LoginPage() {
  const navigate = useNavigate();
  const { session, isRecoveryMode } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (session && !isRecoveryMode) {
    return <Navigate to="/inicio" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        const msg =
          error.message.includes('Invalid login credentials')
            ? 'E-mail ou senha incorretos.'
            : error.message.includes('Email not confirmed')
              ? 'Confirme seu e-mail antes de entrar.'
              : error.message;
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      toast.success('Bem-vindo de volta!');
      navigate('/inicio', { replace: true });
    } catch {
      setErrorMsg('Não foi possível conectar. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
      <div className="relative flex min-h-dvh w-full max-w-[480px] flex-col bg-[#FBF8F2] px-6 py-6 shadow-2xl overflow-hidden">
        <BotanicalCorner className="absolute -top-2 -right-2 h-32 w-32 text-[#163A2B]" />

        <div className="flex items-center justify-between">
          <Link
            to="/"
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
            Entrar na sua conta
          </h1>
          <p className="mt-1.5 text-sm text-[#24533F]">
            Acesse seu acompanhamento, pedidos e recomendações.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-900">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-[#163A2B] mb-1.5">
              E-mail
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="h-12 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-4 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="block text-xs font-medium text-[#163A2B]">
                Senha
              </label>
              <Link
                to="/recuperar-senha"
                className="text-xs font-medium text-[#24533F] underline underline-offset-2 hover:text-[#163A2B]"
              >
                Esqueci minha senha
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                className="h-12 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 pl-4 pr-12 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-xl text-[#24533F]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="hayye-btn-gold mt-2 flex h-13 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold shadow-md transition active:scale-[0.98] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-auto pt-8 text-center">
          <p className="text-sm text-[#24533F]">
            Ainda não tem conta?{' '}
            <Link to="/cadastro" className="font-semibold text-[#163A2B] underline underline-offset-2">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
