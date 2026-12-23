import type { Metadata } from "next";
import Link from "next/link";
import { Award, Cpu, Globe2, GraduationCap, Mail } from "lucide-react";
import { getSiteSettings } from "@/lib/queries";
import { getInitials } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";

export const metadata: Metadata = {
  title: "Hakkımda",
  description:
    "Sevilay Erol — Bilişim İl Koordinatörü biyografisi, çalışma alanları ve YEĞİTEK koordinasyon vizyonu.",
};

export const revalidate = 60;

const PILLARS = [
  {
    icon: Cpu,
    title: "Okul Bilişim Altyapısı",
    desc: "FATİH etkileşimli tahtalar, Pardus ETAP geçişi ve BT sınıflarının sürdürülebilir kullanımı.",
  },
  {
    icon: Globe2,
    title: "Uluslararası Projeler",
    desc: "eTwinning, Scientix ve Avrupa Okul Ağı çalışmalarında öğretmen rehberliği ve kalite süreçleri.",
  },
  {
    icon: GraduationCap,
    title: "Öğretmen Mesleki Gelişimi",
    desc: "EBA, MEBİ ve eğitimde yapay zekâ okuryazarlığı üzerine uygulamalı atölye ve paylaşımlar.",
  },
  {
    icon: Award,
    title: "BTR Koordinasyonu",
    desc: "Yeğitek Okul Sorumluları ile dönemsel planlama, iyi uygulama paylaşımı ve saha desteği.",
  },
];

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header Card */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900/75">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-teal-600 font-display text-2xl font-extrabold text-white shadow-md shadow-brand-600/20">
            {getInitials(settings.coordinator_name)}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              {settings.coordinator_title}
              {settings.province ? ` • ${settings.province}` : ""}
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {settings.coordinator_name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {settings.bio_short}
            </p>
          </div>
        </div>
      </div>

      {/* Pillars */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-3.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Full Bio Markdown */}
      {settings.bio_full && (
        <div className="mt-8 rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900/75">
          <MarkdownRenderer content={settings.bio_full} />
        </div>
      )}

      {/* CTA */}
      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-600/20 bg-brand-50/70 p-6 sm:flex-row sm:items-center dark:border-brand-400/20 dark:bg-brand-500/10">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Proje iş birliği veya bilgilendirme talebiniz mi var?
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            İletişim sayfasından doğrudan mesaj gönderebilirsiniz.
          </p>
        </div>
        <Link
          href="/iletisim"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          <Mail className="h-4 w-4" />
          İletişim Sayfası
        </Link>
      </div>
    </div>
  );
}
