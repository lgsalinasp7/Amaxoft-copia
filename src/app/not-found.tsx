import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center max-w-md px-4">
        <h1 className="text-6xl font-bold text-slate-800 mb-4">404</h1>
        <p className="text-xl text-slate-600 mb-6">Página no encontrada</p>
        <Link
          href="/"
          className="inline-block px-6 py-3 bg-amaxoft-blue text-white rounded-lg hover:bg-amaxoft-blue/90 transition-colors"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
