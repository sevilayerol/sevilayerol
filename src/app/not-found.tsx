import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-display text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
        Sayfa Bulunamadı
      </h1>
      <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
        Aradığınız yazı veya sayfa kaldırılmış ya da adresi değiştirilmiş olabilir.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
      >
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}
