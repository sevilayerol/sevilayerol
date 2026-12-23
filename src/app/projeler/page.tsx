import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Layers, Users, ArrowRight } from "lucide-react";
import { getActiveProjects } from "@/lib/queries";

export const metadata: Metadata = {
  title: "YEĞİTEK Projeleri",
  description:
    "FATİH, EBA, MEBİ, eTwinning, Pardus ETAP, Scientix ve Geleceğin Sınıfı (FCL) gibi temel YEĞİTEK projeleri hakkında özet bilgiler ve resmî bağlantılar.",
};

export const revalidate = 60;

export default async function ProjectsPage() {
  const projects = await getActiveProjects();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
          <Layers className="h-3.5 w-3.5" />
          Yenilik ve Eğitim Teknolojileri Genel Müdürlüğü
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          YEĞİTEK Projeleri Dizini
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
          Okullarımızda yürütülen temel dijital dönüşüm, eğitim teknolojileri ve uluslararası iş birliği projelerinin özet bilgileri ile resmî portal bağlantıları.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <div
            key={project.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-7 shadow-sm transition hover:border-brand-600/35 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/75"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center rounded-xl px-3 py-1.5 font-display text-xs font-bold text-white shadow-sm"
                  style={{ backgroundColor: project.accent_color }}
                >
                  {project.short_code}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Users className="h-3.5 w-3.5" />
                  {project.target_audience}
                </span>
              </div>

              <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
                {project.name}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {project.summary}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              {project.official_url ? (
                <a
                  href={project.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3.5 py-2 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
                >
                  Resmî Portalı Aç
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span />
              )}
              <Link
                href={`/yazilar?q=${encodeURIComponent(project.short_code)}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-brand-400"
              >
                İlgili yazıları gör
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
