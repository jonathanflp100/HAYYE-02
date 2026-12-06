import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Search, ShoppingBag, X } from 'lucide-react';
import { getProductImageUrl, supabase } from '@/src/lib/supabase';
import { formatBRL } from '@/src/lib/format';
import { useCart } from '@/src/hooks/useCart';
import { useToast } from '@/src/hooks/useToast';
import type { CatalogProduct, Category } from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { EmptyState, ErrorState, ProductGridSkeleton } from '@/src/components/StateBlocks';

export function StorePage() {
  const { addItem } = useCart();
  const toast = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('categories')
      .select('id, name, slug, sort_order')
      .order('sort_order', { ascending: true })
      .then(({ data }) => {
        if (data) setCategories(data as Category[]);
      });
  }, []);

  const loadCatalog = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabase.rpc('get_catalog', {
        p_category: selectedCategory,
        p_search: debouncedSearch || null,
      });

      if (error) {
        setErrorMsg(error.message || 'Erro ao carregar produtos.');
        return;
      }

      setProducts((data as CatalogProduct[]) ?? []);
    } catch {
      setErrorMsg('Não foi possível carregar o catálogo.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, debouncedSearch]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleBuy = (product: CatalogProduct) => {
    if (product.stock <= 0) return;
    addItem(product.id, 1);
    toast.success(`${product.name} adicionado ao carrinho`);
  };

  return (
    <AppShell title="Loja">
      <div className="space-y-4">
        {/* Search bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#24533F]/70" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Buscar suplementos ou ativos..."
            aria-label="Buscar produtos"
            className="h-12 w-full rounded-2xl border border-[#163A2B]/12 bg-[#F6EFE3] pl-11 pr-10 text-sm text-[#163A2B] placeholder:text-[#24533F]/50 focus:border-[#C9A35A] focus:bg-[#FBF8F2] focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => setSearchInput('')}
              aria-label="Limpar busca"
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-[#24533F] hover:bg-[#163A2B]/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Interactive Category Chips */}
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-0.5">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={`min-h-[38px] shrink-0 rounded-xl px-4 text-xs font-medium whitespace-nowrap transition ${
              selectedCategory === null
                ? 'bg-[#163A2B] text-[#FBF8F2] shadow-xs'
                : 'bg-[#F6EFE3] text-[#24533F] hover:bg-[#163A2B]/10'
            }`}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[38px] shrink-0 rounded-xl px-4 text-xs font-medium whitespace-nowrap transition ${
                selectedCategory === cat.id
                  ? 'bg-[#163A2B] text-[#FBF8F2] shadow-xs'
                  : 'bg-[#F6EFE3] text-[#24533F] hover:bg-[#163A2B]/10'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : errorMsg ? (
          <ErrorState message={errorMsg} onRetry={loadCatalog} />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6 stroke-[1.5]" />}
            title="Nenhum produto encontrado"
            description={
              debouncedSearch || selectedCategory
                ? 'Tente ajustar sua busca ou selecionar outra categoria.'
                : 'O catálogo está sendo atualizado no momento.'
            }
            action={
              (debouncedSearch || selectedCategory) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setSelectedCategory(null);
                  }}
                  className="rounded-xl bg-[#163A2B] px-4 py-2.5 text-xs font-semibold text-[#FBF8F2]"
                >
                  Limpar filtros
                </button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3.5">
            {products.map((product) => {
              const imgUrl = getProductImageUrl(product.images?.[0]);
              const badgeText =
                product.badge ||
                (product.is_new ? 'Lançamento' : product.is_featured ? 'Mais vendido' : null);

              return (
                <article
                  key={product.id}
                  className="hayye-card flex flex-col justify-between overflow-hidden p-3 transition hover:shadow-md"
                >
                  <div>
                    <Link to={`/produto/${product.slug || product.id}`} className="block">
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[14px] bg-[#FBF8F2]">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={product.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FBF8F2] to-[#EAE0CF] text-[#24533F]/50">
                            <Leaf className="h-7 w-7 stroke-[1.4]" />
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="mt-2.5 min-h-[18px]">
                      {badgeText ? (
                        <span className="text-[11px] font-semibold tracking-wide text-[#B98E45]">
                          {badgeText}
                        </span>
                      ) : product.category_name ? (
                        <span className="text-[11px] text-[#24533F]/75">
                          {product.category_name}
                        </span>
                      ) : null}
                    </div>

                    <Link to={`/produto/${product.slug || product.id}`}>
                      <h2 className="mt-0.5 font-serif-display text-lg font-semibold leading-snug text-[#163A2B] line-clamp-2">
                        {product.name}
                      </h2>
                    </Link>
                  </div>

                  <div className="mt-3">
                    {product.is_professional_price && (
                      <div className="mb-0.5 flex flex-col">
                        <span className="text-[11px] text-[#24533F]/65 line-through tabular-nums">
                          {formatBRL(product.public_price)}
                        </span>
                        <span className="text-[11px] font-semibold text-[#24533F]">
                          Preço profissional
                        </span>
                      </div>
                    )}

                    <p className="text-base font-bold text-[#163A2B] tabular-nums">
                      {formatBRL(product.effective_price)}
                    </p>

                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={() => handleBuy(product)}
                      className="mt-2.5 flex h-10 w-full items-center justify-center rounded-xl bg-[#163A2B] text-xs font-semibold text-[#FBF8F2] transition hover:bg-[#24533F] active:scale-[0.98] disabled:bg-[#163A2B]/30"
                    >
                      {product.stock > 0 ? 'Comprar' : 'Esgotado'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
