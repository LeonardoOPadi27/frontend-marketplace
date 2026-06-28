import { cookies } from "next/headers";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import { AUTH_COOKIE, ROLE_COOKIE } from "@/lib/auth";

export default async function Navbar() {
  const cookieStore = await cookies();
  const authenticated = cookieStore.has(AUTH_COOKIE);
  const role = cookieStore.get(ROLE_COOKIE)?.value;

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <Link href={authenticated ? "/" : "/login"} className="text-xl font-bold text-slate-950">
          ProductStore
        </Link>

        <div className="flex items-center gap-4 text-sm font-medium sm:gap-6">
          {authenticated ? (
            <>
              <Link href="/" className="text-slate-600 hover:text-slate-950">
                Productos
              </Link>
              {role === "ADMIN" && (
                <Link href="/admin" className="text-slate-600 hover:text-slate-950">
                  Administración
                </Link>
              )}
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="text-slate-600 hover:text-slate-950">
                Iniciar sesión
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-slate-950 px-3 py-2 text-white hover:bg-slate-800"
              >
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
