import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { getProductImageUrl, supabase } from '@/src/lib/supabase';
import { formatBRL } from '@/src/lib/format';
import { useCart } from '@/src/hooks/useCart';
import type { CatalogProduct } from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { EmptyState, ErrorState, ListSkeleton } from '@/src/components/StateBlocks';

export function CartPage() {
  const { items, coupon, setCoupon, updateQty, removeItem } = useCart();
  const [catalog, setCatalog] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState(coupon);

  const loadCatalog = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase.rpc('get_catalog', {
        p_category: null,
        p_search: null,
      });
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      setCatalog((data as CatalogProduct[]) ?? []);
    } catch {
      setErrorMsg('Não foi possível consultar os preços atualizados.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (items.length > 0) {
      loadCatalog();
    } else {
      setLoading(false);
    }
  }, [items.length, loadCatalog]);

  const enrichedItems = useMemo(() => {
    const map = new Map(catalog.map((p) => [p.id, p]));
    return items.map((item) => ({
      ...item,
      product: map.get(item.product_id) ?? null,
    }));
  }, [items, catalog]);

  // Display-only subtotal from get_catalog effective_price; server recalculates everything in create_order
  const displaySubtotal = useMemo(
    () =>
      enrichedItems.reduce(
        (acc, row) => acc + (row.product ? row.product.effective_price * row.qty : 0),
        0
      ),
    [enrichedItems]
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCoupon(couponInput.trim().toUpperCase());
  };

  return (
    <AppShell title="Carrinho" showBack>
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6 stroke-[1.5]" />}
          title="Seu carrinho está vazio"
          description="Explore a loja oficial HAYYE para escolher seus suplementos."
          action={
            <Link
              to="/loja"
              className="inline-flex rounded-xl bg-[#163A2B] px-5 py-3 text-xs font-semibold text-[#FBF8F2]"
            >
              Ir para a loja
            </Link>
          }
        />
      ) : loading ? (
        <ListSkeleton count={3} />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={loadCatalog} />
      ) : (
        <div className="space-y-4">
          <div className="space-y-3">
            {enrichedItems.map(({ product_id, qty, product }) => {
              const imgUrl = product ? getProductImageUrl(product.images?.[0]) : null;
              return (
                <div key={product_id} className="hayye-card flex gap-3.5 p-3.5">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[14px] bg-[#FBF8F2]">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={product?.name ?? 'Produto'}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#24533F]/45">
                        <Leaf className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/produto/${product?.slug || product_id}`}
                          className="font-serif-display text-lg font-semibold text-[#163A2B] leading-tight line-clamp-2"
                        >
                          {product?.name ?? 'Produto indisponível'}
                        </Link>
                        {product?.is_professional_price && (
                          <p className="text-[11px] font-medium text-[#24533F] mt-0.5">
                            Preço profissional
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product_id)}
                        aria-label="Remover item"
                        className="p-1.5 text-[#24533F]/60 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex h-9 items-center rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-1">
                        <button
                          type="button"
                          onClick={() => updateQty(product_id, qty - 1)}
                          aria-label="Diminuir"
                          className="flex h-7 w-7 items-center justify-center text-[#163A2B]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          disabled={product ? qty >= product.stock : false}
                          onClick={() => updateQty(product_id, qty + 1)}
                          aria-label="Aumentar"
                          className="flex h-7 w-7 items-center justify-center text-[#163A2B] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-sm font-bold text-[#163A2B] tabular-nums">
                        {product ? formatBRL(product.effective_price * qty) : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Coupon form */}
          <form onSubmit={handleApplyCoupon} className="hayye-card p-4">
            <label htmlFor="cart-coupon" className="flex items-center gap-1.5 text-xs font-medium text-[#163A2B] mb-2">
              <Tag className="h-3.5 w-3.5 text-[#C9A35A]" />
              Cupom de desconto (opcional)
            </label>
            <div className="flex gap-2">
              <input
                id="cart-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Digite seu cupom"
                className="h-11 flex-1 rounded-xl border border-[#163A2B]/15 bg-[#FBF8F2] px-3.5 text-sm uppercase text-[#163A2B] placeholder:normal-case placeholder:text-[#24533F]/45 focus:border-[#C9A35A] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#163A2B]/10 px-4 text-xs font-semibold text-[#163A2B] hover:bg-[#163A2B]/15"
              >
                Aplicar
              </button>
            </div>
            {coupon && (
              <p className="mt-2 text-xs text-[#24533F]">
                Cupom <strong>{coupon}</strong> será validado no fechamento do pedido.
              </p>
            )}
          </form>

          {/* Summary */}
          <div className="hayye-card p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#24533F]">Subtotal estimado</span>
              <span className="text-lg font-bold text-[#163A2B] tabular-nums">
                {formatBRL(displaySubtotal)}
              </span>
            </div>
            <p className="text-[11px] text-[#24533F]/80 leading-relaxed">
              Frete, descontos de cupom e valor final serão calculados e confirmados pelo servidor na próxima etapa.
            </p>
            <Link
              to="/checkout"
              className="hayye-btn-gold flex h-13 w-full items-center justify-center rounded-2xl text-base font-semibold shadow-md transition active:scale-[0.98]"
            >
              Continuar para o checkout
            </Link>
          </div>
        </div>
      )}
    </AppShell>
  );
}
