import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/src/hooks/useAuth';
import { HayyeLogo } from './BotanicalDecor';

export function ProtectedRoute() {
  const { session, loading, isRecoveryMode } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-dvh bg-[#EFE8DB] flex justify-center">
        <div className="w-full max-w-[480px] min-h-dvh bg-[#FBF8F2] flex flex-col items-center justify-center p-6">
          <HayyeLogo size="lg" />
          <p className="mt-3 text-xs text-[#24533F] tracking-wide">
            Preparando seu espaço...
          </p>
        </div>
      </div>
    );
  }

  if (isRecoveryMode && location.pathname !== '/nova-senha') {
    return <Navigate to="/nova-senha" replace />;
  }

  if (!session) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
