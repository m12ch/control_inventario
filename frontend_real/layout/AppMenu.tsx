/* eslint-disable @next/next/no-img-element */

import React, { useContext } from 'react';
import AppMenuitem from './AppMenuitem';
import { LayoutContext } from './context/layoutcontext';
import { MenuProvider } from './context/menucontext';
import Link from 'next/link';
import { AppMenuItem } from '@/types';
import { useAuth } from '@/context/AuthContext';

const MENU_ITEMS: AppMenuItem[] = [
    {
        label: 'Inicio',
        icon: 'pi pi-fw pi-home',
        items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', to: '/' }]
    },
    {
        label: 'Inventario',
        icon: 'pi pi-fw pi-box',
        items: [
            { label: 'Artículos', icon: 'pi pi-fw pi-box', to: '/articulos' },
            { label: 'Movimientos', icon: 'pi pi-fw pi-arrows-h', to: '/movimientos' },
        ]
    },
    {
        label: 'Reportes',
        icon: 'pi pi-fw pi-chart-bar',
        to: '/reportes',
        items: [{ label: 'Movimientos por Fecha', icon: 'pi pi-fw pi-calendar', to: '/reportes' }]
    },
    {
        label: 'Personal',
        icon: 'pi pi-fw pi-users',
        items: [{ label: 'Historial Personal', icon: 'pi pi-fw pi-id-card', to: '/historial-personal' }]
    },
    {
        label: 'Catálogos',
        icon: 'pi pi-fw pi-database',
        items: [
            { label: 'Unidades de Medida', icon: 'pi pi-fw pi-sliders-h', to: '/unidades-medida' },
            { label: 'Proveedores', icon: 'pi pi-fw pi-truck', to: '/proveedores' },
            { label: 'Proyectos', icon: 'pi pi-fw pi-building', to: '/proyectos' },
            { label: 'Usuarios', icon: 'pi pi-fw pi-user', to: '/usuarios' },
        ]
    },
];

const ROLES_POR_ITEM: Record<string, string[]> = {
    'Dashboard': ['ADMINISTRADOR', 'ALMACENERO', 'SUPERVISOR'],
    'Artículos': ['ADMINISTRADOR', 'ALMACENERO', 'SUPERVISOR'],
    'Movimientos': ['ADMINISTRADOR', 'ALMACENERO', 'SUPERVISOR'],
    'Movimientos por Fecha': ['ADMINISTRADOR', 'SUPERVISOR'],
    'Historial Personal': ['ADMINISTRADOR', 'ALMACENERO', 'SUPERVISOR'],
    'Unidades de Medida': ['ADMINISTRADOR'],
    'Proveedores': ['ADMINISTRADOR'],
    'Proyectos': ['ADMINISTRADOR'],
    'Usuarios': ['ADMINISTRADOR'],
};

export function AppMenu() {
    const { layoutConfig } = useContext(LayoutContext);
    const { user, hasAnyRole } = useAuth();

    const model = MENU_ITEMS.map((grupo) => {
        const items = grupo.items?.filter((item) => {
            const rolesPermitidos = ROLES_POR_ITEM[item.label] || [];
            return rolesPermitidos.length === 0 || hasAnyRole(rolesPermitidos);
        }) || [];
        return items.length > 0 ? { ...grupo, items } : null;
    }).filter(Boolean) as AppMenuItem[];

    return (
        <MenuProvider>
            <ul className="layout-menu">
                {model.map((item, i) => {
                    return !item?.seperator ? <AppMenuitem item={item} root={true} index={i} key={item.label} /> : <li className="menu-separator"></li>;
                })}
                <div className="mt-6 p-3 text-surface-600 dark:text-surface-400 text-sm text-center border-top surface-border">
                    <div className="font-medium">{user?.nombre_usuario}</div>
                    <div className="text-xs opacity-70">{user?.rol}</div>
                </div>
            </ul>
        </MenuProvider>
    );
}

export default AppMenu;
