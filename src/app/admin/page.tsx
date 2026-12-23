import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { checkIsAdmin, getCategories, getSiteSettings } from "@/lib/queries";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import type {
  Announcement,
  ContactMessage,
  Post,
  YegitekProject,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { user, isAdmin } = await checkIsAdmin();

  if (!user) {
    redirect("/admin/giris");
  }

  if (!isAdmin) {
    const sqlSnippet = `insert into public.admin_users (user_id, email, full_name) values ('${user.id}', '${user.email ?? ""}', 'Sevilay Erol');`;

    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-2xl border border-amber-200 bg-white p-8 shadow-sm dark:border-amber-900/60 dark:bg-slate-900">
          <div className="flex items-center gap-3 text-amber-600 dark:text-amber-400">
            <ShieldAlert className="h-6 w-6" />
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Yönetici Yetkisi Gerekli
            </h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <strong>{user.email}</strong> hesabıyla oturum açtınız ancak bu hesap henüz yetkili yöneticiler listesinde (`public.admin_users`) tanımlı değil. Güvenlik gereği yalnızca açıkça yetkilendirilmiş hesaplar içerik düzenleyebilir.
          </p>
          <p className="mt-4 text-xs font-semibold text-slate-700 dark:text-slate-200">
            Supabase SQL Editor üzerinden tek seferlik şu komutu çalıştırarak hesabınızı yönetici yapabilirsiniz:
          </p>
          <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
            {sqlSnippet}
          </pre>
          <div className="mt-6 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Kullanıcı ID: <code>{user.id}</code>
            </span>
            <AdminSignOutButton />
          </div>
        </div>
      </div>
    );
  }

  const supabase = await createClient();

  const [settings, categories, postsRes, projectsRes, announcementsRes, messagesRes] =
    await Promise.all([
      getSiteSettings(),
      getCategories(),
      supabase
        .from("posts")
        .select("*, categories(*)")
        .order("created_at", { ascending: false }),
      supabase
        .from("yegitek_projects")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase
        .from("announcements")
        .select("*")
        .order("published_at", { ascending: false }),
      supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  return (
    <AdminDashboard
      userEmail={user.email ?? ""}
      initialSettings={settings}
      categories={categories}
      initialPosts={(postsRes.data as Post[] | null) ?? []}
      initialProjects={(projectsRes.data as YegitekProject[] | null) ?? []}
      initialAnnouncements={(announcementsRes.data as Announcement[] | null) ?? []}
      initialMessages={(messagesRes.data as ContactMessage[] | null) ?? []}
    />
  );
}
