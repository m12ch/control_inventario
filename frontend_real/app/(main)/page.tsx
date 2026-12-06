'use client';

import React, { useEffect, useState } from 'react';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { sciApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { SciResumenExistencias, SciArticulo, SciMovimiento } from '@/types/sci';
import { ChartData, ChartOptions } from 'chart.js';

export default function Dashboard() {
    const { user, hasAnyRole } = useAuth();
    const esAdmin = user?.rol === 'ADMINISTRADOR';
    const puedeVerTipos = hasAnyRole(['ADMINISTRADOR', 'SUPERVISOR']);

    const [resumen, setResumen] = useState<SciResumenExistencias | null>(null);
    const [bajoStock, setBajoStock] = useState<SciArticulo[]>([]);
    const [movimientos, setMovimientos] = useState<SciMovimiento[]>([]);
    const [resumenTipos, setResumenTipos] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [r, a, m] = await Promise.all([
                    sciApi.get('/reportes/resumen-existencias'),
                    sciApi.get('/articulos'),
                    sciApi.get('/movimientos'),
                ]);
                setResumen(r as SciResumenExistencias);
                const articulos = a as SciArticulo[];
                setBajoStock(articulos.filter((art) => art.activo && art.stock_actual <= art.stock_minimo));
                setMovimientos(m as SciMovimiento[]);

                if (puedeVerTipos) {
                    try {
                        setResumenTipos((await sciApi.get('/reportes/resumen-tipos')) as any[]);
                    } catch (_) {
                        /* silencioso */
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fmtDate = (iso: string | null) => {
        if (!iso) return '-';
        return new Date(iso).toLocaleDateString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const counts = { ENTRADA: 0, SALIDA: 0, AJUSTE: 0 };
    movimientos.forEach((m) => {
        counts[m.tipo as keyof typeof counts] += 1;
    });

    const chartData: ChartData = {
        labels: ['Entradas', 'Salidas', 'Ajustes'],
        datasets: [
            {
                label: 'Movimientos',
                data: [counts.ENTRADA, counts.SALIDA, counts.AJUSTE],
                backgroundColor: ['#00bb7e', '#f44336', '#ffc107'],
                borderColor: ['#00bb7e', '#f44336', '#ffc107'],
            },
        ],
    };

    const chartOptions: ChartOptions = {
        responsive: true,
        plugins: { legend: { position: 'top' } },
    };

    const tieneStockBajo = (resumen?.bajo_stock ?? 0) > 0;

    if (loading) return <div className="flex justify-content-center align-items-center min-h-[400px]">Cargando...</div>;

    return (
        <div className="grid">
            {/* Header con usuario */}
            <div className="col-12 mb-6">
                <div className="flex align-items-center justify-content-between">
                    <div>
                        <h1 className="text-2xl font-bold text-surface-900 dark:text-surface-0 mb-1">Panel de Control</h1>
                        <div className="flex align-items-center gap-2">
                            <p className="text-surface-600 dark:text-surface-400 mb-0">Bienvenido de vuelta, {user?.nombre_completo}</p>
                            <Tag value={user?.rol} severity="info" />
                        </div>
                    </div>
                    <Avatar
                        image={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.nombre_completo || '')}&background=00bb7e&color=fff`}
                        shape="circle"
                        size="xlarge"
                    />
                </div>
            </div>

            {/* KPIs (varían según rol) */}
            <div className="col-12 lg:col-4 xl:col-3 mb-6">
                <Card className="text-center border-round p-3">
                    <div className="text-500 font-medium mb-1">
                        <i className="pi pi-box mr-1" />
                        Total Artículos
                    </div>
                    <div className="text-2xl font-bold text-surface-900 dark:text-surface-0">{resumen?.total_articulos ?? '-'}</div>
                </Card>
            </div>
            <div className="col-12 lg:col-4 xl:col-3 mb-6">
                <Card className={`text-center border-round p-3 ${tieneStockBajo ? 'bg-red-50' : ''}`}>
                    <div className="text-500 font-medium mb-1">
                        <i className="pi pi-exclamation-triangle mr-1" />
                        Stock Bajo
                    </div>
                    <div className={`text-2xl font-bold ${tieneStockBajo ? 'text-red-600' : 'text-surface-900 dark:text-surface-0'}`}>
                        {resumen?.bajo_stock ?? '-'}
                    </div>
                </Card>
            </div>
            <div className="col-12 lg:col-4 xl:col-3 mb-6">
                <Card className="text-center border-round p-3">
                    <div className="text-500 font-medium mb-1">
                        <i className="pi pi-arrows-h mr-1" />
                        Movimientos
                    </div>
                    <div className="text-2xl font-bold text-surface-900 dark:text-surface-0">{resumen?.total_movimientos ?? '-'}</div>
                </Card>
            </div>
            {esAdmin && (
                <div className="col-12 lg:col-4 xl:col-3 mb-6">
                    <Card className="text-center border-round p-3">
                        <div className="text-500 font-medium mb-1">
                            <i className="pi pi-ban mr-1" />
                            Artículos Inactivos
                        </div>
                        <div className="text-2xl font-bold text-surface-900 dark:text-surface-0">{resumen?.articulos_inactivos ?? '-'}</div>
                    </Card>
                </div>
            )}

            {/* Gráfico y Stock Bajo */}
            <div className="col-12 lg:col-8 xl:col-8 mb-6">
                <Card>
                    <h5 className="mb-4">Movimientos por Tipo</h5>
                    <div className="flex justify-content-center">
                        <Chart type="pie" data={chartData} options={chartOptions} height="300" />
                    </div>
                </Card>
            </div>

            <div className="col-12 lg:col-4 xl:col-4 mb-6">
                <Card>
                    <div className="flex align-items-center justify-content-between mb-4">
                        <h5>Artículos con Stock Bajo</h5>
                        {tieneStockBajo && <Tag severity="warning" value={`${resumen?.bajo_stock} artículos`} />}
                    </div>
                    <DataTable value={bajoStock} rows={5} paginator responsiveLayout="scroll" emptyMessage="No hay artículos con stock bajo">
                        <Column field="codigo_interno" header="Código" style={{ width: '20%' }} />
                        <Column field="descripcion" header="Descripción" style={{ width: '45%' }} />
                        <Column field="stock_actual" header="Actual" style={{ width: '15%', textAlign: 'right' }} />
                        <Column field="stock_minimo" header="Mínimo" style={{ width: '15%', textAlign: 'right' }} />
                    </DataTable>
                </Card>
            </div>

            {/* Resumen por tipo (solo ADMIN y SUPERVISOR) */}
            {puedeVerTipos && resumenTipos.length > 0 && (
                <div className="col-12 mb-6">
                    <Card>
                        <h5 className="mb-4">Resumen por Tipo de Movimiento</h5>
                        <DataTable value={resumenTipos} responsiveLayout="scroll" emptyMessage="Sin datos">
                            <Column field="tipo" header="Tipo" />
                            <Column field="cantidad" header="Cantidad" style={{ textAlign: 'right' }} />
                            <Column field="registrados" header="Registrados" style={{ textAlign: 'right' }} />
                        </DataTable>
                    </Card>
                </div>
            )}

            {/* Movimientos recientes */}
            <div className="col-12 mb-6">
                <Card>
                    <h5 className="mb-4">Movimientos Recientes</h5>
                    <DataTable value={movimientos.slice(0, 5)} rows={5} paginator responsiveLayout="scroll" emptyMessage="Sin movimientos registrados">
                        <Column field="fecha_movimiento" header="Fecha" style={{ width: '20%' }} body={(data) => fmtDate(data.fecha_movimiento)} />
                        <Column field="tipo" header="Tipo" style={{ width: '15%' }} body={(data) => (
                            <Tag severity={data.tipo === 'ENTRADA' ? 'success' : data.tipo === 'SALIDA' ? 'danger' : 'warning'} value={data.tipo} />
                        )} />
                        <Column field="referencia" header="Referencia" style={{ width: '20%' }} />
                        <Column field="nombre_usuario" header="Usuario" style={{ width: '20%' }} />
                        <Column field="estado" header="Estado" style={{ width: '15%' }} body={(data) => (
                            <Tag severity={data.estado === 'REGISTRADO' ? 'success' : 'danger'} value={data.estado} />
                        )} />
                    </DataTable>
                </Card>
            </div>
        </div>
    );
}