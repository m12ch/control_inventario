'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { Tag } from 'primereact/tag';
import { sciApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useFeedback } from '@/context/FeedbackContext';
import { SciMovimiento, SciArticulo, SciProyecto } from '@/types/sci';

type DetalleForm = {
  id_articulo: string;
  cantidad: string;
  costo_unitario: string;
  observacion: string;
};

export default function MovimientosPage() {
  const { user, hasRole } = useAuth();
  const { notify, confirm } = useFeedback();
  const puedeRegistrar = hasRole('ADMINISTRADOR') || hasRole('ALMACENERO');

  const [movimientos, setMovimientos] = useState<SciMovimiento[]>([]);
  const [articulos, setArticulos] = useState<SciArticulo[]>([]);
  const [proyectos, setProyectos] = useState<SciProyecto[]>([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [movimientoDetalle, setMovimientoDetalle] = useState<SciMovimiento | null>(null);

  const [form, setForm] = useState({ tipo: 'ENTRADA', id_proyecto: '', referencia: '', observacion: '' });
  const [detalles, setDetalles] = useState<DetalleForm[]>([]);

  const load = useCallback(async () => {
    try {
      const [m, a, p] = await Promise.all([
        sciApi.get('/movimientos'),
        sciApi.get('/articulos'),
        sciApi.get('/proyectos'),
      ]);
      setMovimientos(m as SciMovimiento[]);
      setArticulos(a as SciArticulo[]);
      setProyectos(p as SciProyecto[]);
    } catch (err: any) {
      notify('error', 'No se pudieron cargar los movimientos', err.message);
    }
  }, [notify]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!puedeRegistrar) {
      notify('info', 'Modo de consulta', `Tu rol (${user?.rol}) no permite registrar movimientos.`);
    }
  }, [notify, puedeRegistrar, user?.rol]);

  const fmtDate = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const agregarDetalle = () => setDetalles([...detalles, { id_articulo: '', cantidad: '', costo_unitario: '', observacion: '' }]);
  const quitarDetalle = (i: number) => setDetalles(detalles.filter((_, idx) => idx !== i));

  const abrirNuevo = () => {
    setForm({ tipo: 'ENTRADA', id_proyecto: '', referencia: '', observacion: '' });
    setDetalles([]);
    setDialogVisible(true);
  };

  const guardarMovimiento = async (e: React.FormEvent) => {
    e.preventDefault();
    const filas = detalles.filter((d) => d.id_articulo && d.cantidad !== '');
    if (filas.length === 0) {
      notify('warn', 'Falta el detalle del movimiento', 'Agrega al menos un artículo antes de continuar.');
      return;
    }
    const body = {
      tipo: form.tipo,
      id_usuario: user?.id ?? 1,
      id_proyecto: form.id_proyecto ? parseInt(form.id_proyecto) : null,
      referencia: form.referencia || null,
      observacion: form.observacion || null,
      detalles: filas.map((d) => ({
        id_articulo: parseInt(d.id_articulo),
        cantidad: parseFloat(d.cantidad) || 0,
        costo_unitario: parseFloat(d.costo_unitario) || 0,
        observacion: d.observacion || null,
      })),
    };
    const confirmado = await confirm({
      title: 'Registrar movimiento',
      message: '¿Confirmas el registro de este movimiento?',
      detail: 'Al continuar, el stock de los artículos se actualizará.',
      confirmLabel: 'Sí, registrar',
    });
    if (!confirmado) return;
    try {
      await sciApi.post('/movimientos', body);
      notify('success', 'Movimiento registrado', 'El movimiento se guardó y el stock se actualizó correctamente.');
      setDialogVisible(false);
      await load();
    } catch (err: any) {
      notify('error', 'No se pudo registrar el movimiento', err.message);
    }
  };

  const verDetalle = async (id: number) => {
    try {
      const m = await sciApi.get(`/movimientos/${id}`) as SciMovimiento;
      setMovimientoDetalle(m);
    } catch (err: any) {
      notify('error', 'No se pudo cargar el detalle', err.message);
    }
  };

  return (
    <>
      <div className="grid">
        <div className="col-12 mb-4">
          <div className="flex align-items-center justify-content-between">
            <div>
              <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-0 mb-1">Movimientos de Inventario</h1>
              <p className="text-surface-600 dark:text-surface-400">Registro de entradas, salidas y ajustes</p>
            </div>
            {puedeRegistrar && (
              <Button label="Nuevo Movimiento" icon="pi pi-plus" onClick={abrirNuevo} className="p-button-primary p-button-sm" />
            )}
          </div>
        </div>
        {puedeRegistrar && (
          <div className="col-12">
            <Dialog header="Registrar Movimiento" visible={dialogVisible} onHide={() => setDialogVisible(false)} style={{ width: '700px' }} modal>
              <form onSubmit={guardarMovimiento} className="flex flex-column gap-3">
                <div className="grid">
                  <div className="col-12 md:col-6">
                    <div className="field">
                      <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Tipo <span className="text-red-500">*</span></label>
                      <Dropdown
                        options={[
                          { label: 'ENTRADA', value: 'ENTRADA' },
                          { label: 'SALIDA', value: 'SALIDA' },
                          { label: 'AJUSTE', value: 'AJUSTE' },
                        ]}
                        value={form.tipo}
                        onChange={(e) => setForm({ ...form, tipo: e.value as string })}
                        required
                      />
                    </div>
                  </div>
                  <div className="col-12 md:col-6">
                    <div className="field">
                      <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Proyecto</label>
                      <Dropdown
                        options={proyectos.map((p) => ({ label: `${p.codigo} - ${p.nombre}`, value: String(p.id_proyecto) }))}
                        value={form.id_proyecto ? String(form.id_proyecto) : ''}
                        onChange={(e) => setForm({ ...form, id_proyecto: e.value })}
                        optionLabel="label"
                        optionValue="value"
                        placeholder="Ninguno"
                      />
                    </div>
                  </div>
                  <div className="col-12 md:col-6">
                    <div className="field">
                      <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Referencia</label>
                      <InputText value={form.referencia} onChange={(e) => setForm({ ...form, referencia: e.target.value })} placeholder="Ej. ING-0001" />
                    </div>
                  </div>
                  <div className="col-12 md:col-6">
                    <div className="field">
                      <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Observación</label>
                      <InputText value={form.observacion} onChange={(e) => setForm({ ...form, observacion: e.target.value })} />
                    </div>
                  </div>
                </div>

                <h5 className="mt-4 mb-2">Detalles del Movimiento</h5>
                <div>
                  {detalles.map((d, i) => (
                    <div key={i} className="flex gap-2 align-items-end mb-2">
                      <Dropdown
                        style={{ flex: 1, minWidth: '220px' }}
                        options={articulos.map((a) => ({ label: `${a.codigo_interno} - ${a.descripcion}`, value: String(a.id_articulo) }))}
                        value={d.id_articulo ? String(d.id_articulo) : ''}
                        onChange={(e) => {
                          const copia = [...detalles];
                          copia[i] = { ...copia[i], id_articulo: e.value ? String(e.value) : '' };
                          setDetalles(copia);
                        }}
                        optionLabel="label"
                        optionValue="value"
                        placeholder="Artículo"
                      />
                      <InputNumber
                        value={d.cantidad === '' ? null : Number(d.cantidad)}
                        onValueChange={(e) => {
                          const copia = [...detalles];
                          copia[i] = { ...copia[i], cantidad: e.value == null ? '' : String(e.value) };
                          setDetalles(copia);
                        }}
                        minFractionDigits={0}
                        maxFractionDigits={2}
                        placeholder="Cantidad"
                        inputStyle={{ width: '110px' }}
                      />
                      <InputNumber
                        value={d.costo_unitario === '' ? null : Number(d.costo_unitario)}
                        onValueChange={(e) => {
                          const copia = [...detalles];
                          copia[i] = { ...copia[i], costo_unitario: e.value == null ? '' : String(e.value) };
                          setDetalles(copia);
                        }}
                        min={0}
                        minFractionDigits={0}
                        maxFractionDigits={2}
                        placeholder="Costo/u"
                        inputStyle={{ width: '110px' }}
                      />
                      <InputText style={{ flex: 1, minWidth: '150px' }} value={d.observacion} onChange={(e) => {
                        const copia = [...detalles];
                        copia[i] = { ...copia[i], observacion: e.target.value };
                        setDetalles(copia);
                      }} placeholder="Obs." />
                      <Button type="button" icon="pi pi-times" text className="p-button-danger p-button-sm" onClick={() => quitarDetalle(i)} title="Quitar" />
                    </div>
                  ))}
                  <Button type="button" label="+ Agregar Artículo" icon="pi pi-plus" text onClick={agregarDetalle} className="mt-2 p-button-text" />
                </div>

                <div className="flex justify-content-end gap-2 mt-4">
                  <Button label="Cancelar" type="button" onClick={() => setDialogVisible(false)} text className="p-button-text" />
                  <Button label="Registrar movimiento" icon="pi pi-check" type="submit" className="p-button-primary" />
                </div>
              </form>
            </Dialog>
          </div>
        )}

        <div className="col-12">
          <DataTable value={movimientos} rows={10} paginator responsiveLayout="scroll" emptyMessage="Sin registros">
            <Column field="fecha_movimiento" header="Fecha" style={{ width: '20%' }} body={(data) => fmtDate(data.fecha_movimiento)} />
            <Column field="tipo" header="Tipo" style={{ width: '12%' }} body={(data) => (
              <Tag severity={data.tipo === 'ENTRADA' ? 'success' : data.tipo === 'SALIDA' ? 'danger' : 'warning'} value={data.tipo} />
            )} />
            <Column field="referencia" header="Referencia" style={{ width: '15%' }} />
            <Column field="nombre_usuario" header="Usuario" style={{ width: '18%' }} />
            <Column field="proyecto" header="Proyecto" style={{ width: '15%' }} />
            <Column field="estado" header="Estado" style={{ width: '12%' }} body={(data) => (
              <Tag severity={data.estado === 'REGISTRADO' ? 'success' : 'danger'} value={data.estado} />
            )} />
            <Column header="Ver Detalle" style={{ width: '12%', textAlign: 'center' }} body={(data) => (
              <Button icon="pi pi-eye" text className="p-button-sm p-button-info" onClick={() => verDetalle(data.id_movimiento)} title="Detalle" />
            )} />
          </DataTable>
        </div>

        <Dialog header="Detalle del Movimiento" visible={!!movimientoDetalle} onHide={() => setMovimientoDetalle(null)} style={{ width: '600px' }} modal>
          {movimientoDetalle && (
            <>
              <div className="mb-4">
                <p><strong>Nro:</strong> {movimientoDetalle.id_movimiento}</p>
                <p><strong>Tipo:</strong> {movimientoDetalle.tipo}</p>
                <p><strong>Fecha:</strong> {fmtDate(movimientoDetalle.fecha_movimiento)}</p>
                <p><strong>Usuario:</strong> {movimientoDetalle.nombre_usuario}</p>
                <p><strong>Proyecto:</strong> {movimientoDetalle.proyecto || '-'}</p>
                <p><strong>Referencia:</strong> {movimientoDetalle.referencia || '-'}</p>
                <p><strong>Observación:</strong> {movimientoDetalle.observacion || '-'}</p>
                <p><strong>Estado:</strong> {movimientoDetalle.estado}</p>
              </div>
              <DataTable value={movimientoDetalle.detalles} responsiveLayout="scroll">
                <Column field="articulo" header="Artículo" style={{ width: '35%' }} />
                <Column field="cantidad" header="Cantidad" style={{ width: '15%', textAlign: 'right' }} />
                <Column field="costo_unitario" header="Costo/u" style={{ width: '15%', textAlign: 'right' }} />
                <Column header="Subtotal" style={{ width: '15%', textAlign: 'right' }} body={(d) => (Number(d.cantidad) * Number(d.costo_unitario)).toFixed(2)} />
                <Column field="observacion" header="Obs." style={{ width: '20%' }} />
              </DataTable>
              <div className="mt-3 text-right font-bold">
                Total: {(movimientoDetalle.detalles?.reduce((s, d) => s + Number(d.cantidad) * Number(d.costo_unitario), 0) ?? 0).toFixed(2)}
              </div>
            </>
          )}
          <div className="flex justify-content-end mt-3">
            <Button label="Cerrar" onClick={() => setMovimientoDetalle(null)} className="p-button-primary" />
          </div>
        </Dialog>
      </div>
    </>
  );
}
