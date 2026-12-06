'use client';

import React, { useEffect, useState } from 'react';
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
import { SciHistorialPersonal } from '@/types/sci';

export default function HistorialPersonalPage() {
  const { user, hasRole } = useAuth();
  const { notify, confirm } = useFeedback();
  const esAdmin = hasRole('ADMINISTRADOR');

  type HistorialForm = {
    id_personal: string;
    nombres: string;
    apellidos: string;
    cargo: string;
    fecha_ingreso: string;
    estado_laboral: string;
    rol_propiedad: string;
    fecha_sucesion: string | null;
    observaciones: string | null;
  };

  const [registros, setRegistros] = useState<SciHistorialPersonal[]>([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [detalle, setDetalle] = useState<SciHistorialPersonal | null>(null);
  const [mode, setMode] = useState<'crear' | 'editar'>('crear');
  const [form, setForm] = useState<HistorialForm>({
    id_personal: '',
    nombres: '',
    apellidos: '',
    cargo: '',
    fecha_ingreso: '',
    estado_laboral: 'ACTIVO',
    rol_propiedad: '',
    fecha_sucesion: null,
    observaciones: '',
  });
  const load = async () => {
    try {
      const data = await sciApi.get('/historial-personal');
      setRegistros(data as SciHistorialPersonal[]);
    } catch (err: any) {
      notify('error', 'No se pudo cargar el historial', err.message);
    }
  };

  useEffect(() => { load(); }, []);

  const fmtDate = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const abrirCrear = () => {
    if (!esAdmin) return;
    setMode('crear');
    setForm({ id_personal: '', nombres: '', apellidos: '', cargo: '', fecha_ingreso: '', estado_laboral: 'ACTIVO', rol_propiedad: '', fecha_sucesion: '', observaciones: '' });
    setDialogVisible(true);
  };

  const abrirEditar = (r: SciHistorialPersonal) => {
    if (!esAdmin) return;
    setMode('editar');
    setForm({ ...r, id_personal: String(r.id_personal), rol_propiedad: r.rol_propiedad || '' });
    setDialogVisible(true);
  };

  const eliminar = async (id: number) => {
    if (!esAdmin) return;
    const confirmado = await confirm({
      title: 'Eliminar registro de personal',
      message: '¿Quieres eliminar este registro?',
      detail: 'Esta acción no se puede deshacer.',
      confirmLabel: 'Sí, eliminar',
      tone: 'danger',
    });
    if (!confirmado) return;
    try {
      await sciApi.del(`/historial-personal/${id}`);
      notify('success', 'Registro eliminado', 'El registro de personal se eliminó correctamente.');
      await load();
    } catch (err: any) {
      notify('error', 'No se pudo eliminar el registro', err.message);
    }
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const confirmado = await confirm({
      title: mode === 'crear' ? 'Crear registro' : 'Guardar cambios',
      message: mode === 'crear' ? '¿Confirmas la creación de este registro de personal?' : '¿Confirmas los cambios de este registro?',
      detail: 'Revisa que la información ingresada sea correcta.',
      confirmLabel: mode === 'crear' ? 'Sí, crear' : 'Sí, guardar',
    });
    if (!confirmado) return;
    const body = {
      nombres: form.nombres,
      apellidos: form.apellidos,
      cargo: form.cargo,
      fecha_ingreso: form.fecha_ingreso,
      estado_laboral: form.estado_laboral,
      rol_propiedad: form.rol_propiedad || null,
      fecha_sucesion: form.fecha_sucesion || null,
      observaciones: form.observaciones || null,
    };
    try {
      if (mode === 'crear') {
        await sciApi.post('/historial-personal', body);
        notify('success', 'Registro creado', 'El registro de personal se guardó correctamente.');
      } else {
        await sciApi.put(`/historial-personal/${form.id_personal}`, body);
        notify('success', 'Cambios guardados', 'El registro de personal se actualizó correctamente.');
      }
      setDialogVisible(false);
      await load();
    } catch (err: any) {
      notify('error', 'No se pudo guardar el registro', err.message);
    }
  };

  return (
    <div className="grid">
      <div className="col-12 mb-4">
        <div className="flex align-items-center justify-content-between">
          <div>
            <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-0 mb-1">Historial de Personal</h1>
            <p className="text-surface-600 dark:text-surface-400">Registro de trabajadores y su historial laboral</p>
          </div>
          {esAdmin && (
            <Button label="Nuevo Registro" icon="pi pi-plus" onClick={abrirCrear} className="p-button-primary p-button-sm" />
          )}
        </div>
      </div>

      <div className="col-12">
        <DataTable value={registros} rows={10} paginator responsiveLayout="scroll" emptyMessage="Sin registros">
          <Column field="nombres" header="Nombres" style={{ width: '18%' }} />
          <Column field="apellidos" header="Apellidos" style={{ width: '18%' }} />
          <Column field="cargo" header="Cargo" style={{ width: '20%' }} />
          <Column field="fecha_ingreso" header="Fecha Ingreso" style={{ width: '15%', textAlign: 'center' }} body={(data) => fmtDate(data.fecha_ingreso)} />
          <Column field="estado_laboral" header="Estado Laboral" style={{ width: '15%', textAlign: 'center' }} body={(data) => (
            <Tag severity={data.estado_laboral === 'ACTIVO' ? 'success' : 'danger'} value={data.estado_laboral} />
          )} />
          <Column field="rol_propiedad" header="Rol Propiedad" style={{ width: '14%', textAlign: 'center' }} />
          <Column field="fecha_sucesion" header="Fecha Sucesión" style={{ width: '14%', textAlign: 'center' }} body={(data) => fmtDate(data.fecha_sucesion)} />
          <Column header="Acciones" style={{ width: '12%', textAlign: 'center' }} body={(data) => (
            <div className="flex justify-content-center gap-2">
              <Button icon="pi pi-eye" text className="p-button-sm p-button-info" onClick={() => setDetalle(data)} title="Ver detalle" aria-label="Ver detalle" />
              {esAdmin && (
                <Button icon="pi pi-pencil" text className="p-button-sm p-button-info" onClick={() => abrirEditar(data)} title="Editar" />
              )}
              {esAdmin && (
                <Button icon="pi pi-trash" text className="p-button-sm p-button-danger" onClick={() => eliminar(data.id_personal)} title="Eliminar" />
              )}
            </div>
          )} />
        </DataTable>
      </div>

      {/* Ventana flotante */}
      <Dialog header={mode === 'crear' ? 'Nuevo Registro de Personal' : 'Editar Registro'} visible={dialogVisible} onHide={() => setDialogVisible(false)} style={{ width: '500px' }} modal>
        <form onSubmit={guardar} className="flex flex-column gap-3">
          <div className="field">
            <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Nombres <span className="text-red-500">*</span></label>
            <InputText value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} required />
          </div>
          <div className="field">
            <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Apellidos <span className="text-red-500">*</span></label>
            <InputText value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} required />
          </div>
          <div className="field">
            <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Cargo <span className="text-red-500">*</span></label>
            <InputText value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value })} required />
          </div>
          <div className="grid">
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Fecha Ingreso <span className="text-red-500">*</span></label>
                <InputText type="date" value={form.fecha_ingreso} onChange={(e) => setForm({ ...form, fecha_ingreso: e.target.value })} required />
              </div>
            </div>
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Estado Laboral <span className="text-red-500">*</span></label>
                <Dropdown options={[{ label: 'ACTIVO', value: 'ACTIVO' }, { label: 'FALLECIDO', value: 'FALLECIDO' }, { label: 'RETIRADO', value: 'RETIRADO' }]} value={form.estado_laboral} onChange={(e) => setForm({ ...form, estado_laboral: e.value as string })} required />
              </div>
            </div>
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Rol Propiedad</label>
                <Dropdown options={[{ label: 'PROPIETARIO_ANTERIOR', value: 'PROPIETARIO_ANTERIOR' }, { label: 'PROPIETARIO_ACTUAL', value: 'PROPIETARIO_ACTUAL' }]} value={form.rol_propiedad} onChange={(e) => setForm({ ...form, rol_propiedad: e.value as string })} placeholder="Ninguno" />
              </div>
            </div>
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Fecha Sucesión</label>
                <InputText type="date" value={form.fecha_sucesion ?? ''} onChange={(e) => setForm({ ...form, fecha_sucesion: e.target.value })} />
              </div>
            </div>
            <div className="col-12">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Observaciones</label>
                <InputText value={form.observaciones ?? ''} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} />
              </div>
            </div>
          </div>
          <div className="flex justify-content-end gap-2 mt-4">
            <Button label="Cancelar" type="button" onClick={() => setDialogVisible(false)} text className="p-button-text" />
            <Button label={mode === 'crear' ? 'Crear registro' : 'Guardar cambios'} icon="pi pi-check" type="submit" className="p-button-primary" />
          </div>
        </form>
      </Dialog>

      <Dialog header="Detalle de Personal" visible={!!detalle} onHide={() => setDetalle(null)} style={{ width: '500px' }} modal>
        {detalle && (
          <div className="flex flex-column gap-2">
            <div><strong>Nombre:</strong> {detalle.nombres} {detalle.apellidos}</div>
            <div><strong>Cargo:</strong> {detalle.cargo}</div>
            <div><strong>Fecha de ingreso:</strong> {fmtDate(detalle.fecha_ingreso)}</div>
            <div><strong>Estado laboral:</strong> {detalle.estado_laboral}</div>
            <div><strong>Rol de propiedad:</strong> {detalle.rol_propiedad || '-'}</div>
            <div><strong>Fecha de sucesión:</strong> {fmtDate(detalle.fecha_sucesion)}</div>
            <div><strong>Observaciones:</strong> {detalle.observaciones || '-'}</div>
          </div>
        )}
        <div className="flex justify-content-end mt-4">
          <Button label="Cerrar" icon="pi pi-times" onClick={() => setDetalle(null)} />
        </div>
      </Dialog>
    </div>
  );
}
