import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ChevronLeft, Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { getRefCodeFromStorage } from '@/src/lib/format';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/hooks/useToast';
import { BotanicalCorner, HayyeLogo } from '@/src/components/BotanicalDecor';

export function RegisterPage() {
  const navigate = useNavigate();
  const { session, isRecoveryMode } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [country, setCountry] = useState('Brasil');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [refCode, setRefCode] = useState(() => getRefCodeFromStorage());
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);

  if (session && !isRecoveryMode) {
    return <Navigate to="/inicio" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    if (!acceptedTerms) {
      const msg = 'Aceite os Termos de Uso e a Política de Privacidade para continuar.';
      setErrorMsg(msg);
      toast.error(msg);
      return;
    }

    if (password.length < 6) {
      const msg = 'A senha deve ter pelo menos 6 caracteres.';
      setErrorMsg(msg);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);

    try {
      const cleanRef = refCode.trim().replace(/[^A-Za-z0-9_-]/g, '');
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            birth_date: birthDate || null,
            country: country.trim() || 'Brasil',
            city: city.trim(),
            ref_code: cleanRef || null,
            terms_accepted_at: new Date().toISOString(),
          },
        },
      });

      if (error) {
        const msg = error.message.includes('User already registered')
          ? 'Este e-mail já está cadastrado.'
          : error.message;
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      if (data.session) {
        toast.success('Conta criada com sucesso!');
        navigate('/inicio', { replace: true });
      } else {
        setEmailSentTo(email.trim());
        toast.success('Cadastro realizado! Verifique seu e-mail.');
      }
    } catch {
      setErrorMsg('Não foi possível criar sua conta. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  if (emailSentTo) {
    return (
      <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
        <div className="flex min-h-dvh w-full max-w-[480px] flex-col items-center justify-center bg-[#FBF8F2] px-6 py-10 text-center shadow-2xl">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#163A2B] text-[#C9A35A]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#163A2B]">
            Confirme seu e-mail
          </h1>
          <p className="mt-2 text-sm text-[#24533F] leading-relaxed">
            Enviamos um link de confirmação para <strong>{emailSentTo}</strong>. Após confirmar, você já poderá entrar no HAYYE.
          </p>
          <Link
            to="/entrar"
            className="mt-7 flex h-12 w-full items-center justify-center rounded-2xl bg-[#163A2B] text-sm font-semibold text-[#FBF8F2]"
          >
            Ir para Entrar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
      <div className="relative flex min-h-dvh w-full max-w-[480px] flex-col bg-[#FBF8F2] px-6 py-6 shadow-2xl overflow-hidden">
        <BotanicalCorner className="absolute -top-2 -right-2 h-28 w-28 text-[#163A2B]" />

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

        <div className="mt-5 mb-5">
          <h1 className="font-serif-display text-3xl font-semibold text-[#163A2B]">
            Criar conta
          </h1>
          <p className="mt-1 text-sm text-[#24533F]">
            Comece sua jornada de saúde integrativa no HAYYE.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 pb-8">
          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-900">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-[#163A2B] mb-1">
              Nome completo
            </label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Maria Clara Oliveira"
              className="h-11 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-4 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-[#163A2B] mb-1">
              E-mail
            </label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="h-11 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-4 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-phone" className="block text-xs font-medium text-[#163A2B] mb-1">
                Telefone
              </label>
              <input
                id="reg-phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="h-11 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3.5 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-birth" className="block text-xs font-medium text-[#163A2B] mb-1">
                Data de nascimento
              </label>
              <input
                id="reg-birth"
                type="date"
                required
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="h-11 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3 text-sm text-[#163A2B] focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-country" className="block text-xs font-medium text-[#163A2B] mb-1">
                País
              </label>
              <input
                id="reg-country"
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="h-11 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3.5 text-sm text-[#163A2B] focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-city" className="block text-xs font-medium text-[#163A2B] mb-1">
                Cidade
              </label>
              <input
                id="reg-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="São Paulo"
                className="h-11 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-3.5 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-[#163A2B] mb-1">
              Senha
            </label>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                className="h-11 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 pl-4 pr-12 text-sm text-[#163A2B] placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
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

          <div>
            <label htmlFor="reg-ref" className="block text-xs font-medium text-[#163A2B] mb-1">
              Código de indicação (opcional)
            </label>
            <input
              id="reg-ref"
              type="text"
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
              placeholder="Ex.: HAYYE123"
              className="h-11 w-full rounded-2xl border border-[#163A2B]/15 bg-[#F6EFE3]/70 px-4 text-sm uppercase text-[#163A2B] placeholder:normal-case placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
            />
          </div>

          <label className="flex items-start gap-3 rounded-2xl bg-[#F6EFE3] p-3.5 text-xs text-[#24533F] leading-relaxed cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#163A2B]"
            />
            <span>
              Li e concordo com os{' '}
              <Link to="/termos" className="font-semibold text-[#163A2B] underline">
                Termos de Uso
              </Link>{' '}
              e a{' '}
              <Link to="/privacidade" className="font-semibold text-[#163A2B] underline">
                Política de Privacidade
              </Link>{' '}
              da HAYYE.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#163A2B] text-base font-semibold text-[#FBF8F2] shadow-md transition hover:bg-[#24533F] active:scale-[0.98] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Criando conta...' : 'Criar conta'}
          </button>

          <p className="pt-2 text-center text-sm text-[#24533F]">
            Já possui conta?{' '}
            <Link to="/entrar" className="font-semibold text-[#163A2B] underline underline-offset-2">
              Entrar
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
