import type { Metadata } from "next";
import { Building2, Mail, MessageSquareText } from "lucide-react";
import { getSiteSettings } from "@/lib/queries";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "YEĞİTEK projeleri, BTR süreçleri, okul teknoloji koordinasyonu ve bilgilendirme talepleri için iletişim formu.",
};

export const revalidate = 60;

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          İletişim & Destek
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          İletişime Geçin
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
          YEĞİTEK projeleri, okul bilişim süreçleri, seminer/bilgilendirme talepleri veya yazılarla ilgili sorularınızı aşağıdaki formdan iletebilirsiniz.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                <Building2 className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Koordinatörlük Bilgisi
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {settings.coordinator_name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {settings.coordinator_title}
                  {settings.province ? ` — ${settings.province}` : ""}
                </p>
              </div>
            </div>
          </div>

          {settings.contact_email && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    E-posta
                  </h2>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="mt-1 block text-sm font-medium text-brand-600 hover:underline dark:text-brand-400"
                  >
                    {settings.contact_email}
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/75">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <MessageSquareText className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Bilgilendirme
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Lütfen mesajlarınızda öğrenci T.C. kimlik numarası veya kişisel şifre gibi hassas veriler paylaşmayınız.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900/75">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
