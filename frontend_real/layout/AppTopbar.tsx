/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { classNames } from 'primereact/utils';
import React, { forwardRef, useContext, useImperativeHandle, useRef, useState } from 'react';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { AppTopbarRef } from '@/types';
import { LayoutContext } from './context/layoutcontext';
import { useAuth } from '@/context/AuthContext';
import { sciApi } from '@/services/api';
import { useFeedback } from '@/context/FeedbackContext';

const AppTopbar = forwardRef<AppTopbarRef>((props, ref) => {
    const { layoutConfig, layoutState, onMenuToggle, showProfileSidebar } = useContext(LayoutContext);
    const { user, token, login, logout } = useAuth();
    const { notify, confirm } = useFeedback();
    const menubuttonRef = useRef(null);
    const topbarmenuRef = useRef(null);
    const topbarmenubuttonRef = useRef(null);
    const overlayRef = useRef<OverlayPanel>(null);

    const [perfilVisible, setPerfilVisible] = useState(false);
    const [perfilCargando, setPerfilCargando] = useState(false);
    const [cerrandoSesion, setCerrandoSesion] = useState(false);
    const [perfil, setPerfil] = useState({ nombre_completo: '', nombre_usuario: '', correo: '' });
    const [passwordForm, setPasswordForm] = useState({ actual: '', nueva: '', confirmacion: '' });

    useImperativeHandle(ref, () => ({
        menubutton: menubuttonRef.current,
        topbarmenu: topbarmenuRef.current,
        topbarmenubutton: topbarmenubuttonRef.current,
    }));

    const abrirPerfil = async () => {
        overlayRef.current?.hide();
        setCerrandoSesion(false);
        setPasswordForm({ actual: '', nueva: '', confirmacion: '' });
        setPerfilCargando(true);
        setPerfilVisible(true);
        try {
            const data = (await sciApi.get('/auth/me')) as any;
            const u = data.user || data;
            setPerfil({
                nombre_completo: u.nombre_completo || '',
                nombre_usuario: u.nombre_usuario || '',
                correo: u.correo || '',
            });
        } catch (err: any) {
            notify('error', 'No se pudo cargar el perfil', err.message);
        } finally {
            setPerfilCargando(false);
        }
    };

    const guardarPerfil = async (e: React.FormEvent) => {
        e.preventDefault();
        if (cerrandoSesion) return;
        setPerfilCargando(true);
        try {
            const me = (await sciApi.get('/auth/me')) as any;
            const actual = me.user || me;
            const body = {
                nombre_completo: perfil.nombre_completo,
                nombre_usuario: perfil.nombre_usuario,
                correo: perfil.correo || null,
                id_rol: actual.id_rol,
                activo: actual.activo,
            };
            await sciApi.put(`/usuarios/${actual.id_usuario ?? user?.id}`, body);
            login(token as string, { ...(user as any), ...body, id: actual.id_usuario ?? user?.id });
            notify('success', 'Perfil actualizado', 'Los datos se guardaron correctamente.');
            setPerfilVisible(false);
        } catch (err: any) {
            notify('error', 'No se pudo actualizar el perfil', err.message);
        } finally {
            setPerfilCargando(false);
        }
    };

    const cambiarPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (cerrandoSesion) return;
        if (passwordForm.nueva.length < 8) {
            notify('warn', 'Contraseña demasiado corta', 'La nueva contraseña debe tener al menos 8 caracteres.');
            return;
        }
        if (passwordForm.nueva !== passwordForm.confirmacion) {
            notify('error', 'Las contraseñas no coinciden', 'Confirma nuevamente la contraseña nueva.');
            return;
        }
        const confirmado = await confirm({
            title: 'Cambiar contraseña',
            message: '¿Confirmas el cambio de contraseña?',
            detail: 'Después de guardar, se cerrará tu sesión y tendrás que ingresar con la nueva contraseña.',
            confirmLabel: 'Sí, cambiar contraseña',
        });
        if (!confirmado) return;
        if (!user?.id) {
            notify('error', 'No se pudo cambiar la contraseña', 'No se pudo identificar al usuario actual.');
            return;
        }

        setPerfilCargando(true);
        let cambioConfirmado = false;
        try {
            await sciApi.put(`/usuarios/${user.id}/password`, {
                password_actual: passwordForm.actual,
                password: passwordForm.nueva,
            });
            cambioConfirmado = true;
            setPasswordForm({ actual: '', nueva: '', confirmacion: '' });
            notify('success', 'Contraseña cambiada', 'La sesión se cerrará en unos segundos.');
            setCerrandoSesion(true);
            window.setTimeout(() => logout(), 2200);
        } catch (err: any) {
            notify('error', 'No se pudo cambiar la contraseña', err.message);
        } finally {
            if (!cambioConfirmado) setPerfilCargando(false);
        }
    };

    return (
        <div className="layout-topbar">
            <Link href="/" className="layout-topbar-logo">
                <i className="pi pi-box text-primary text-xl mr-2" />
                <span className="font-bold text-surface-900 dark:text-surface-0">SCI · Inventario Global</span>
            </Link>

            <button ref={menubuttonRef} type="button" className="p-link layout-menu-button layout-topbar-button" onClick={onMenuToggle}>
                <i className="pi pi-bars" />
            </button>

            <button ref={topbarmenubuttonRef} type="button" className="p-link layout-topbar-menu-button layout-topbar-button hidden md:hidden" onClick={showProfileSidebar}>
                <i className="pi pi-ellipsis-v" />
            </button>

            <div ref={topbarmenuRef} className={classNames('layout-topbar-menu', { 'layout-topbar-menu-mobile-active': layoutState.profileSidebarVisible })}>
                <button
                    type="button"
                    className="p-link layout-topbar-button profile-trigger"
                    onClick={(e) => overlayRef.current?.toggle(e)}
                    title="Mi cuenta"
                    aria-label="Mi cuenta"
                >
                    <Avatar
                        image={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.nombre_completo || user?.nombre_usuario || '')}&background=00bb7e&color=fff&size=128`}
                        shape="circle"
                        size="large"
                    />
                </button>
                <OverlayPanel ref={overlayRef} className="profile-menu" style={{ width: '260px' }}>
                    <div className="flex flex-column">
                        <div className="px-3 py-2 border-bottom-1 surface-border">
                            <div className="font-bold text-surface-900 dark:text-surface-0 line-height-3">{user?.nombre_completo}</div>
                            <div className="text-sm text-surface-500 mt-1">
                                <i className="pi pi-id-card mr-1" />
                                {user?.rol}
                            </div>
                        </div>
                        <Button
                            label="Editar perfil"
                            icon="pi pi-user-edit"
                            text
                            className="p-button-text justify-content-start profile-option"
                            onClick={abrirPerfil}
                        />
                        <Button
                            label="Salir del sistema"
                            icon="pi pi-sign-out"
                            text
                            severity="danger"
                            className="p-button-text justify-content-start profile-option"
                            onClick={(e) => {
                                e.preventDefault();
                                overlayRef.current?.hide();
                                logout();
                            }}
                        />
                    </div>
                </OverlayPanel>
                <button type="button" className="p-link layout-topbar-button" onClick={abrirPerfil}>
                    <i className="pi pi-user-edit"></i>
                    <span>Editar perfil</span>
                </button>
                <button type="button" className="p-link layout-topbar-button" onClick={(e) => { e.preventDefault(); logout(); }}>
                    <i className="pi pi-sign-out"></i>
                    <span>Salir del sistema</span>
                </button>
            </div>

            <Dialog
                header="Editar perfil"
                visible={perfilVisible}
                onHide={() => setPerfilVisible(false)}
                style={{ width: '440px' }}
                modal
            >
                <form onSubmit={guardarPerfil} className="flex flex-column gap-3">
                    <div className="field">
                        <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Nombre completo <span className="text-red-500">*</span></label>
                        <InputText value={perfil.nombre_completo} onChange={(e) => setPerfil({ ...perfil, nombre_completo: e.target.value })} required disabled={cerrandoSesion} />
                    </div>
                    <div className="field">
                        <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Nombre de usuario <span className="text-red-500">*</span></label>
                        <InputText value={perfil.nombre_usuario} onChange={(e) => setPerfil({ ...perfil, nombre_usuario: e.target.value })} required disabled={cerrandoSesion} />
                    </div>
                    <div className="field">
                        <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Correo</label>
                        <InputText value={perfil.correo} onChange={(e) => setPerfil({ ...perfil, correo: e.target.value })} disabled={cerrandoSesion} />
                    </div>
                    <div className="flex justify-content-end gap-2 mt-2">
                        <Button label="Cancelar" type="button" text className="p-button-text" onClick={() => setPerfilVisible(false)} disabled={cerrandoSesion} />
                        <Button label="Guardar perfil" type="submit" className="p-button-primary" loading={perfilCargando && !cerrandoSesion} disabled={perfilCargando || cerrandoSesion} />
                    </div>
                </form>
                <div className="border-top-1 surface-border mt-4 pt-3">
                    <h5 className="mt-0 mb-3">Cambiar contraseña</h5>
                    <form onSubmit={cambiarPassword} className="flex flex-column gap-3">
                        <div className="field">
                            <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Contraseña actual <span className="text-red-500">*</span></label>
                            <InputText type="password" autoComplete="current-password" value={passwordForm.actual} onChange={(e) => setPasswordForm({ ...passwordForm, actual: e.target.value })} required disabled={cerrandoSesion} />
                        </div>
                        <div className="field">
                            <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Nueva contraseña <span className="text-red-500">*</span></label>
                            <InputText type="password" autoComplete="new-password" value={passwordForm.nueva} onChange={(e) => setPasswordForm({ ...passwordForm, nueva: e.target.value })} minLength={8} required disabled={cerrandoSesion} />
                            <small className="text-500">Debe tener al menos 8 caracteres.</small>
                        </div>
                        <div className="field">
                            <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Confirmar nueva contraseña <span className="text-red-500">*</span></label>
                            <InputText type="password" autoComplete="new-password" value={passwordForm.confirmacion} onChange={(e) => setPasswordForm({ ...passwordForm, confirmacion: e.target.value })} minLength={8} required disabled={cerrandoSesion} />
                        </div>
                        <div className="flex justify-content-end">
                            <Button label="Cambiar contraseña" icon="pi pi-key" type="submit" className="p-button-warning" loading={perfilCargando && !cerrandoSesion} disabled={perfilCargando || cerrandoSesion} />
                        </div>
                    </form>
                </div>
            </Dialog>
        </div>
    );
});

AppTopbar.displayName = 'AppTopbar';

export default AppTopbar;