import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, MapPin, Plus, ShoppingBag } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { formatBRL, isSafeHttpUrl } from '@/src/lib/format';
import { useAuth } from '@/src/hooks/useAuth';
import { useCart } from '@/src/hooks/useCart';
import { useToast } from '@/src/hooks/useToast';
import type { Address, CatalogProduct, CourseSummary } from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { EmptyState, ListSkeleton } from '@/src/components/StateBlocks';

export function CheckoutPage() {
  const { user } = useAuth();
  const { items, coupon, clearCart } = useCart();
  const toast = useToast();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewAddress, setShowNewAddress] = useState(false);

  // New address form
  const [label, setLabel] = useState('Casa');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [stateUf, setStateUf] = useState('');
  const [loadingCep, setLoadingCep] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  // Order submission
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [receivedOrder, setReceivedOrder] = useState<{
    orderNumber: string;
    total: number;
    hasCourse?: boolean;
  } | null>(null);

  const loadData = useCallback(async () => {
    if (!supabase || !user?.id) return;
    setLoading(true);
    try {
      const [addrRes, catRes] = await Promise.all([
        supabase
          .from('addresses')
          .select('*')
          .eq('user_id', user.id)
          .order('is_default', { ascending: false }),
        supabase.rpc('get_catalog', { p_category: null, p_search: null }),
      ]);

      const addrList = (addrRes.data as Address[]) ?? [];
      setAddresses(addrList);
      if (addrList.length > 0) {
        const def = addrList.find((a) => a.is_default) ?? addrList[0];
        setSelectedAddressId(def.id);
        setShowNewAddress(false);
      } else {
        setShowNewAddress(true);
      }

      setCatalog((catRes.data as CatalogProduct[]) ?? []);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCepLookup = async (rawCep: string) => {
    const digits = rawCep.replace(/\D/g, '').slice(0, 8);
    setCep(digits);
    if (digits.length !== 8) return;

    setLoadingCep(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (data && !data.erro) {
        setStreet(data.logradouro ?? '');
        setDistrict(data.bairro ?? '');
        setCity(data.localidade ?? '');
        setStateUf(data.uf ?? '');
      } else {
        toast.error('CEP não encontrado.');
      }
    } catch {
      toast.error('Erro ao buscar CEP.');
    } finally {
      setLoadingCep(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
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

      const created = data as Address;
      setAddresses((prev) => [created, ...prev]);
      setSelectedAddressId(created.id);
      setShowNewAddress(false);
      toast.success('Endereço salvo!');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleFinishOrder = async () => {
    if (!supabase || items.length === 0) return;

    const selectedAddr = addresses.find((a) => a.id === selectedAddressId);
    if (!selectedAddr) {
      toast.error('Selecione ou cadastre um endereço de entrega.');
      return;
    }

    setSubmittingOrder(true);
    try {
      const addressPayload = {
        label: selectedAddr.label,
        cep: selectedAddr.cep,
        street: selectedAddr.street,
        number: selectedAddr.number,
        complement: selectedAddr.complement,
        district: selectedAddr.district,
        city: selectedAddr.city,
        state: selectedAddr.state,
      };

      const { data: orderData, error: orderError } = await supabase.rpc('create_order', {
        p_items: items.map((i) => ({ product_id: i.product_id, qty: i.qty })),
        p_address: addressPayload,
        p_coupon: coupon || null,
      });

      if (orderError || !orderData) {
        toast.error(orderError?.message || 'Não foi possível criar o pedido.');
        return;
      }

      const result = Array.isArray(orderData) ? orderData[0] : orderData;
      const orderId: string = result?.order_id;
      const serverTotal: number = Number(result?.total ?? 0);

      let hasCourse = false;
      try {
        const { data: coursesData } = await supabase.rpc('my_courses');
        const coursesList = Array.isArray(coursesData) ? (coursesData as CourseSummary[]) : [];
        const courseProductIds = new Set(
          coursesList.map((c) => c.product_id).filter((id): id is string => Boolean(id))
        );
        hasCourse = items.some((i) => courseProductIds.has(i.product_id));
      } catch {
        hasCourse = false;
      }

      clearCart();

      // Lookup order number if available
      let displayNumber = orderId?.slice(0, 8)?.toUpperCase() ?? 'NOVO';
      if (orderId) {
        const { data: orderRow } = await supabase
          .from('orders')
          .select('number')
          .eq('id', orderId)
          .maybeSingle();
        if (orderRow?.number) {
          displayNumber = String(orderRow.number);
        }
      }

      // Invoke Edge Function 'mp-checkout'
      try {
        const { data: mpData, error: mpError } = await supabase.functions.invoke('mp-checkout', {
          body: { order_id: orderId },
        });

        const paymentUrl =
          mpData?.url || mpData?.init_point || mpData?.checkout_url || null;

        if (!mpError && paymentUrl && isSafeHttpUrl(paymentUrl)) {
          window.location.href = paymentUrl;
          return;
        }
      } catch {
        // Fallback when mp-checkout is not deployed (e.g. 404)
      }

      setReceivedOrder({
        orderNumber: displayNumber,
        total: serverTotal,
        hasCourse,
      });
      toast.success('Pedido registrado!');
    } catch {
      toast.error('Erro ao finalizar o pedido.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (receivedOrder) {
    return (
      <AppShell title="Pedido recebido" hideBottomNav>
        <div className="hayye-card p-6 text-center mt-4">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#163A2B] text-[#C9A35A]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#163A2B]">
            Pedido recebido! Aguardando pagamento
          </h1>
          <p className="mt-2 text-sm text-[#24533F]">
            Seu pedido <strong className="tabular-nums">#{receivedOrder.orderNumber}</strong> foi registrado com sucesso.
          </p>
          <div className="mt-5 rounded-2xl bg-[#FBF8F2] p-4">
            <p className="text-xs text-[#24533F]">Total confirmado</p>
            <p className="mt-1 text-2xl font-bold text-[#163A2B] tabular-nums">
              {formatBRL(receivedOrder.total)}
            </p>
          </div>
          {receivedOrder.hasCourse && (
            <div className="mt-4 rounded-2xl border border-[#C9A35A]/45 bg-[#F6EFE3] p-4 text-left">
              <p className="text-xs font-medium leading-relaxed text-[#163A2B]">
                Seu acesso de aluno e o preço profissional são liberados assim que o pagamento for confirmado.
              </p>
            </div>
          )}
          <div className="mt-6 space-y-2.5">
            <Link
              to="/pedidos"
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#163A2B] text-sm font-semibold text-[#FBF8F2]"
            >
              Ver meus pedidos
            </Link>
            <Link
              to="/loja"
              className="flex h-12 w-full items-center justify-center rounded-2xl border border-[#163A2B]/20 text-sm font-semibold text-[#163A2B]"
            >
              Continuar na loja
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  if (items.length === 0 && !loading) {
    return (
      <AppShell title="Checkout" showBack>
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Nenhum item no carrinho"
          description="Adicione produtos antes de finalizar seu pedido."
          action={
            <Link
              to="/loja"
              className="inline-flex rounded-xl bg-[#163A2B] px-5 py-2.5 text-xs font-semibold text-[#FBF8F2]"
            >
              Ir para a loja
            </Link>
          }
        />
      </AppShell>
    );
  }

  const catalogMap = new Map<string, CatalogProduct>(catalog.map((p) => [p.id, p]));
  const estimatedSubtotal = items.reduce((acc, i) => {
    const p = catalogMap.get(i.product_id);
    return acc + (p ? p.effective_price * i.qty : 0);
  }, 0);

  return (
    <AppShell title="Checkout" showBack>
      {loading ? (
        <ListSkeleton count={3} />
      ) : (
        <div className="space-y-5">
          {/* Address section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
                Endereço de entrega
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAddress((s) => !s)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#24533F] hover:text-[#163A2B]"
              >
                <Plus className="h-3.5 w-3.5" />
                {showNewAddress ? 'Cancelar' : 'Novo endereço'}
              </button>
            </div>

            {addresses.length > 0 && !showNewAddress && (
              <div className="space-y-2.5">
                {addresses.map((addr) => {
                  const selected = addr.id === selectedAddressId;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`w-full text-left rounded-[20px] p-4 transition ${
                        selected
                          ? 'bg-[#F6EFE3] ring-2 ring-[#163A2B]'
                          : 'bg-[#F6EFE3]/70 hover:bg-[#F6EFE3]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <MapPin className="h-4 w-4 shrink-0 text-[#C9A35A] mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#163A2B]">
                            {addr.label || 'Endereço'}
                          </p>
                          <p className="mt-0.5 text-xs text-[#24533F]">
                            {addr.street}, {addr.number}
                            {addr.complement ? ` — ${addr.complement}` : ''}
                          </p>
                          <p className="text-xs text-[#24533F]/80">
                            {addr.district} · {addr.city}/{addr.state} · CEP {addr.cep}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {showNewAddress && (
              <form onSubmit={handleSaveAddress} className="hayye-card p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      Identificação
                    </label>
                    <input
                      type="text"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Casa, Consultório"
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      CEP {loadingCep && '(buscando...)'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={9}
                      value={cep}
                      onChange={(e) => handleCepLookup(e.target.value)}
                      placeholder="00000000"
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                    Rua / Avenida
                  </label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      Número
                    </label>
                    <input
                      type="text"
                      required
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      Complemento
                    </label>
                    <input
                      type="text"
                      value={complement}
                      onChange={(e) => setComplement(e.target.value)}
                      placeholder="Apto, bloco..."
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2.5">
                  <div className="col-span-2">
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      Bairro
                    </label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      Cidade
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#163A2B] mb-1">
                      UF
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={2}
                      value={stateUf}
                      onChange={(e) => setStateUf(e.target.value.toUpperCase())}
                      className="h-10 w-full rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-2 text-center text-sm uppercase"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingAddress}
                  className="flex h-11 w-full items-center justify-center rounded-xl bg-[#163A2B] text-xs font-semibold text-[#FBF8F2]"
                >
                  {savingAddress ? 'Salvando...' : 'Salvar endereço'}
                </button>
              </form>
            )}
          </section>

          {/* Order Summary */}
          <section className="hayye-card p-5 space-y-3">
            <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
              Resumo do pedido
            </h2>
            <div className="space-y-2 border-b border-[#163A2B]/10 pb-3">
              {items.map((item) => {
                const prod = catalogMap.get(item.product_id);
                return (
                  <div
                    key={item.product_id}
                    className="flex items-center justify-between text-xs text-[#24533F]"
                  >
                    <span className="truncate pr-2">
                      {item.qty}x {prod?.name ?? 'Produto'}
                    </span>
                    <span className="font-semibold text-[#163A2B] tabular-nums shrink-0">
                      {prod ? formatBRL(prod.effective_price * item.qty) : '—'}
                    </span>
                  </div>
                );
              })}
            </div>

            {coupon && (
              <div className="flex items-center justify-between text-xs text-[#24533F]">
                <span>Cupom aplicado</span>
                <span className="font-semibold text-[#163A2B]">{coupon}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-medium text-[#24533F]">Subtotal estimado</span>
              <span className="text-lg font-bold text-[#163A2B] tabular-nums">
                {formatBRL(estimatedSubtotal)}
              </span>
            </div>

            <button
              type="button"
              disabled={submittingOrder || !selectedAddressId}
              onClick={handleFinishOrder}
              className="hayye-btn-gold mt-2 flex h-13 w-full items-center justify-center gap-2 rounded-2xl text-base font-semibold shadow-md transition active:scale-[0.98] disabled:opacity-50"
            >
              {submittingOrder && <Loader2 className="h-4 w-4 animate-spin" />}
              {submittingOrder ? 'Finalizando pedido...' : 'Finalizar pedido'}
            </button>
          </section>
        </div>
      )}
    </AppShell>
  );
}
