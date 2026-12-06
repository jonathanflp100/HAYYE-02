import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Copy, Package, Truck } from 'lucide-react';
import { supabase } from '@/src/lib/supabase';
import { formatBRL, formatDateTimeBR, ORDER_STATUS_META } from '@/src/lib/format';
import { useAuth } from '@/src/hooks/useAuth';
import { useToast } from '@/src/hooks/useToast';
import type { Order, OrderStatus } from '@/src/types';
import { AppShell } from '@/src/components/AppShell';
import { EmptyState, ErrorState, ListSkeleton } from '@/src/components/StateBlocks';

export function OrdersPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!supabase || !user?.id) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(
          `
          id, number, user_id, status, subtotal, discount, shipping, total, price_tier, address, tracking_code, created_at,
          order_items ( order_id, product_name, qty, unit_price, line_total ),
          order_status_history ( order_id, from_status, to_status, changed_at )
        `
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      const rows = (data as Order[]) ?? [];
      setOrders(rows);
      if (rows.length > 0 && !expandedId) {
        setExpandedId(rows[0].id);
      }
    } catch {
      setErrorMsg('Não foi possível carregar seus pedidos.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const copyTracking = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Código de rastreio copiado!');
    } catch {
      toast.info(code);
    }
  };

  return (
    <AppShell title="Meus pedidos" showBack>
      {loading ? (
        <ListSkeleton count={3} />
      ) : errorMsg ? (
        <ErrorState message={errorMsg} onRetry={loadOrders} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6 stroke-[1.5]" />}
          title="Nenhum pedido realizado"
          description="Quando você finalizar uma compra, poderá acompanhar todo o processo aqui."
          action={
            <Link
              to="/loja"
              className="inline-flex rounded-xl bg-[#163A2B] px-5 py-3 text-xs font-semibold text-[#FBF8F2]"
            >
              Conhecer a loja
            </Link>
          }
        />
      ) : (
        <div className="space-y-3.5">
          {orders.map((order) => {
            const meta =
              ORDER_STATUS_META[order.status as OrderStatus] ??
              ORDER_STATUS_META.pagamento_pendente;
            const isExpanded = expandedId === order.id;
            const timeline = [...(order.order_status_history ?? [])].sort(
              (a, b) => new Date(a.changed_at).getTime() - new Date(b.changed_at).getTime()
            );

            return (
              <article key={order.id} className="hayye-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif-display text-xl font-semibold text-[#163A2B] tabular-nums">
                        Pedido #{order.number}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-[11px] font-semibold ${meta.bgClass} ${meta.textClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                        {meta.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#24533F] tabular-nums">
                      {formatDateTimeBR(order.created_at)} ·{' '}
                      <strong className="text-[#163A2B]">{formatBRL(order.total)}</strong>
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-[#24533F]" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#24533F]" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-[#163A2B]/10 px-4 pb-4 pt-3 space-y-4">
                    {/* Tracking code */}
                    {order.tracking_code && (
                      <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FBF8F2] px-3.5 py-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <Truck className="h-4 w-4 shrink-0 text-[#C9A35A]" />
                          <div className="min-w-0">
                            <p className="text-[11px] text-[#24533F]">Código de rastreio</p>
                            <p className="text-xs font-semibold text-[#163A2B] truncate tabular-nums">
                              {order.tracking_code}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyTracking(order.tracking_code!)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#F6EFE3] px-2.5 py-1.5 text-[11px] font-semibold text-[#163A2B]"
                        >
                          <Copy className="h-3 w-3" />
                          Copiar
                        </button>
                      </div>
                    )}

                    {/* Items */}
                    {order.order_items && order.order_items.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-[#163A2B]">Itens</p>
                        {order.order_items.map((item, idx) => (
                          <div
                            key={`${item.product_name}-${idx}`}
                            className="flex items-center justify-between text-xs text-[#24533F]"
                          >
                            <span>
                              {item.qty}x {item.product_name}
                            </span>
                            <span className="font-medium text-[#163A2B] tabular-nums">
                              {formatBRL(item.line_total)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Totals */}
                    <div className="space-y-1 border-t border-[#163A2B]/10 pt-2.5 text-xs">
                      <div className="flex justify-between text-[#24533F]">
                        <span>Subtotal</span>
                        <span className="tabular-nums">{formatBRL(order.subtotal)}</span>
                      </div>
                      {order.discount > 0 && (
                        <div className="flex justify-between text-emerald-800">
                          <span>Desconto</span>
                          <span className="tabular-nums">- {formatBRL(order.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#24533F]">
                        <span>Frete</span>
                        <span className="tabular-nums">{formatBRL(order.shipping)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-[#163A2B] pt-1">
                        <span>Total</span>
                        <span className="tabular-nums">{formatBRL(order.total)}</span>
                      </div>
                    </div>

                    {/* Timeline */}
                    <div className="border-t border-[#163A2B]/10 pt-3">
                      <p className="text-xs font-semibold text-[#163A2B] mb-2.5">
                        Linha do tempo
                      </p>
                      {timeline.length === 0 ? (
                        <p className="text-xs text-[#24533F]">
                          Status atual: {meta.label}
                        </p>
                      ) : (
                        <ol className="space-y-2.5">
                          {timeline.map((step, idx) => {
                            const stepMeta =
                              ORDER_STATUS_META[step.to_status as OrderStatus] ??
                              ORDER_STATUS_META.pagamento_pendente;
                            return (
                              <li key={idx} className="flex items-start gap-2.5 text-xs">
                                <span
                                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${stepMeta.dotClass}`}
                                />
                                <div>
                                  <p className="font-medium text-[#163A2B]">{stepMeta.label}</p>
                                  <p className="text-[11px] text-[#24533F]/80 tabular-nums">
                                    {formatDateTimeBR(step.changed_at)}
                                  </p>
                                </div>
                              </li>
                            );
                          })}
                        </ol>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
