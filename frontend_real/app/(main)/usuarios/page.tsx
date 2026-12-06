'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { sciApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useFeedback } from '@/context/FeedbackContext';

export default function UsuariosPage() {
  const { hasRole } = useAuth();
  const { notify, confirm } = useFeedback();
  const esAdmin = hasRole('ADMINISTRADOR');

  const [rows, setRows] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [detalle, setDetalle] = useState<any | null>(null);
  const [mode, setMode] = useState<'crear' | 'editar'>('crear');
  const [form, setForm] = useState({ id_usuario: '', nombre_completo: '', nombre_usuario: '', password: '', correo: '', id_rol: '', activo: 1 });

  const load = useCallback(async () => {
    try {
      const [r, ro] = await Promise.all([sciApi.get('/usuarios'), sciApi.get('/roles')]);
      setRows(r);
      setRoles(ro);
    } catch (err: any) {
      notify('error', 'No se pudo cargar usuarios', err.message);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const abrirCrear = () => { setMode('crear'); setForm({ id_usuario: '', nombre_completo: '', nombre_usuario: '', password: '', correo: '', id_rol: '', activo: 1 }); setDialogVisible(true); };
  const abrirEditar = (r: any) => { if (!esAdmin) return; setMode('editar'); setForm({ ...r, password: '' }); setDialogVisible(true); };
  const eliminar = async (id: number) => {
    if (!esAdmin) return;
    const confirmado = await confirm({
      title: 'Eliminar usuario',
      message: '¿Quieres eliminar este usuario?',
      detail: 'Esta acción no se puede deshacer.',
      confirmLabel: 'Sí, eliminar',
      tone: 'danger',
    });
    if (!confirmado) return;
    try {
      await sciApi.del(`/usuarios/${id}`);
      notify('success', 'Usuario eliminado', 'El usuario se eliminó correctamente.');
      await load();
    } catch (err: any) { notify('error', 'No se pudo eliminar el usuario', err.message); }
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const confirmado = await confirm({
      title: mode === 'crear' ? 'Crear usuario' : 'Guardar cambios',
      message: mode === 'crear' ? '¿Confirmas la creación de este usuario?' : '¿Confirmas los cambios de este usuario?',
      detail: 'Revisa que la información ingresada sea correcta.',
      confirmLabel: mode === 'crear' ? 'Sí, crear' : 'Sí, guardar',
    });
    if (!confirmado) return;
    try {
      if (mode === 'crear') {
        const { password, ...resto } = form as any;
        await sciApi.post('/usuarios', { ...resto, password_hash: password });
        notify('success', 'Usuario creado', 'El usuario se creó correctamente.');
      } else {
        await sciApi.put(`/usuarios/${form.id_usuario}`, form);
        notify('success', 'Cambios guardados', 'El usuario se actualizó correctamente.');
      }
      setDialogVisible(false);
      await load();
    } catch (err: any) { notify('error', 'No se pudo guardar el usuario', err.message); }
  };

  return (
    <div className="grid">
      <div className="col-12 mb-4">
        <div className="flex align-items-center justify-content-between">
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-0">Usuarios</h1>
          {esAdmin && <Button label="Nuevo" icon="pi pi-plus" onClick={abrirCrear} className="p-button-primary p-button-sm" />}
        </div>
      </div>
      <div className="col-12">
        <DataTable value={rows} rows={10} paginator responsiveLayout="scroll" emptyMessage="Sin registros">
          <Column field="nombre_completo" header="Nombre Completo" />
          <Column field="nombre_usuario" header="Usuario" />
          <Column field="correo" header="Correo" />
          <Column field="rol" header="Rol" />
          <Column field="activo" header="Estado" body={(d) => <Tag severity={d.activo ? 'success' : 'danger'} value={d.activo ? 'Activo' : 'Inactivo'} />} />
          <Column header="Acciones" body={(d) => (
            <div className="flex justify-content-center gap-2">
              <Button icon="pi pi-eye" text className="p-button-sm p-button-info" onClick={() => setDetalle(d)} title="Ver detalle" aria-label="Ver detalle" />
              {esAdmin && <Button icon="pi pi-pencil" text className="p-button-sm p-button-info" onClick={() => abrirEditar(d)} />}
              {esAdmin && <Button icon="pi pi-trash" text className="p-button-sm p-button-danger" onClick={() => eliminar(d.id_usuario)} />}
            </div>
          )} />
        </DataTable>
      </div>

      <Dialog header={mode === 'crear' ? 'Nuevo Usuario' : 'Editar Usuario'} visible={dialogVisible} onHide={() => setDialogVisible(false)} style={{ width: '480px' }} modal>
        <form onSubmit={guardar} className="flex flex-column gap-3">
          <div className="field"><label className="block font-medium mb-1">Nombre Completo <span className="text-red-500">*</span></label><InputText value={form.nombre_completo} onChange={(e) => setForm({ ...form, nombre_completo: e.target.value })} required /></div>
          <div className="field"><label className="block font-medium mb-1">Nombre de Usuario <span className="text-red-500">*</span></label><InputText value={form.nombre_usuario} onChange={(e) => setForm({ ...form, nombre_usuario: e.target.value })} required /></div>
          {mode === 'crear' && (
            <div className="field"><label className="block font-medium mb-1">Contraseña <span className="text-red-500">*</span></label><InputText type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={8} required /><small className="text-500">Debe tener al menos 8 caracteres.</small></div>
          )}
          <div className="field"><label className="block font-medium mb-1">Correo</label><InputText value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} /></div>
          <div className="field"><label className="block font-medium mb-1">Rol <span className="text-red-500">*</span></label><Dropdown options={roles.map((r) => ({ label: r.nombre, value: r.id_rol }))} value={form.id_rol} onChange={(e) => setForm({ ...form, id_rol: e.value })} optionLabel="label" optionValue="value" required /></div>
          <div className="field"><label className="block font-medium mb-1">Activo</label><Dropdown options={[{ label: 'Sí', value: 1 }, { label: 'No', value: 0 }]} value={form.activo} onChange={(e) => setForm({ ...form, activo: e.value as number })} optionLabel="label" optionValue="value" /></div>
          <div className="flex justify-content-end gap-2 mt-4">
            <Button label="Cancelar" type="button" onClick={() => setDialogVisible(false)} text className="p-button-text" />
            <Button label={mode === 'crear' ? 'Crear usuario' : 'Guardar cambios'} icon="pi pi-check" type="submit" className="p-button-primary" />
          </div>
        </form>
      </Dialog>
      <Dialog header="Detalle de Usuario" visible={!!detalle} onHide={() => setDetalle(null)} style={{ width: '460px' }} modal>
        {detalle && (
          <div className="flex flex-column gap-2">
            <div><strong>Nombre completo:</strong> {detalle.nombre_completo}</div>
            <div><strong>Usuario:</strong> {detalle.nombre_usuario}</div>
            <div><strong>Correo:</strong> {detalle.correo || '-'}</div>
            <div><strong>Rol:</strong> {detalle.rol || '-'}</div>
            <div><strong>Estado:</strong> {detalle.activo ? 'Activo' : 'Inactivo'}</div>
          </div>
        )}
        <div className="flex justify-content-end mt-4">
          <Button label="Cerrar" icon="pi pi-times" onClick={() => setDetalle(null)} />
        </div>
      </Dialog>
    </div>
  );
}
