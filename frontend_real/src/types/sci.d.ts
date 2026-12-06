export type SciUser = {
  id: number;
  nombre_completo: string;
  nombre_usuario: string;
  correo: string;
  rol: string;
  activo: number;
};

export type SciArticulo = {
  id_articulo: number;
  codigo_interno: string;
  descripcion: string;
  id_unidad: number;
  id_proveedor: number | null;
  stock_actual: number;
  stock_minimo: number;
  activo: number;
  fecha_registro: string;
  unidad_medida?: string;
  proveedor?: string;
};

export type SciUnidadMedida = {
  id_unidad: number;
  nombre: string;
  abreviatura: string;
  activo: number;
};

export type SciProveedor = {
  id_proveedor: number;
  razon_social: string;
  nit: string | null;
  telefono: string | null;
  activo: number;
};

export type SciMovimiento = {
  id_movimiento: number;
  tipo: 'ENTRADA' | 'SALIDA' | 'AJUSTE';
  fecha_movimiento: string;
  referencia: string | null;
  observacion: string | null;
  estado: 'REGISTRADO' | 'ANULADO';
  id_usuario: number;
  id_proyecto: number | null;
  nombre_usuario: string;
  proyecto: string | null;
  detalles: SciDetalleMovimiento[];
};

export type SciDetalleMovimiento = {
  id_detalle: number;
  id_movimiento: number;
  id_articulo: number;
  cantidad: number;
  costo_unitario: number;
  observacion: string | null;
  codigo_interno?: string;
  articulo?: string;
};

export type SciDetalleForm = {
  id_articulo: string;
  cantidad: string;
  costo_unitario: string;
  observacion: string;
};

export type SciProyecto = {
  id_proyecto: number;
  codigo: string;
  nombre: string;
  estado: 'ACTIVO' | 'CERRADO';
};

export type SciHistorialPersonal = {
  id_personal: number;
  nombres: string;
  apellidos: string;
  cargo: string;
  fecha_ingreso: string;
  estado_laboral: 'ACTIVO' | 'FALLECIDO' | 'RETIRADO';
  rol_propiedad: 'PROPIETARIO_ANTERIOR' | 'PROPIETARIO_ACTUAL' | null;
  fecha_sucesion: string | null;
  observaciones: string | null;
};

export type SciResumenExistencias = {
  total_articulos: number;
  bajo_stock: number;
  articulos_inactivos: number;
  total_movimientos: number;
};

export type AuthResponse = {
  token: string;
  user: SciUser;
};

export type SciApiError = {
  error: string;
  detalle?: string;
  rol_actual?: string;
};
