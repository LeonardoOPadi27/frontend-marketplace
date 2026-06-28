export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-slate-500 sm:px-6 lg:px-8">
        © {new Date().getFullYear()} ProductStore. Todos los derechos reservados.
      </div>
    </footer>
  );
}
