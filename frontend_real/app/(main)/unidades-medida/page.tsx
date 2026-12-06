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

export default function UnidadesMedidaPage() {
  const { hasRole } = useAuth();
  const { notify, confirm } = useFeedback();
  const esAdmin = hasRole('ADMINISTRADOR');

  const [rows, setRows] = useState<any[]>([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [detalle, setDetalle] = useState<any | null>(null);
  const [mode, setMode] = useState<'crear' | 'editar'>('crear');
  const [form, setForm] = useState({ id_unidad: '', nombre: '', abreviatura: '', activo: 1 });

  const load = useCallback(async () => {
    try {
      const data = await sciApi.get('/unidades-medida');
      setRows(data);
    } catch (err: any) {
      notify('error', 'No se pudo cargar unidades de medida', err.message);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const abrirCrear = () => { setMode('crear'); setForm({ id_unidad: '', nombre: '', abreviatura: '', activo: 1 }); setDialogVisible(true); };
  const abrirEditar = (r: any) => { if (!esAdmin) return; setMode('editar'); setForm({ ...r }); setDialogVisible(true); };
  const eliminar = async (id: number) => {
    if (!esAdmin) return;
    const confirmado = await confirm({
      title: 'Eliminar unidad de medida',
      message: '¿Quieres eliminar esta unidad de medida?',
      detail: 'Esta acción no se puede deshacer.',
      confirmLabel: 'Sí, eliminar',
      tone: 'danger',
    });
    if (!confirmado) return;
    try {
      await sciApi.del(`/unidades-medida/${id}`);
      notify('success', 'Unidad eliminada', 'La unidad de medida se eliminó correctamente.');
      await load();
    } catch (err: any) { notify('error', 'No se pudo eliminar la unidad', err.message); }
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const confirmado = await confirm({
      title: mode === 'crear' ? 'Crear unidad de medida' : 'Guardar cambios',
      message: mode === 'crear' ? '¿Confirmas la creación de esta unidad de medida?' : '¿Confirmas los cambios de esta unidad de medida?',
      detail: 'Revisa que la información ingresada sea correcta.',
      confirmLabel: mode === 'crear' ? 'Sí, crear' : 'Sí, guardar',
    });
    if (!confirmado) return;
    try {
      if (mode === 'crear') await sciApi.post('/unidades-medida', form);
      else await sciApi.put(`/unidades-medida/${form.id_unidad}`, form);
      notify('success', mode === 'crear' ? 'Unidad creada' : 'Cambios guardados', mode === 'crear' ? 'La unidad de medida se creó correctamente.' : 'La unidad de medida se actualizó correctamente.');
      setDialogVisible(false);
      await load();
    } catch (err: any) { notify('error', 'No se pudo guardar la unidad', err.message); }
  };

  return (
    <div className="grid">
      <div className="col-12 mb-4">
        <div className="flex align-items-center justify-content-between">
          <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-0">Unidades de Medida</h1>
          {esAdmin && <Button label="Nuevo" icon="pi pi-plus" onClick={abrirCrear} className="p-button-primary p-button-sm" />}
        </div>
      </div>
      <div className="col-12">
        <DataTable value={rows} rows={10} paginator responsiveLayout="scroll" emptyMessage="Sin registros">
          <Column field="nombre" header="Nombre" />
          <Column field="abreviatura" header="Abreviatura" />
          <Column field="activo" header="Estado" body={(d) => <Tag severity={d.activo ? 'success' : 'danger'} value={d.activo ? 'Activo' : 'Inactivo'} />} />
          <Column header="Acciones" body={(d) => (
            <div className="flex justify-content-center gap-2">
              <Button icon="pi pi-eye" text className="p-button-sm p-button-info" onClick={() => setDetalle(d)} title="Ver detalle" aria-label="Ver detalle" />
              {esAdmin && <Button icon="pi pi-pencil" text className="p-button-sm p-button-info" onClick={() => abrirEditar(d)} />}
              {esAdmin && <Button icon="pi pi-trash" text className="p-button-sm p-button-danger" onClick={() => eliminar(d.id_unidad)} />}
            </div>
          )} />
        </DataTable>
      </div>

      <Dialog header={mode === 'crear' ? 'Nueva Unidad' : 'Editar Unidad'} visible={dialogVisible} onHide={() => setDialogVisible(false)} style={{ width: '450px' }} modal>
        <form onSubmit={guardar} className="flex flex-column gap-3">
          <div className="field"><label className="block font-medium mb-1">Nombre <span className="text-red-500">*</span></label><InputText value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></div>
          <div className="field"><label className="block font-medium mb-1">Abreviatura <span className="text-red-500">*</span></label><InputText value={form.abreviatura} onChange={(e) => setForm({ ...form, abreviatura: e.target.value })} required /></div>
          <div className="field"><label className="block font-medium mb-1">Activo</label><Dropdown options={[{ label: 'Sí', value: 1 }, { label: 'No', value: 0 }]} value={form.activo} onChange={(e) => setForm({ ...form, activo: e.value as number })} optionLabel="label" optionValue="value" /></div>
          <div className="flex justify-content-end gap-2 mt-4">
            <Button label="Cancelar" type="button" onClick={() => setDialogVisible(false)} text className="p-button-text" />
            <Button label={mode === 'crear' ? 'Crear unidad' : 'Guardar cambios'} icon="pi pi-check" type="submit" className="p-button-primary" />
          </div>
        </form>
      </Dialog>
      <Dialog header="Detalle de Unidad de Medida" visible={!!detalle} onHide={() => setDetalle(null)} style={{ width: '420px' }} modal>
        {detalle && (
          <div className="flex flex-column gap-2">
            <div><strong>Nombre:</strong> {detalle.nombre}</div>
            <div><strong>Abreviatura:</strong> {detalle.abreviatura}</div>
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
