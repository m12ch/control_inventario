'use client';

import React, { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function AuthGuard({ children }: { children: ReactNode }) {
    const { isAuthenticated, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !isAuthenticated()) {
            router.replace('/auth/login');
        }
    }, [loading, isAuthenticated, router]);

    if (loading) {
        return (
            <div className="flex justify-content-center align-items-center min-h-screen" style={{ backgroundColor: 'var(--surface-ground)' }}>
                Cargando...
            </div>
        );
    }

    if (!isAuthenticated()) {
        return null;
    }

    return <>{children}</>;
}