export interface Medicamento {
  id_producto: number;
  nombre_medicamento: string;
  forma_farmaceutica: string;
  concentracion: string;
  presentacion: string;
}

export interface InventarioItem {
  id_inventario: number;
  id_producto: number;
  stock: number;
  Catalogo: Medicamento;
}

export interface Farmacia {
  id_farmacia: number;
  nombre_farmacia: string;
  direccion: string;
  telefono: string;
  email: string;
}
