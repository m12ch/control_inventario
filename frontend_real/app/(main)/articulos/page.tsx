'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { sciApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useFeedback } from '@/context/FeedbackContext';
import { SciArticulo, SciUnidadMedida, SciProveedor } from '@/types/sci';

export default function ArticulosPage() {
  const { user, hasRole } = useAuth();
  const { notify, confirm } = useFeedback();
  const esAdmin = hasRole('ADMINISTRADOR');

  type ArticuloForm = {
    id_articulo: string;
    codigo_interno: string;
    descripcion: string;
    id_unidad: number | null;
    id_proveedor: number | null;
    stock_actual: number;
    stock_minimo: number;
    activo: number;
  };

  const [articulos, setArticulos] = useState<SciArticulo[]>([]);
  const [unidades, setUnidades] = useState<SciUnidadMedida[]>([]);
  const [proveedores, setProveedores] = useState<SciProveedor[]>([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [detalle, setDetalle] = useState<SciArticulo | null>(null);
  const [mode, setMode] = useState<'crear' | 'editar'>('crear');
  const [form, setForm] = useState<ArticuloForm>({
    id_articulo: '',
    codigo_interno: '',
    descripcion: '',
    id_unidad: null,
    id_proveedor: null,
    stock_actual: 0,
    stock_minimo: 0,
    activo: 1,
  });
  const load = useCallback(async () => {
    try {
      const [a, u, p] = await Promise.all([
        sciApi.get('/articulos'),
        sciApi.get('/unidades-medida'),
        sciApi.get('/proveedores'),
      ]);
      setArticulos(a as SciArticulo[]);
      setUnidades(u as SciUnidadMedida[]);
      setProveedores(p as SciProveedor[]);
    } catch (err: any) {
      notify('error', 'No se pudo cargar el catálogo', err.message);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  const abrirCrear = () => {
    setMode('crear');
    setForm({ id_articulo: '', codigo_interno: '', descripcion: '', id_unidad: null, id_proveedor: null, stock_actual: 0, stock_minimo: 0, activo: 1 });
    setDialogVisible(true);
  };

  const abrirEditar = (a: SciArticulo) => {
    if (!esAdmin) return;
    setMode('editar');
    setForm({ ...a, id_articulo: String(a.id_articulo), id_proveedor: a.id_proveedor ?? null });
    setDialogVisible(true);
  };

  const eliminar = async (articulo: SciArticulo) => {
    if (!esAdmin) return;
    const confirmado = await confirm({
      title: 'Eliminar artículo',
      message: `¿Quieres eliminar "${articulo.descripcion}"?`,
      detail: 'Esta acción no se puede deshacer.',
      confirmLabel: 'Sí, eliminar',
      tone: 'danger',
    });
    if (!confirmado) return;
    try {
      await sciApi.del(`/articulos/${articulo.id_articulo}`);
      notify('success', 'Artículo eliminado', 'El registro se eliminó correctamente.');
      await load();
    } catch (err: any) {
      notify('error', 'No se pudo eliminar el artículo', err.message);
    }
  };

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const confirmado = await confirm({
      title: mode === 'crear' ? 'Crear artículo' : 'Guardar cambios',
      message: mode === 'crear' ? '¿Confirmas la creación de este artículo?' : '¿Confirmas los cambios de este artículo?',
      detail: 'Revisa que la información ingresada sea correcta.',
      confirmLabel: mode === 'crear' ? 'Sí, crear' : 'Sí, guardar',
    });
    if (!confirmado) return;
    const body = {
      codigo_interno: form.codigo_interno,
      descripcion: form.descripcion,
      id_unidad: form.id_unidad,
      id_proveedor: form.id_proveedor,
      stock_actual: form.stock_actual,
      stock_minimo: form.stock_minimo,
      activo: form.activo,
    };
    try {
      if (mode === 'crear') {
        await sciApi.post('/articulos', body);
        notify('success', 'Artículo creado', 'El artículo se guardó correctamente.');
      } else {
        await sciApi.put(`/articulos/${form.id_articulo}`, body);
        notify('success', 'Cambios guardados', 'El artículo se actualizó correctamente.');
      }
      setDialogVisible(false);
      await load();
    } catch (err: any) {
      notify('error', 'No se pudo guardar el artículo', err.message);
    }
  };

  return (
    <div className="grid">
      <div className="col-12 mb-4">
        <div className="flex align-items-center justify-content-between">
          <div>
            <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-0 mb-1">Catálogo de Artículos</h1>
            <p className="text-surface-600 dark:text-surface-400">Gestión de artículos de inventario</p>
          </div>
          {esAdmin && (
            <Button label="Nuevo Artículo" icon="pi pi-plus" onClick={abrirCrear} className="p-button-primary p-button-sm" />
          )}
        </div>
      </div>

      <div className="col-12">
        <DataTable value={articulos} rows={10} paginator responsiveLayout="scroll" emptyMessage="Sin registros">
          <Column field="codigo_interno" header="Código" style={{ width: '15%' }} />
          <Column field="descripcion" header="Descripción" style={{ width: '35%' }} />
          <Column field="unidad_medida" header="Unidad" style={{ width: '15%' }} />
          <Column field="proveedor" header="Proveedor" style={{ width: '20%' }} />
          <Column field="stock_actual" header="Stock Actual" style={{ width: '10%', textAlign: 'right' }} />
          <Column field="stock_minimo" header="Mínimo" style={{ width: '10%', textAlign: 'right' }} />
          <Column field="activo" header="Estado" style={{ width: '10%', textAlign: 'center' }} body={(data) => (
            <Tag severity={data.activo ? 'success' : 'danger'} value={data.activo ? 'Activo' : 'Inactivo'} />
          )} />
          <Column header="Acciones" style={{ width: '15%', textAlign: 'center' }} body={(data) => (
            <div className="flex justify-content-center gap-2">
              <Button icon="pi pi-eye" text className="p-button-sm p-button-info" onClick={() => setDetalle(data)} title="Ver detalle" aria-label="Ver detalle" />
              {esAdmin && (
                <Button icon="pi pi-pencil" text className="p-button-sm p-button-info" onClick={() => abrirEditar(data)} title="Editar" />
              )}
              {esAdmin && (
                <Button icon="pi pi-trash" text className="p-button-sm p-button-danger" onClick={() => eliminar(data)} title="Eliminar" />
              )}
            </div>
          )} />
        </DataTable>
      </div>

      {/* Ventana flotante para crear/editar */}
      <Dialog header={mode === 'crear' ? 'Nuevo Artículo' : 'Editar Artículo'} visible={dialogVisible} onHide={() => setDialogVisible(false)} style={{ width: '500px' }} modal>
        <form onSubmit={guardar} className="flex flex-column gap-3">
          <div className="field">
            <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Código interno <span className="text-red-500">*</span></label>
            <InputText value={form.codigo_interno} onChange={(e) => setForm({ ...form, codigo_interno: e.target.value })} required />
          </div>
          <div className="field">
            <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Descripción <span className="text-red-500">*</span></label>
            <InputText value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} required />
          </div>
          <div className="grid">
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Unidad de medida <span className="text-red-500">*</span></label>
                <Dropdown options={unidades.map((u) => ({ label: `${u.nombre} (${u.abreviatura})`, value: u.id_unidad }))} value={form.id_unidad} onChange={(e) => setForm({ ...form, id_unidad: e.value })} optionLabel="label" optionValue="value" placeholder="Seleccione" required />
              </div>
            </div>
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Proveedor</label>
                <Dropdown options={proveedores.map((p) => ({ label: p.razon_social, value: p.id_proveedor }))} value={form.id_proveedor} onChange={(e) => setForm({ ...form, id_proveedor: e.value })} optionLabel="label" optionValue="value" placeholder="Ninguno" />
              </div>
            </div>
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Stock Actual</label>
                <InputNumber value={form.stock_actual} onValueChange={(e) => setForm({ ...form, stock_actual: e.value ?? 0 })} min={0} minFractionDigits={0} maxFractionDigits={2} />
              </div>
            </div>
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Stock Mínimo</label>
                <InputNumber value={form.stock_minimo} onValueChange={(e) => setForm({ ...form, stock_minimo: e.value ?? 0 })} min={0} minFractionDigits={0} maxFractionDigits={2} />
              </div>
            </div>
            <div className="col-12 md:col-6">
              <div className="field">
                <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Estado</label>
                <Dropdown options={[{ label: 'Activo', value: 1 }, { label: 'Inactivo', value: 0 }]} value={form.activo} onChange={(e) => setForm({ ...form, activo: e.value as number })} optionLabel="label" optionValue="value" />
              </div>
            </div>
          </div>
          <div className="flex justify-content-end gap-2 mt-4">
            <Button label="Cancelar" type="button" onClick={() => setDialogVisible(false)} text className="p-button-text" />
            <Button label={mode === 'crear' ? 'Crear artículo' : 'Guardar cambios'} icon="pi pi-check" type="submit" className="p-button-primary" />
          </div>
        </form>
      </Dialog>

      <Dialog header="Detalle de Artículo" visible={!!detalle} onHide={() => setDetalle(null)} style={{ width: '520px' }} modal>
        {detalle && (
          <div className="flex flex-column gap-2">
            <div><strong>Código:</strong> {detalle.codigo_interno}</div>
            <div><strong>Descripción:</strong> {detalle.descripcion}</div>
            <div><strong>Unidad:</strong> {detalle.unidad_medida || '-'}</div>
            <div><strong>Proveedor:</strong> {detalle.proveedor || '-'}</div>
            <div><strong>Stock actual:</strong> {detalle.stock_actual}</div>
            <div><strong>Stock mínimo:</strong> {detalle.stock_minimo}</div>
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
