import type { Metadata } from "next";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { getCategories, getPublishedPosts } from "@/lib/queries";
import { PostCard } from "@/components/PostCard";

export const metadata: Metadata = {
  title: "Yazılar ve Rehberler",
  description:
    "YEĞİTEK projeleri, EBA, MEBİ, FATİH, Pardus ETAP, eTwinning ve eğitimde yapay zekâ üzerine güncel rehberler ve bilgilendirme yazıları.",
};

export const dynamic = "force-dynamic";

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = params.kategori ?? "";
  const query = params.q ?? "";

  const [categories, posts] = await Promise.all([
    getCategories(),
    getPublishedPosts({
      categorySlug: activeCategory || undefined,
      query: query || undefined,
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Bilgi Bankası & Blog
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Yazılar ve Uygulama Rehberleri
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          YEĞİTEK projeleri, dijital öğrenme platformları ve okul bilişim süreçlerine dair tüm paylaşımlar.
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="mt-8 space-y-5">
        <form action="/yazilar" method="get" className="relative max-w-xl">
          {activeCategory && (
            <input type="hidden" name="kategori" value={activeCategory} />
          )}
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Konu, proje veya etiket ara (ör. MEBİ, Pardus, eTwinning)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-24 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-brand-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            Ara
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={query ? `/yazilar?q=${encodeURIComponent(query)}` : "/yazilar"}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              !activeCategory
                ? "bg-brand-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-brand-600/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            }`}
          >
            Tümü
          </Link>
          {categories.map((cat) => {
            const isActive = activeCategory === cat.slug;
            const href = query
              ? `/yazilar?kategori=${cat.slug}&q=${encodeURIComponent(query)}`
              : `/yazilar?kategori=${cat.slug}`;
            return (
              <Link
                key={cat.id}
                href={href}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-brand-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-brand-600/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: isActive ? "#ffffff" : cat.color }}
                />
                {cat.name}
              </Link>
            );
          })}
          {(activeCategory || query) && (
            <Link
              href="/yazilar"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Filtreyi Temizle
            </Link>
          )}
        </div>
      </div>

      {/* Results */}
      {posts.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900/60">
          <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Aradığınız kriterde yazı bulunamadı
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Farklı bir anahtar kelime deneyebilir veya tüm yazılara dönebilirsiniz.
          </p>
          <Link
            href="/yazilar"
            className="mt-5 inline-flex items-center rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Tüm Yazıları Göster
          </Link>
        </div>
      )}
    </div>
  );
}
