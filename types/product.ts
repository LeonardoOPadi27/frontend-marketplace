export interface Category {
  id: number;
  nombre: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: number;
  nombre: string;
  precio: number | string;
  descripcion?: string | null;
  CategoryId?: number | null;
  ImageUrl?: string | null;
  category?: Pick<Category, "id" | "nombre"> | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
