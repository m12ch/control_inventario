import { Metadata } from 'next';
import Layout from '../../layout/layout';
import AuthGuard from '@/components/AuthGuard';

interface AppLayoutProps {
    children: React.ReactNode;
}

export const metadata: Metadata = {
    title: 'SCI · Sistema de Control de Inventario',
    description: 'Sistema de Control de Inventario (SCI) - Inventario Global',
    robots: { index: false, follow: false },
    viewport: { initialScale: 1, width: 'device-width' },
    icons: {
        icon: '/favicon.ico'
    }
};

export default function AppLayout({ children }: AppLayoutProps) {
    return (
        <AuthGuard>
            <Layout>{children}</Layout>
        </AuthGuard>
    );
}
