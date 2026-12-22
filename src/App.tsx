import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { isSupabaseConfigured } from '@/src/lib/supabase';
import { saveRefCodeToStorage } from '@/src/lib/format';
import { AuthProvider } from '@/src/hooks/useAuth';
import { CartProvider } from '@/src/hooks/useCart';
import { ToastProvider } from '@/src/hooks/useToast';
import { SupabaseMissingScreen } from '@/src/components/SupabaseMissingScreen';
import { ProtectedRoute } from '@/src/components/ProtectedRoute';

import { SplashPage } from '@/src/pages/SplashPage';
import { LoginPage } from '@/src/pages/LoginPage';
import { RegisterPage } from '@/src/pages/RegisterPage';
import { ForgotPasswordPage } from '@/src/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/src/pages/ResetPasswordPage';
import { LegalPage } from '@/src/pages/LegalPage';
import { HomePage } from '@/src/pages/HomePage';
import { StorePage } from '@/src/pages/StorePage';
import { ProductDetailPage } from '@/src/pages/ProductDetailPage';
import { CartPage } from '@/src/pages/CartPage';
import { CheckoutPage } from '@/src/pages/CheckoutPage';
import { OrdersPage } from '@/src/pages/OrdersPage';
import { MorePage } from '@/src/pages/MorePage';
import { ProfilePage } from '@/src/pages/ProfilePage';
import { ComingSoonPage } from '@/src/pages/ComingSoonPage';
import { ReferralsPage } from '@/src/pages/ReferralsPage';
import { RewardsPage } from '@/src/pages/RewardsPage';
import { AcademyPage } from '@/src/pages/AcademyPage';
import { CourseDetailPage } from '@/src/pages/CourseDetailPage';
import { HelpPage } from '@/src/pages/HelpPage';

function ReferralCapture() {
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    if (ref) {
      saveRefCodeToStorage(ref);
    }
  }, [location.search]);

  return null;
}

export default function App() {
  if (!isSupabaseConfigured) {
    return <SupabaseMissingScreen />;
  }

  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <BrowserRouter>
            <ReferralCapture />
            <Routes>
              {/* Rotas públicas */}
              <Route path="/" element={<SplashPage />} />
              <Route path="/entrar" element={<LoginPage />} />
              <Route path="/cadastro" element={<RegisterPage />} />
              <Route path="/recuperar-senha" element={<ForgotPasswordPage />} />
              <Route path="/nova-senha" element={<ResetPasswordPage />} />
              <Route path="/termos" element={<LegalPage type="termos" />} />
              <Route path="/privacidade" element={<LegalPage type="privacidade" />} />
              <Route path="/ajuda-publica" element={<HelpPage isPublic />} />

              {/* Rotas protegidas */}
              <Route element={<ProtectedRoute />}>
                <Route path="/inicio" element={<HomePage />} />
                <Route path="/meu-cuidado" element={<ComingSoonPage section="meu-cuidado" />} />
                <Route path="/loja" element={<StorePage />} />
                <Route path="/produto/:slug" element={<ProductDetailPage />} />
                <Route path="/carrinho" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/pedidos" element={<OrdersPage />} />
                <Route path="/indicacoes" element={<ReferralsPage />} />
                <Route path="/mais" element={<MorePage />} />
                <Route path="/perfil" element={<ProfilePage />} />
                <Route path="/rewards" element={<RewardsPage />} />
                <Route path="/academy" element={<AcademyPage />} />
                <Route path="/academy/:courseId" element={<CourseDetailPage />} />
                <Route path="/conteudos" element={<ComingSoonPage section="conteudos" />} />
                <Route path="/assistente" element={<ComingSoonPage section="assistente" />} />
                <Route path="/hayye-care" element={<ComingSoonPage section="hayye-care" />} />
                <Route path="/historias" element={<ComingSoonPage section="historias" />} />
                <Route path="/ajuda" element={<HelpPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}
