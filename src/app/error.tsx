'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center max-w-md px-4">
        <h1 className="text-4xl font-bold text-slate-800 mb-4">Oops!</h1>
        <p className="text-slate-600 mb-6">Ha ocurrido un error inesperado</p>
        <button
          onClick={reset}
          className="px-6 py-3 bg-amaxoft-blue text-white rounded-lg hover:bg-amaxoft-blue/90 transition-colors"
        >
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}

