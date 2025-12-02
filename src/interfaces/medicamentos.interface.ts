export interface Medicamento {
  id_producto: number;
  id_medicamento?: number;
  nombre_medicamento: string;
  forma_farmaceutica: string;
  concentracion: string;
  presentacion: string;
  especificaciones?: string;
  indicaciones?: string;
  cantidad?: number;
}
