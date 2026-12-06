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

export default function ProveedoresPage() {
  const { hasRole } = useAuth();
  const { notify, confirm } = useFeedback();
  const esAdmin = hasRole('ADMINISTRADOR');

  const [rows, setRows] = useState<any[]>([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [detalle, setDetalle] = useState<any | null>(null);
  const [mode, setMode] = useState<'crear' | 'editar'>('crear');
  const [form, setForm] = useState({ id_proveedor: '', razon_social: '', nit: '', telefono: '', activo: 1 });

  const load = useCallback(async () => {
    try {
      const data = await sciApi.get('/proveedores');
      setRows(data);
    } catch (err: any) {
      notify('error', 'No se pudo cargar proveedores', err.message);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const abrirCrear = () => { setMode('crear'); setForm({ id_proveedor: '', razon_social: '', nit: '', telefono: '', activo: 1 }); setDialogVisible(true); };
  const abrirEditar = (r: any) => { if (!esAdmin) return; setMode('editar'); setForm({ ...r }); setDialogVisible(true); };
  const eliminar = async (id: number) => {
    if (!esAdmin) return;
    const confirmado = await confirm({
      title: 'Eliminar proveedor',
      message: '¿Quieres eliminar este proveedor?',
      detail: 'Esta acción no se puede deshacer.',
      confirmLabel: 'Sí, eliminar',
      tone: 'danger',
    });
    if (!confirmado) return;
    try {
      await sciApi.del(`/proveedores/${id}`);
      notify('success', 'Proveedor eliminado', 'El proveedor se eliminó correctamente.');
      await load();
    } catch (err: any) { notify('error', 'No se pudo eliminar el proveedor', err.message); }
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const confirmado = await confirm({
      title: mode === 'crear' ? 'Crear proveedor' : 'Guardar cambios',
      message: mode === 'crear' ? '¿Confirmas la creación de este proveedor?' : '¿Confirmas los cambios de este proveedor?',
      detail: 'Revisa que la información ingresada sea correcta.',
      confirmLabel: mode === 'crear' ? 'Sí, crear' : 'Sí, guardar',
    });
    if (!confirmado) return;
    try {
      if (mode === 'crear') await sciApi.post('/proveedores', form);
      else await sciApi.put(`/proveedores/${form.id_proveedor}`, form);
      notify('success', mode === 'crear' ? 'Proveedor creado' : 'Cambios guardados', mode === 'crear' ? 'El proveedor se creó correctamente.' : 'El proveedor se actualizó correctamente.');
      setDialogVisible(false);
      await load();
    } catch (err: any) { notify('error', 'No se pudo guardar el proveedor', err.message); }
  };

  return (
    <div className="grid">
      <div className="col-12 mb-4">
        <div className="flex align-items-center justify-content-between">
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-0">Proveedores</h1>
          {esAdmin && <Button label="Nuevo" icon="pi pi-plus" onClick={abrirCrear} className="p-button-primary p-button-sm" />}
        </div>
      </div>
      <div className="col-12">
        <DataTable value={rows} rows={10} paginator responsiveLayout="scroll" emptyMessage="Sin registros">
          <Column field="razon_social" header="Razón Social" />
          <Column field="nit" header="NIT" />
          <Column field="telefono" header="Teléfono" />
          <Column field="activo" header="Estado" body={(d) => <Tag severity={d.activo ? 'success' : 'danger'} value={d.activo ? 'Activo' : 'Inactivo'} />} />
          <Column header="Acciones" body={(d) => (
            <div className="flex justify-content-center gap-2">
              <Button icon="pi pi-eye" text className="p-button-sm p-button-info" onClick={() => setDetalle(d)} title="Ver detalle" aria-label="Ver detalle" />
              {esAdmin && <Button icon="pi pi-pencil" text className="p-button-sm p-button-info" onClick={() => abrirEditar(d)} />}
              {esAdmin && <Button icon="pi pi-trash" text className="p-button-sm p-button-danger" onClick={() => eliminar(d.id_proveedor)} />}
            </div>
          )} />
        </DataTable>
      </div>

      <Dialog header={mode === 'crear' ? 'Nuevo Proveedor' : 'Editar Proveedor'} visible={dialogVisible} onHide={() => setDialogVisible(false)} style={{ width: '450px' }} modal>
        <form onSubmit={guardar} className="flex flex-column gap-3">
          <div className="field"><label className="block font-medium mb-1">Razón Social <span className="text-red-500">*</span></label><InputText value={form.razon_social} onChange={(e) => setForm({ ...form, razon_social: e.target.value })} required /></div>
          <div className="field"><label className="block font-medium mb-1">NIT</label><InputText value={form.nit} onChange={(e) => setForm({ ...form, nit: e.target.value })} /></div>
          <div className="field"><label className="block font-medium mb-1">Teléfono</label><InputText value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
          <div className="field"><label className="block font-medium mb-1">Activo</label><Dropdown options={[{ label: 'Sí', value: 1 }, { label: 'No', value: 0 }]} value={form.activo} onChange={(e) => setForm({ ...form, activo: e.value as number })} optionLabel="label" optionValue="value" /></div>
          <div className="flex justify-content-end gap-2 mt-4">
            <Button label="Cancelar" type="button" onClick={() => setDialogVisible(false)} text className="p-button-text" />
            <Button label={mode === 'crear' ? 'Crear proveedor' : 'Guardar cambios'} icon="pi pi-check" type="submit" className="p-button-primary" />
          </div>
        </form>
      </Dialog>
      <Dialog header="Detalle de Proveedor" visible={!!detalle} onHide={() => setDetalle(null)} style={{ width: '420px' }} modal>
        {detalle && (
          <div className="flex flex-column gap-2">
            <div><strong>Razón social:</strong> {detalle.razon_social}</div>
            <div><strong>NIT:</strong> {detalle.nit || '-'}</div>
            <div><strong>Teléfono:</strong> {detalle.telefono || '-'}</div>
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
