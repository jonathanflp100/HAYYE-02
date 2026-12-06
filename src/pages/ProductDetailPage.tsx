import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Info, Leaf, Minus, Plus, ShoppingBag } from 'lucide-react';
import { getProductImageUrl, supabase } from '@/src/lib/supabase';
import { formatBRL } from '@/src/lib/format';
import { useCart } from '@/src/hooks/useCart';
import { useToast } from '@/src/hooks/useToast';
import type { CatalogProduct } from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { EmptyState, ErrorState, ListSkeleton } from '@/src/components/StateBlocks';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState<CatalogProduct | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadProduct = useCallback(async () => {
    if (!supabase || !slug) return;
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

      const list = (data as CatalogProduct[]) ?? [];
      const found = list.find((p) => p.slug === slug || p.id === slug) ?? null;
      setProduct(found);
      setSelectedImageIdx(0);
      setQty(1);
    } catch {
      setErrorMsg('Não foi possível carregar o produto.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleAdd = () => {
    if (!product || product.stock <= 0) return;
    addItem(product.id, qty);
    toast.success(`${qty}x ${product.name} adicionado ao carrinho`);
  };

  const resolvedImages = (product?.images ?? [])
    .map((img) => getProductImageUrl(img))
    .filter((url): url is string => Boolean(url));

  const mainImage = resolvedImages[selectedImageIdx] ?? null;

  return (
    <AppShell title={product?.name ?? 'Produto'} showBack>
      {loading ? (
        <ListSkeleton count={3} />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={loadProduct} />
      ) : !product ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6 stroke-[1.5]" />}
          title="Produto não encontrado"
          description="Este item pode ter sido removido ou estar indisponível."
          action={
            <Link
              to="/loja"
              className="inline-flex rounded-xl bg-[#163A2B] px-5 py-2.5 text-xs font-semibold text-[#FBF8F2]"
            >
              Voltar para a loja
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {/* Gallery */}
          <div className="hayye-card overflow-hidden p-3">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-[#FBF8F2]">
              {mainImage ? (
                <img
                  src={mainImage}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#FBF8F2] to-[#EAE0CF] text-[#24533F]/50">
                  <Leaf className="h-12 w-12 stroke-[1.3]" />
                </div>
              )}
            </div>

            {resolvedImages.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
                {resolvedImages.map((url, idx) => (
                  <button
                    key={url + idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      selectedImageIdx === idx
                        ? 'border-[#C9A35A]'
                        : 'border-transparent opacity-70'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`${product.name} ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Pricing Module */}
          <section className="hayye-card p-5 space-y-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#24533F]">
                {product.category_name && <span>{product.category_name}</span>}
                {product.category_name && product.badge && <span aria-hidden="true">·</span>}
                {product.badge && (
                  <span className="font-semibold text-[#B98E45]">{product.badge}</span>
                )}
                {product.sku && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>SKU {product.sku}</span>
                  </>
                )}
              </div>

              <h1 className="mt-1 font-serif-display text-3xl font-semibold leading-tight text-[#163A2B]">
                {product.name}
              </h1>
            </div>

            <div className="flex items-end justify-between gap-4 border-t border-[#163A2B]/10 pt-4">
              <div>
                {product.is_professional_price && (
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-xs text-[#24533F]/70 line-through tabular-nums">
                      {formatBRL(product.public_price)}
                    </span>
                    <span className="text-xs font-semibold text-[#24533F]">
                      · Preço profissional
                    </span>
                  </div>
                )}
                <p className="text-2xl font-bold text-[#163A2B] tabular-nums">
                  {formatBRL(product.effective_price)}
                </p>
              </div>

              <p
                className={`text-xs font-medium tabular-nums ${
                  product.stock > 0 ? 'text-[#24533F]' : 'text-rose-800'
                }`}
              >
                {product.stock > 0 ? `${product.stock} em estoque` : 'Indisponível'}
              </p>
            </div>

            {/* Quantity + Add to cart */}
            <div className="flex items-center gap-3 pt-1">
              <div className="flex h-12 items-center rounded-2xl border border-[#163A2B]/15 bg-[#FBF8F2] px-1">
                <button
                  type="button"
                  disabled={qty <= 1 || product.stock <= 0}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#163A2B] disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold text-[#163A2B] tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  disabled={qty >= product.stock || product.stock <= 0}
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  aria-label="Aumentar quantidade"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[#163A2B] disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleAdd}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-[#163A2B] px-4 text-sm font-semibold text-[#FBF8F2] shadow-sm transition hover:bg-[#24533F] active:scale-[0.98] disabled:bg-[#163A2B]/30"
              >
                <ShoppingBag className="h-4 w-4" />
                {product.stock > 0 ? 'Adicionar ao carrinho' : 'Esgotado'}
              </button>
            </div>
          </section>

          {/* Description, Ingredients, Usage */}
          {product.description && (
            <section className="hayye-card p-5 space-y-2">
              <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                Sobre o produto
              </h2>
              <p className="text-sm leading-relaxed text-[#24533F] whitespace-pre-line">
                {product.description}
              </p>
            </section>
          )}

          {product.ingredients && (
            <section className="hayye-card p-5 space-y-2">
              <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                Composição
              </h2>
              <p className="text-sm leading-relaxed text-[#24533F] whitespace-pre-line">
                {product.ingredients}
              </p>
            </section>
          )}

          {product.usage_info && (
            <section className="hayye-card p-5 space-y-2">
              <h2 className="font-serif-display text-xl font-semibold text-[#163A2B]">
                Modo de uso oficial
              </h2>
              <p className="text-sm leading-relaxed text-[#24533F] whitespace-pre-line">
                {product.usage_info}
              </p>
            </section>
          )}

          {/* Mandatory fixed notice */}
          <div className="flex items-start gap-3 rounded-[20px] border border-[#C9A35A]/40 bg-[#F6EFE3] p-4 text-xs text-[#163A2B]">
            <Info className="h-4 w-4 shrink-0 text-[#B98E45] mt-0.5" />
            <p className="font-medium leading-relaxed">
              Este produto não substitui orientação profissional.
            </p>
          </div>
        </div>
      )}
    </AppShell>
  );
}
