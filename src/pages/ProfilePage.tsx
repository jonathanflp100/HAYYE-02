import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Bell,
  Clock,
  FileUp,
  Loader2,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldAlert,
  Stethoscope,
  Trash2,
  User,
} from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { formatDateBR } from '@/src/lib/format';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/hooks/useToast';
import type { Address, NotificationPrefs } from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { ListSkeleton } from '@/src/components/StateBlocks';

const ROLE_LABELS: Record<string, string> = {
  profissional: 'Profissional de saúde',
  indicado: 'Cliente indicado',
  avulso: 'Cliente',
};

const NOTIF_PREF_KEY = 'hayye_notif_prefs';

const DEFAULT_NOTIF_PREFS: NotificationPrefs = {
  pedidos: true,
  comissoes: true,
  conteudos: true,
  promocoes: false,
};

function normalizeNotifPrefs(
  raw?: Partial<NotificationPrefs> | null
): NotificationPrefs {
  return {
    pedidos: raw?.pedidos ?? DEFAULT_NOTIF_PREFS.pedidos,
    comissoes: raw?.comissoes ?? DEFAULT_NOTIF_PREFS.comissoes,
    conteudos: raw?.conteudos ?? DEFAULT_NOTIF_PREFS.conteudos,
    promocoes: raw?.promocoes ?? DEFAULT_NOTIF_PREFS.promocoes,
  };
}

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, refreshProfile, signOut } = useAuth();
  const toast = useToast();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);

  // Address form
  const [label, setLabel] = useState('Casa');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [stateUf, setStateUf] = useState('');
  const [savingAddress, setSavingAddress] = useState(false);

  // Professional request form
  const [showProfForm, setShowProfForm] = useState(false);
  const [profession, setProfession] = useState('');
  const [council, setCouncil] = useState('');
  const [registration, setRegistration] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [submittingProf, setSubmittingProf] = useState(false);

  // Notification preferences (profiles.notification_prefs + localStorage cache)
  const [notifPrefs, setNotifPrefs] = useState<NotificationPrefs>(() => {
    if (profile?.notification_prefs) {
      return normalizeNotifPrefs(profile.notification_prefs);
    }
    try {
      const saved = localStorage.getItem(NOTIF_PREF_KEY);
      return saved ? normalizeNotifPrefs(JSON.parse(saved)) : DEFAULT_NOTIF_PREFS;
    } catch {
      return DEFAULT_NOTIF_PREFS;
    }
  });
  const [savingPrefKey, setSavingPrefKey] = useState<keyof NotificationPrefs | null>(null);

  useEffect(() => {
    if (profile?.notification_prefs) {
      const synced = normalizeNotifPrefs(profile.notification_prefs);
      setNotifPrefs(synced);
      try {
        localStorage.setItem(NOTIF_PREF_KEY, JSON.stringify(synced));
      } catch {
        // Ignore storage error
      }
    }
  }, [profile?.notification_prefs]);

  const loadAddresses = useCallback(async () => {
    if (!supabase || !user?.id) return;
    setLoadingAddr(true);
    const { data } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false });
    if (data) setAddresses(data as Address[]);
    setLoadingAddr(false);
  }, [user?.id]);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleCepLookup = async (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    setCep(digits);
    if (digits.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (data && !data.erro) {
        setStreet(data.logradouro ?? '');
        setDistrict(data.bairro ?? '');
        setCity(data.localidade ?? '');
        setStateUf(data.uf ?? '');
      }
    } catch {
      // Ignore silent lookup error
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user?.id) return;
    setSavingAddress(true);
    try {
      const { data, error } = await supabase
        .from('addresses')
        .insert({
          user_id: user.id,
          label: label.trim() || 'Endereço',
          cep: cep.replace(/\D/g, ''),
          street: street.trim(),
          number: number.trim(),
          complement: complement.trim() || null,
          district: district.trim(),
          city: city.trim(),
          state: stateUf.trim().toUpperCase(),
          is_default: addresses.length === 0,
        })
        .select('*')
        .single();

      if (error) {
        toast.error(error.message);
        return;
      }
      setAddresses((prev) => [data as Address, ...prev]);
      setShowAddressForm(false);
      setCep('');
      setStreet('');
      setNumber('');
      setComplement('');
      setDistrict('');
      setCity('');
      setStateUf('');
      toast.success('Endereço adicionado!');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!supabase || !user?.id) return;
    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    toast.success('Endereço removido.');
  };

  const handleProfessionalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user?.id) return;

    if (!docFile) {
      toast.error('Anexe o documento comprobatório do seu registro.');
      return;
    }

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(docFile.type)) {
      toast.error('Envie um arquivo PDF, JPG ou PNG.');
      return;
    }
    if (docFile.size > 10 * 1024 * 1024) {
      toast.error('O arquivo deve ter no máximo 10 MB.');
      return;
    }

    setSubmittingProf(true);
    try {
      const safeName = docFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const docPath = `${user.id}/${Date.now()}_${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from('professional-docs')
        .upload(docPath, docFile, { upsert: false });

      if (uploadErr) {
        toast.error(`Erro ao enviar documento: ${uploadErr.message}`);
        return;
      }

      const { error: rpcErr } = await supabase.rpc('request_professional', {
        p_profession: profession.trim(),
        p_council: council.trim().toUpperCase(),
        p_registration: registration.trim(),
        p_document_path: docPath,
      });

      if (rpcErr) {
        toast.error(rpcErr.message);
        return;
      }

      await refreshProfile();
      setShowProfForm(false);
      setDocFile(null);
      toast.success('Solicitação enviada para análise!');
    } catch {
      toast.error('Não foi possível enviar sua solicitação.');
    } finally {
      setSubmittingProf(false);
    }
  };

  const togglePref = async (key: keyof NotificationPrefs) => {
    if (!supabase || !user?.id) return;
    const prev = notifPrefs;
    const next: NotificationPrefs = { ...notifPrefs, [key]: !notifPrefs[key] };
    setNotifPrefs(next);
    setSavingPrefKey(key);
    try {
      localStorage.setItem(NOTIF_PREF_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage error
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ notification_prefs: next })
        .eq('id', user.id);

      if (error) {
        setNotifPrefs(prev);
        try {
          localStorage.setItem(NOTIF_PREF_KEY, JSON.stringify(prev));
        } catch {
          // Ignore storage error
        }
        toast.error('Não foi possível salvar suas preferências.');
        return;
      }

      await refreshProfile();
      toast.success('Preferência atualizada.');
    } catch {
      setNotifPrefs(prev);
      toast.error('Erro ao atualizar preferência.');
    } finally {
      setSavingPrefKey(null);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const profStatus = profile?.professional_status;
  const isApproved = profile?.role === 'profissional' && profStatus === 'aprovado';
  const isPending = profStatus === 'pendente';
  const isRejected = profStatus === 'recusado';

  return (
    <AppShell title="Perfil" showBack>
      <div className="space-y-5">
        {/* Account summary card */}
        <section className="hayye-card p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#163A2B] text-[#D9B872]">
                <User className="h-6 w-6 stroke-[1.6]" />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B] truncate">
                  {profile?.full_name || user?.email || 'Sua conta'}
                </h2>
                <p className="text-xs text-[#24533F] truncate">
                  {profile?.email || user?.email}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-[#163A2B]/10 pt-3.5 text-xs">
            <div>
              <p className="text-[#24533F]/75">Categoria atual</p>
              <p className="mt-0.5 font-semibold text-[#163A2B]">
                {ROLE_LABELS[profile?.role ?? 'avulso'] ?? 'Cliente'}
              </p>
            </div>
            <div>
              <p className="text-[#24533F]/75">Cidade / País</p>
              <p className="mt-0.5 font-semibold text-[#163A2B] truncate">
                {[profile?.city, profile?.country].filter(Boolean).join(', ') || 'Não informado'}
              </p>
            </div>
            <div>
              <p className="text-[#24533F]/75">Telefone</p>
              <p className="mt-0.5 font-semibold text-[#163A2B] tabular-nums">
                {profile?.phone || 'Não informado'}
              </p>
            </div>
            <div>
              <p className="text-[#24533F]/75">Nascimento</p>
              <p className="mt-0.5 font-semibold text-[#163A2B] tabular-nums">
                {profile?.birth_date ? formatDateBR(profile.birth_date) : 'Não informado'}
              </p>
            </div>
          </div>

          <Link
            to="/pedidos"
            className="flex items-center justify-between rounded-2xl bg-[#FBF8F2] px-4 py-3 text-xs font-semibold text-[#163A2B]"
          >
            <span className="flex items-center gap-2">
              <Package className="h-4 w-4 text-[#C9A35A]" />
              Meus pedidos
            </span>
            <span className="text-[#24533F]">Ver histórico</span>
          </Link>
        </section>

        {/* Professional verification section */}
        <section className="hayye-card p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Stethoscope className="h-5 w-5 text-[#163A2B]" />
              <h3 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                Profissional de saúde
              </h3>
            </div>
            {isApproved && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-900">
                <BadgeCheck className="h-3.5 w-3.5" />
                Aprovado
              </span>
            )}
            {isPending && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                <Clock className="h-3.5 w-3.5" />
                Em análise
              </span>
            )}
            {isRejected && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-900">
                <ShieldAlert className="h-3.5 w-3.5" />
                Recusado
              </span>
            )}
          </div>

          {isApproved ? (
            <p className="text-xs leading-relaxed text-[#24533F]">
              Seu registro profissional está aprovado. Você tem acesso aos preços exclusivos de profissional na loja e ao módulo Rewards.
            </p>
          ) : isPending ? (
            <p className="text-xs leading-relaxed text-[#24533F]">
              Recebemos sua documentação. Nossa equipe está validando seu registro profissional.
            </p>
          ) : (
            <>
              <p className="text-xs leading-relaxed text-[#24533F]">
                {isRejected
                  ? 'Sua solicitação anterior foi recusada. Revise os dados e envie um novo documento para reanálise.'
                  : 'Atua na área da saúde? Envie seu registro de conselho para solicitar acesso à tabela profissional.'}
              </p>

              {!showProfForm ? (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setShowProfForm(true)}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#163A2B] text-xs font-semibold text-[#FBF8F2] transition hover:bg-[#24533F]"
                  >
                    Já sou aluno(a) da Dra. Maryanne
                  </button>
                  <Link
                    to="/academy"
                    className="flex h-11 w-full items-center justify-center rounded-2xl border border-[#163A2B]/20 bg-[#FBF8F2] px-3 text-center text-xs font-semibold text-[#163A2B] transition hover:border-[#C9A35A] hover:bg-[#F6EFE3]"
                  >
                    Ainda não sou aluno(a): conhecer os cursos
                  </Link>
                </div>
              ) : (
                <form onSubmit={handleProfessionalSubmit} className="space-y-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      Profissão
                    </label>
                    <input
                      type="text"
                      required
                      value={profession}
                      onChange={(e) => setProfession(e.target.value)}
                      placeholder="Ex.: Nutricionista, Médico(a), Farmacêutico(a)"
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                        Conselho
                      </label>
                      <input
                        type="text"
                        required
                        value={council}
                        onChange={(e) => setCouncil(e.target.value)}
                        placeholder="CRN, CRM, CRF..."
                        className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                        Nº do registro
                      </label>
                      <input
                        type="text"
                        required
                        value={registration}
                        onChange={(e) => setRegistration(e.target.value)}
                        placeholder="123456/SP"
                        className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      Documento do conselho (PDF, JPG ou PNG)
                    </label>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#163A2B]/30 bg-[#FBF8F2] px-3 py-3 text-xs text-[#24533F] hover:border-[#C9A35A]">
                      <FileUp className="h-4 w-4 text-[#C9A35A]" />
                      <span className="truncate">
                        {docFile ? docFile.name : 'Selecionar arquivo'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowProfForm(false)}
                      className="h-11 flex-1 rounded-xl border border-[#163A2B]/20 text-xs font-semibold text-[#163A2B]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={submittingProf}
                      className="hayye-btn-gold flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold"
                    >
                      {submittingProf && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {submittingProf ? 'Enviando...' : 'Enviar pedido'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </section>

        {/* Addresses */}
        <section className="hayye-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-xl font-semibold text-[#163A2B]">
              Meus endereços
            </h3>
            <button
              type="button"
              onClick={() => setShowAddressForm((s) => !s)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#24533F]"
            >
              <Plus className="h-3.5 w-3.5" />
              {showAddressForm ? 'Fechar' : 'Adicionar'}
            </button>
          </div>

          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="space-y-2.5 border-b border-[#163A2B]/10 pb-4">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Apelido (Casa)"
                  className="h-10 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  maxLength={9}
                  value={cep}
                  onChange={(e) => handleCepLookup(e.target.value)}
                  placeholder="CEP"
                  className="h-10 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm tabular-nums"
                />
              </div>
              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Rua / Avenida"
                className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="Número"
                  className="h-10 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                />
                <input
                  type="text"
                  value={complement}
                  onChange={(e) => setComplement(e.target.value)}
                  placeholder="Complemento"
                  className="col-span-2 h-10 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-5 gap-2">
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Bairro"
                  className="col-span-2 h-10 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Cidade"
                  className="col-span-2 h-10 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={stateUf}
                  onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                  placeholder="UF"
                  className="h-10 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-2 text-center text-sm uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={savingAddress}
                className="flex h-10 w-full items-center justify-center rounded-xl bg-[#163A2B] text-xs font-semibold text-[#FBF8F2]"
              >
                {savingAddress ? 'Salvando...' : 'Salvar endereço'}
              </button>
            </form>
          )}

          {loadingAddr ? (
            <ListSkeleton count={1} />
          ) : addresses.length === 0 ? (
            <p className="text-xs text-[#24533F]">Nenhum endereço cadastrado ainda.</p>
          ) : (
            <div className="space-y-2">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex items-start justify-between gap-2 rounded-2xl bg-[#FBF8F2] p-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <MapPin className="h-4 w-4 shrink-0 text-[#C9A35A] mt-0.5" />
                    <div className="min-w-0 text-xs">
                      <p className="font-semibold text-[#163A2B]">{addr.label || 'Endereço'}</p>
                      <p className="text-[#24533F] truncate">
                        {addr.street}, {addr.number}
                      </p>
                      <p className="text-[#24533F]/75">
                        {addr.city}/{addr.state} · {addr.cep}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    aria-label="Excluir endereço"
                    className="p-1.5 text-[#24533F]/60 hover:text-rose-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Notification preferences */}
        <section className="hayye-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#C9A35A]" />
            <h3 className="font-serif-display text-xl font-semibold text-[#163A2B]">
              Preferências de notificação
            </h3>
          </div>

          <label className="flex items-center justify-between gap-3 py-1 text-xs text-[#163A2B] cursor-pointer">
            <span>Atualizações de pedidos e entregas</span>
            <input
              type="checkbox"
              disabled={savingPrefKey === 'pedidos'}
              checked={notifPrefs.pedidos}
              onChange={() => togglePref('pedidos')}
              className="h-4 w-4 accent-[#163A2B]"
            />
          </label>
          <label className="flex items-center justify-between gap-3 py-1 text-xs text-[#163A2B] cursor-pointer">
            <span>Indicações e comissões</span>
            <input
              type="checkbox"
              disabled={savingPrefKey === 'comissoes'}
              checked={notifPrefs.comissoes}
              onChange={() => togglePref('comissoes')}
              className="h-4 w-4 accent-[#163A2B]"
            />
          </label>
          <label className="flex items-center justify-between gap-3 py-1 text-xs text-[#163A2B] cursor-pointer">
            <span>Novos conteúdos e lançamentos</span>
            <input
              type="checkbox"
              disabled={savingPrefKey === 'conteudos'}
              checked={notifPrefs.conteudos}
              onChange={() => togglePref('conteudos')}
              className="h-4 w-4 accent-[#163A2B]"
            />
          </label>
          <label className="flex items-center justify-between gap-3 py-1 text-xs text-[#163A2B] cursor-pointer">
            <span>Promoções e campanhas especiais</span>
            <input
              type="checkbox"
              disabled={savingPrefKey === 'promocoes'}
              checked={notifPrefs.promocoes}
              onChange={() => togglePref('promocoes')}
              className="h-4 w-4 accent-[#163A2B]"
            />
          </label>
        </section>

        {/* Sign Out */}
        <button
          type="button"
          onClick={handleSignOut}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-rose-300/70 bg-rose-50/70 text-sm font-semibold text-rose-900 transition hover:bg-rose-100"
        >
          <LogOut className="h-4 w-4" />
          Sair da conta
        </button>
      </div>
    </AppShell>
  );
}
