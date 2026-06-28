import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { API_URL } from "@/lib/api";
import { AUTH_COOKIE } from "@/lib/auth";
import type { ApiResponse, Product } from "@/types/product";

export const dynamic = "force-dynamic";

async function getProduct(id: string, token: string): Promise<Product | null> {
  try {
    const response = await fetch(`${API_URL}/products/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });

    if (!response.ok) return null;

    const result: ApiResponse<Product> = await response.json();
    return result.success ? result.data : null;
  } catch (error) {
    console.error("Error al obtener el producto:", error);
    return null;
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = (await cookies()).get(AUTH_COOKIE)?.value || "";
  const product = await getProduct(id, token);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
      >
        ← Volver a productos
      </Link>

      <article className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-2">
        <div className="min-h-80 bg-slate-100">
          {product.ImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.ImageUrl}
              alt={product.nombre}
              className="h-full min-h-80 w-full object-cover"
            />
          ) : (
            <div className="flex h-full min-h-80 items-center justify-center text-6xl font-bold text-blue-700">
              {product.nombre.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="p-8 sm:p-10">
          {product.category && (
            <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {product.category.nombre}
            </span>
          )}
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
            Producto #{product.id}
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            {product.nombre}
          </h1>
          <p className="mt-6 text-4xl font-bold text-slate-950">
            S/ {Number(product.precio).toFixed(2)}
          </p>

          <div className="mt-8 border-t border-slate-200 pt-8">
            <h2 className="text-lg font-semibold text-slate-950">Descripción</h2>
            <p className="mt-3 leading-7 text-slate-600">
              {product.descripcion || "Este producto no tiene una descripción disponible."}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
