import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  HeartHandshake,
  Home,
  LayoutGrid,
  Share2,
  ShoppingBag,
  X,
  CheckCheck,
} from 'lucide-react';
import { useCart } from '@/src/hooks/useCart';
import { useNotifications } from '@/src/hooks/useNotifications';
import { formatDateTimeBR } from '@/src/lib/format';
import { HayyeLogo } from './BotanicalDecor';
import { OfflineBanner } from './OfflineBanner';

interface AppShellProps {
  title?: string;
  showBack?: boolean;
  hideBottomNav?: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/inicio', label: 'Início', icon: Home },
  { to: '/meu-cuidado', label: 'Meu cuidado', icon: HeartHandshake },
  { to: '/loja', label: 'Loja', icon: ShoppingBag },
  { to: '/indicacoes', label: 'Indicações', icon: Share2 },
  { to: '/mais', label: 'Mais', icon: LayoutGrid },
];

export function AppShell({
  title,
  showBack = false,
  hideBottomNav = false,
  children,
}: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { totalCount } = useCart();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
      <div className="relative flex min-h-dvh w-full max-w-[480px] flex-col bg-[#FBF8F2] shadow-[0_0_50px_rgba(22,58,43,0.10)]">
        {/* Sticky Top Header (56px) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[#163A2B]/8 bg-[#FBF8F2]/95 px-4 backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            {showBack ? (
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Voltar"
                className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full text-[#163A2B] hover:bg-[#F6EFE3] transition"
              >
                <ChevronLeft className="h-5 w-5 stroke-[1.7]" />
              </button>
            ) : null}

            {title ? (
              <h1 className="font-serif-display text-xl font-semibold text-[#163A2B] truncate">
                {title}
              </h1>
            ) : (
              <Link to="/inicio" aria-label="HAYYE Início">
                <HayyeLogo size="sm" />
              </Link>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Notificações"
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-[#163A2B] hover:bg-[#F6EFE3] transition"
            >
              <Bell className="h-5 w-5 stroke-[1.6]" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C9A35A] px-1 text-[10px] font-bold text-[#163A2B] tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <Link
              to="/carrinho"
              aria-label="Carrinho"
              className="relative flex h-11 w-11 items-center justify-center rounded-full text-[#163A2B] hover:bg-[#F6EFE3] transition"
            >
              <ShoppingBag className="h-5 w-5 stroke-[1.6]" />
              {totalCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#163A2B] px-1 text-[10px] font-bold text-[#FBF8F2] tabular-nums">
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <OfflineBanner />

        <main className={`flex-1 px-4 pt-4 ${hideBottomNav ? 'pb-8' : 'pb-24'}`}>
          {children}
        </main>

        {/* Fixed 5-item Bottom Navigation Bar */}
        {!hideBottomNav && (
          <nav
            aria-label="Navegação principal"
            className="fixed bottom-0 left-1/2 z-40 w-full max-w-[480px] -translate-x-1/2 border-t border-[#163A2B]/10 bg-[#FBF8F2]/95 backdrop-blur-md pb-safe"
          >
            <div className="grid h-16 grid-cols-5 items-center px-1">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  location.pathname === item.to ||
                  (item.to === '/loja' && location.pathname.startsWith('/produto/')) ||
                  (item.to === '/mais' &&
                    [
                      '/perfil',
                      '/pedidos',
                      '/rewards',
                      '/academy',
                      '/conteudos',
                      '/assistente',
                      '/hayye-care',
                      '/historias',
                      '/ajuda',
                    ].some((prefix) => location.pathname.startsWith(prefix)));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition ${
                      isActive
                        ? 'text-[#163A2B] font-semibold'
                        : 'text-[#24533F]/70 hover:text-[#163A2B]'
                    }`}
                  >
                    <div className="relative flex items-center justify-center">
                      <Icon
                        className={`h-5 w-5 ${isActive ? 'stroke-[2]' : 'stroke-[1.5]'}`}
                      />
                      {isActive && (
                        <span className="absolute -bottom-1.5 h-1 w-4 rounded-full bg-[#C9A35A]" />
                      )}
                    </div>
                    <span className="mt-1 text-[10px] leading-none whitespace-nowrap">
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>
        )}

        {/* Notifications Drawer */}
        {notifOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs">
            <div className="w-full max-w-[480px] rounded-t-[24px] bg-[#FBF8F2] p-5 shadow-2xl max-h-[80dvh] flex flex-col">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#163A2B]/20" />
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#163A2B]/10">
                <div>
                  <h2 className="font-serif-display text-2xl font-semibold text-[#163A2B]">
                    Notificações
                  </h2>
                  <p className="text-xs text-[#24533F]">
                    {unreadCount > 0
                      ? `${unreadCount} não ${unreadCount === 1 ? 'lida' : 'lidas'}`
                      : 'Tudo em dia'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#F6EFE3] px-3 py-1.5 text-xs font-medium text-[#163A2B]"
                    >
                      <CheckCheck className="h-3.5 w-3.5 text-[#C9A35A]" />
                      Marcar lidas
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Fechar notificações"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#24533F] hover:bg-[#F6EFE3]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 pr-0.5">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center">
                    <Bell className="mx-auto h-8 w-8 text-[#24533F]/40 stroke-[1.4] mb-2" />
                    <p className="text-sm font-medium text-[#163A2B]">
                      Nenhuma notificação ainda
                    </p>
                    <p className="text-xs text-[#24533F] mt-1">
                      Atualizações dos seus pedidos e avisos aparecerão aqui.
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markAsRead(n.id)}
                      className={`w-full text-left rounded-[16px] p-3.5 transition ${
                        n.read_at
                          ? 'bg-[#F6EFE3]/60 text-[#24533F]'
                          : 'bg-[#F6EFE3] text-[#163A2B] ring-1 ring-[#C9A35A]/45'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold">{n.title}</p>
                        {!n.read_at && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#C9A35A]" />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed opacity-90">{n.body}</p>
                      <p className="mt-2 text-[11px] opacity-65 tabular-nums">
                        {formatDateTimeBR(n.created_at)}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
