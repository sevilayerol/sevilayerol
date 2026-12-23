import Link from "next/link";
import { Mail, ExternalLink, GraduationCap } from "lucide-react";
import type { SiteSettings } from "@/types/database";

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-950/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <GraduationCap className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                {settings.coordinator_name}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {settings.bio_short}
            </p>
            {settings.province && (
              <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                {settings.coordinator_title} • {settings.province}
              </p>
            )}
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Hızlı Bağlantılar
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/yazilar" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Tüm Yazılar ve Rehberler
                </Link>
              </li>
              <li>
                <Link href="/projeler" className="hover:text-brand-600 dark:hover:text-brand-400">
                  YEĞİTEK Projeleri Dizini
                </Link>
              </li>
              <li>
                <Link href="/hakkimda" className="hover:text-brand-600 dark:hover:text-brand-400">
                  Hakkımda
                </Link>
              </li>
              <li>
                <Link href="/iletisim" className="hover:text-brand-600 dark:hover:text-brand-400">
                  İletişim ve Destek Talebi
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Resmî YEĞİTEK Portalları
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {[
                { label: "YEĞİTEK Resmî Web Sitesi", href: "https://yegitek.meb.gov.tr" },
                { label: "EBA — Eğitim Bilişim Ağı", href: "https://www.eba.gov.tr" },
                { label: "MEBİ — Bireysel Öğrenme", href: "https://mebi.eba.gov.tr" },
                { label: "eTwinning Türkiye", href: "https://etwinning.meb.gov.tr" },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    {link.label}
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
            {settings.contact_email && (
              <a
                href={`mailto:${settings.contact_email}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
              >
                <Mail className="h-4 w-4" />
                {settings.contact_email}
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/70 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <p>
            © {year} {settings.coordinator_name}. Kişisel bilgilendirme ve eğitim teknolojileri paylaşım platformudur.
          </p>
          <div className="flex items-center gap-4">
            {settings.linkedin_url && (
              <a href={settings.linkedin_url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
                LinkedIn
              </a>
            )}
            {settings.twitter_url && (
              <a href={settings.twitter_url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
                X / Twitter
              </a>
            )}
            {settings.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
                Instagram
              </a>
            )}
            {settings.youtube_url && (
              <a href={settings.youtube_url} target="_blank" rel="noopener noreferrer" className="hover:text-brand-600">
                YouTube
              </a>
            )}
            <Link href="/admin" className="hover:text-brand-600">
              Yönetim Paneli
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
