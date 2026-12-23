import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpen,
  Compass,
  ExternalLink,
  Layers,
  Mail,
  Sparkles,
} from "lucide-react";
import {
  getActiveAnnouncements,
  getActiveProjects,
  getCategories,
  getPublishedPosts,
  getSiteSettings,
} from "@/lib/queries";
import { formatDateTr, getInitials } from "@/lib/utils";
import { PostCard } from "@/components/PostCard";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, featuredPosts, recentPosts, projects, announcements, categories] =
    await Promise.all([
      getSiteSettings(),
      getPublishedPosts({ featuredOnly: true, limit: 3 }),
      getPublishedPosts({ limit: 6 }),
      getActiveProjects(),
      getActiveAnnouncements(4),
      getCategories(),
    ]);

  const featuredIds = new Set(featuredPosts.map((p) => p.id));
  const latestNonFeatured = recentPosts.filter((p) => !featuredIds.has(p.id));
  const displayLatest =
    latestNonFeatured.length >= 3 ? latestNonFeatured.slice(0, 6) : recentPosts.slice(0, 6);

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950/60">
        <div className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl dark:bg-brand-500/15" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl dark:bg-teal-500/10" />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Left Editorial Hero */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-600/20 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700 dark:border-brand-400/25 dark:bg-brand-500/10 dark:text-brand-300">
                <Sparkles className="h-3.5 w-3.5" />
                {settings.hero_badge}
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15] dark:text-white">
                {settings.hero_headline}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
                {settings.hero_subheadline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/yazilar"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:bg-brand-700"
                >
                  <BookOpen className="h-4 w-4" />
                  Yazıları İncele
                </Link>
                <Link
                  href="/projeler"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-600/40 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-400/40 dark:hover:text-brand-300"
                >
                  <Compass className="h-4 w-4" />
                  YEĞİTEK Projeleri
                </Link>
              </div>

              {/* Quick Category Pills */}
              {categories.length > 0 && (
                <div className="mt-9">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Popüler Konu Başlıkları
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/yazilar?kategori=${cat.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-brand-600/40 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-brand-400"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Coordinator + Live Announcements Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-xl shadow-slate-900/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
                <div className="flex items-center gap-3.5 border-b border-slate-100 pb-5 dark:border-slate-800">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-teal-600 font-display text-base font-bold text-white shadow-sm">
                    {getInitials(settings.coordinator_name)}
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      {settings.coordinator_name}
                    </h2>
                    <p className="text-xs font-medium text-brand-600 dark:text-brand-400">
                      {settings.coordinator_title}
                      {settings.province ? ` • ${settings.province}` : ""}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      <Bell className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                      Güncel Duyurular & Notlar
                    </span>
                    <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                      Güncel
                    </span>
                  </div>

                  <ul className="mt-4 space-y-3.5">
                    {announcements.length > 0 ? (
                      announcements.map((item) => {
                        const isExternal = item.link_url.startsWith("http");
                        return (
                          <li
                            key={item.id}
                            className="rounded-xl border border-slate-100 bg-slate-50/75 p-3.5 transition hover:border-brand-600/30 dark:border-slate-800 dark:bg-slate-800/50"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="rounded-md bg-brand-600/10 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-400/15 dark:text-brand-300">
                                {item.badge}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                {formatDateTr(item.published_at)}
                              </span>
                            </div>
                            {item.link_url ? (
                              isExternal ? (
                                <a
                                  href={item.link_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-2 block text-sm font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                                >
                                  {item.title}
                                </a>
                              ) : (
                                <Link
                                  href={item.link_url}
                                  className="mt-2 block text-sm font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                                >
                                  {item.title}
                                </Link>
                              )
                            ) : (
                              <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                                {item.title}
                              </p>
                            )}
                            {item.summary && (
                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                {item.summary}
                              </p>
                            )}
                          </li>
                        );
                      })
                    ) : (
                      <li className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                        Henüz aktif duyuru bulunmuyor.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Posts Section */}
      {featuredPosts.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                Öne Çıkanlar
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Öne Çıkan YEĞİTEK Rehberleri
              </h2>
            </div>
            <Link
              href="/yazilar"
              className="hidden items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 sm:inline-flex"
            >
              Tüm yazılar
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-3">
            {featuredPosts.map((post, idx) => (
              <PostCard key={post.id} post={post} featured={idx === 0} />
            ))}
          </div>
        </section>
      )}

      {/* YEGITEK Projects Ecosystem */}
      {projects.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                <Layers className="h-3.5 w-3.5" />
                Proje Ekosistemi
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                YEĞİTEK Projeleri Hızlı Erişim
              </h2>
            </div>
            <Link
              href="/projeler"
              className="hidden items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 sm:inline-flex"
            >
              Tüm projeler
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 6).map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 transition hover:border-brand-600/35 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center rounded-lg px-2.5 py-1 font-display text-xs font-bold text-white"
                      style={{ backgroundColor: project.accent_color }}
                    >
                      {project.short_code}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {project.target_audience}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                    {project.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {project.summary}
                  </p>
                </div>

                {project.official_url && (
                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <a
                      href={project.official_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                    >
                      Resmî Portala Git
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Latest Blog Posts */}
      {displayLatest.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                Güncel Arşiv
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Son Yazılar ve Bilgilendirmeler
              </h2>
            </div>
            <Link
              href="/yazilar"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Arşive git
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayLatest.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* Coordinator Support CTA */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-teal-700 px-7 py-10 text-white shadow-xl sm:px-12 sm:py-12">
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-100">
                Okul ve Öğretmen Desteği
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                YEĞİTEK projeleri veya okul bilişim süreçleri hakkında sorunuz mu var?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-brand-100/95 sm:text-base">
                eTwinning, MEBİ, EBA, FATİH etkileşimli tahta, Pardus ETAP veya BTR süreçleriyle ilgili bilgi ve yönlendirme taleplerinizi iletebilirsiniz.
              </p>
            </div>
            <Link
              href="/iletisim"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-brand-50"
            >
              <Mail className="h-4 w-4" />
              İletişime Geç
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
