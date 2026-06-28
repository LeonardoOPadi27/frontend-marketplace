import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
        Error 404
      </p>
      <h1 className="mt-3 text-3xl font-bold text-slate-950">
        Producto no encontrado
      </h1>
      <p className="mt-4 text-slate-600">
        El producto solicitado no existe o ya fue eliminado.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white hover:bg-slate-800"
      >
        Volver a productos
      </Link>
    </div>
  );
}
