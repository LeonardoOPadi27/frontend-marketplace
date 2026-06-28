"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BROWSER_API_URL as API_URL } from "@/lib/api";
import type { ApiResponse, Category, Product } from "@/types/product";

type ProductForm = {
  nombre: string;
  precio: string;
  descripcion: string;
  CategoryId: string;
  ImageUrl: string;
};

const EMPTY_FORM: ProductForm = {
  nombre: "",
  precio: "",
  descripcion: "",
  CategoryId: "",
  ImageUrl: "",
};

async function requestProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`, {
    cache: "no-store",
  });
  const result: ApiResponse<Product[]> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "No se pudieron cargar los productos");
  }

  return result.data;
}

async function requestCategories(): Promise<Category[]> {
  const response = await fetch(`${API_URL}/categories`, {
    cache: "no-store",
  });
  const result: ApiResponse<Category[]> = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "No se pudieron cargar las categorías");
  }

  return result.data;
}

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState<ProductForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchProducts = useCallback(async () => {
    try {
      setProducts(await requestProducts());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudieron cargar los productos",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void Promise.all([requestProducts(), requestCategories()])
      .then(([productData, categoryData]) => {
        if (active) setProducts(productData);
        if (active) setCategories(categoryData);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "No se pudieron cargar los productos",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");

    const price = Number(formData.precio);
    if (!Number.isFinite(price) || price <= 0) {
      setError("El precio debe ser mayor a 0");
      return;
    }

    const url = editingId
      ? `${API_URL}/products/${editingId}`
      : `${API_URL}/products`;

    try {
      setSaving(true);
      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: formData.nombre.trim(),
          precio: price,
          descripcion: formData.descripcion.trim() || undefined,
          CategoryId: formData.CategoryId ? Number(formData.CategoryId) : null,
          ImageUrl: formData.ImageUrl.trim() || null,
        }),
      });
      const result: ApiResponse<Product> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "No se pudo guardar el producto");
      }

      setNotice(editingId ? "Producto actualizado" : "Producto creado");
      resetForm();
      await fetchProducts();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo guardar el producto",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setFormData({
      nombre: product.nombre,
      precio: String(product.precio),
      descripcion: product.descripcion || "",
      CategoryId: product.CategoryId ? String(product.CategoryId) : "",
      ImageUrl: product.ImageUrl || "",
    });
    setEditingId(product.id);
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Estás seguro de eliminar este producto?")) return;

    try {
      setError("");
      setNotice("");
      const response = await fetch(`${API_URL}/products/${id}`, {
        method: "DELETE",
      });
      const result: ApiResponse<null> = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "No se pudo eliminar el producto");
      }

      if (editingId === id) resetForm();
      setNotice("Producto eliminado");
      await fetchProducts();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "No se pudo eliminar el producto",
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          Panel administrativo
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Administración de productos
        </h1>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_1fr]">
        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-950">
            {editingId ? "Editar producto" : "Crear producto"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Nombre
              </span>
              <input
                type="text"
                required
                maxLength={100}
                value={formData.nombre}
                onChange={(event) =>
                  setFormData({ ...formData, nombre: event.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Precio
              </span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={formData.precio}
                onChange={(event) =>
                  setFormData({ ...formData, precio: event.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Descripción
              </span>
              <textarea
                rows={4}
                value={formData.descripcion}
                onChange={(event) =>
                  setFormData({ ...formData, descripcion: event.target.value })
                }
                className="w-full resize-y rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Categoría
              </span>
              <select
                value={formData.CategoryId}
                onChange={(event) =>
                  setFormData({ ...formData, CategoryId: event.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Sin categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">
                URL de imagen
              </span>
              <input
                type="url"
                placeholder="https://..."
                value={formData.ImageUrl}
                onChange={(event) =>
                  setFormData({ ...formData, ImageUrl: event.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </label>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-xl bg-slate-950 px-4 py-2.5 font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Guardando..." : editingId ? "Actualizar" : "Crear"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-xl font-semibold text-slate-950">
              Productos registrados
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {products.length} producto{products.length === 1 ? "" : "s"}
            </p>
          </div>

          {loading ? (
            <p className="px-6 py-12 text-center text-slate-500">Cargando...</p>
          ) : products.length === 0 ? (
            <p className="px-6 py-12 text-center text-slate-500">
              No hay productos registrados.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-160">
                <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Nombre</th>
                    <th className="px-6 py-3 font-semibold">Precio</th>
                    <th className="px-6 py-3 text-right font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-medium text-slate-950">
                        {product.nombre}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        S/ {Number(product.precio).toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          className="mr-4 font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(product.id)}
                          className="font-semibold text-red-600 hover:text-red-800"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
