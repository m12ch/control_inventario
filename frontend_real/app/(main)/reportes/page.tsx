'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { sciApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useFeedback } from '@/context/FeedbackContext';

export default function ReportesPage() {
  const { user, hasAnyRole } = useAuth();
  const { notify } = useFeedback();
  const puedeVerReportes = hasAnyRole(['ADMINISTRADOR', 'SUPERVISOR']);

  const [inicio, setInicio] = useState('');
  const [fin, setFin] = useState('');
  const [rows, setRows] = useState<any[]>([]);
  const [resumenTipos, setResumenTipos] = useState<any[]>([]);

  const cargarResumenTipos = useCallback(async () => {
    try {
      const data = await sciApi.get('/reportes/resumen-tipos');
      setResumenTipos(data);
    } catch (err: any) {
      notify('error', 'No se pudo cargar el resumen', err.message);
    }
  }, [notify]);

  useEffect(() => {
    const hoy = new Date();
    const finStr = hoy.toISOString().split('T')[0];
    const inicioStr = new Date(hoy);
    inicioStr.setDate(hoy.getDate() - 30);
    setInicio(inicioStr.toISOString().split('T')[0]);
    setFin(finStr);
    if (puedeVerReportes) cargarResumenTipos();
  }, [cargarResumenTipos, puedeVerReportes]);

  const consultar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inicio || !fin) {
      notify('warn', 'Faltan fechas', 'Selecciona ambas fechas para consultar el reporte.');
      return;
    }
    try {
      const data = await sciApi.get(`/reportes/movimientos-por-fecha?inicio=${inicio}&fin=${fin}`);
      setRows(data);
    } catch (err: any) {
      notify('error', 'No se pudo consultar el reporte', err.message);
    }
  };

  const fmtDate = (iso: string | null) => {
    if (!iso) return '-';
    return new Date(iso).toLocaleString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  if (!puedeVerReportes) {
    return (
      <div className="flex justify-content-center align-items-center min-h-[400px]">
        <Card>
          <h3>Acceso Denegado</h3>
          <p>Su rol ({user?.rol}) no tiene permiso para ver reportes.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid">
      <div className="col-12 mb-4">
        <div className="flex align-items-center justify-content-between">
          <div>
            <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-0 mb-1">Reportes de Movimientos</h1>
            <p className="text-surface-600 dark:text-surface-400">Consulta de movimientos por rango de fechas</p>
          </div>
        </div>
      </div>

      <div className="col-12 md:col-6 mb-4">
        <Card>
          <form onSubmit={consultar} className="flex flex-column gap-3">
            <div className="field">
              <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Fecha Desde</label>
              <InputText type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} required />
            </div>
            <div className="field">
              <label className="block text-surface-700 dark:text-surface-200 font-medium mb-1">Fecha Hasta</label>
              <InputText type="date" value={fin} onChange={(e) => setFin(e.target.value)} required />
            </div>
            <Button type="submit" label="Consultar" className="p-button-primary" />
          </form>
        </Card>
      </div>

      <div className="col-12 md:col-6 mb-4">
        <Card>
          <h5>Resultado</h5>
          <DataTable value={rows} rows={10} paginator responsiveLayout="scroll" emptyMessage="Sin registros">
            <Column field="id_movimiento" header="Nro." style={{ width: '10%', textAlign: 'center' }} />
            <Column field="tipo" header="Tipo" style={{ width: '12%' }} body={(r) => (
              <Tag severity={r.tipo === 'ENTRADA' ? 'success' : r.tipo === 'SALIDA' ? 'danger' : 'warning'} value={r.tipo} />
            )} />
            <Column field="fecha_movimiento" header="Fecha" style={{ width: '20%' }} body={(r) => fmtDate(r.fecha_movimiento)} />
            <Column field="referencia" header="Referencia" style={{ width: '15%' }} />
            <Column field="nombre_usuario" header="Usuario" style={{ width: '18%' }} />
            <Column field="proyecto" header="Proyecto" style={{ width: '17%' }} />
            <Column field="estado" header="Estado" style={{ width: '12%' }} body={(r) => (
              <Tag severity={r.estado === 'REGISTRADO' ? 'success' : 'danger'} value={r.estado} />
            )} />
          </DataTable>
          <p className="mt-3 text-surface-600 dark:text-surface-400">Se encontraron {rows.length} movimiento(s)</p>
        </Card>
      </div>

      <div className="col-12 mb-4">
        <Card>
          <h5>Resumen por Tipo de Movimiento</h5>
          <DataTable value={resumenTipos} responsiveLayout="scroll" emptyMessage="Sin datos">
            <Column field="tipo" header="Tipo" />
            <Column field="cantidad" header="Cantidad" style={{ textAlign: 'right' }} />
            <Column field="registrados" header="Registrados" style={{ textAlign: 'right' }} />
          </DataTable>
        </Card>
      </div>
    </div>
  );
}
