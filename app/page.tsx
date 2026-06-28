import { cookies } from "next/headers";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { AUTH_COOKIE } from "@/lib/auth";
import type { ApiResponse, Category, Product } from "@/types/product";

export const dynamic = "force-dynamic";

async function getProducts(token: string, categoryId?: string): Promise<Product[]> {
  try {
    const query = categoryId ? `?categoryId=${encodeURIComponent(categoryId)}` : "";
    const response = await fetch(`${API_URL}/products${query}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) return [];

    const result: ApiResponse<Product[]> = await response.json();
    return result.success ? result.data : [];
  } catch (error) {
    console.error("Error al obtener productos:", error);
    return [];
  }
}

async function getCategories(token: string): Promise<Category[]> {
  try {
    const response = await fetch(`${API_URL}/categories`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) return [];

    const result: ApiResponse<Category[]> = await response.json();
    return result.success ? result.data : [];
  } catch (error) {
    console.error("Error al obtener categorías:", error);
    return [];
  }
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value || "";
  const { category } = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts(token, category),
    getCategories(token),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
          Mini Marketplace
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          Productos
        </h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Explora los productos disponibles y filtra el catálogo por categoría.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        <Link
          href="/"
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            !category
              ? "bg-slate-950 text-white"
              : "border border-slate-300 bg-white text-slate-600 hover:border-slate-500"
          }`}
        >
          Todos
        </Link>
        {categories.map((item) => (
          <Link
            key={item.id}
            href={`/?category=${item.id}`}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              category === String(item.id)
                ? "bg-slate-950 text-white"
                : "border border-slate-300 bg-white text-slate-600 hover:border-slate-500"
            }`}
          >
            {item.nombre}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <p className="text-slate-500">No hay productos en esta categoría.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              {product.ImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.ImageUrl}
                  alt={product.nombre}
                  className="h-48 w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-48 items-center justify-center bg-blue-50 text-3xl font-bold text-blue-700">
                  {product.nombre.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="flex min-h-64 flex-col p-6">
                {product.category && (
                  <span className="mb-3 w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {product.category.nombre}
                  </span>
                )}
                <h2 className="text-xl font-semibold text-slate-950 group-hover:text-blue-700">
                  {product.nombre}
                </h2>
                <p className="mt-3 line-clamp-2 flex-1 text-sm leading-6 text-slate-600">
                  {product.descripcion || "Producto disponible en nuestra tienda."}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                  <span className="text-2xl font-bold text-slate-950">
                    S/ {Number(product.precio).toFixed(2)}
                  </span>
                  <span className="text-sm font-semibold text-blue-600">
                    Ver detalle →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
