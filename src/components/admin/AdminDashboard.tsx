"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  Edit3,
  Eye,
  FileText,
  Layers,
  Loader2,
  Mail,
  Plus,
  Save,
  Settings,
  Star,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { estimateReadingTime, formatDateTr, slugifyTr } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { AdminSignOutButton } from "./AdminSignOutButton";
import type {
  Announcement,
  Category,
  ContactMessage,
  Post,
  SiteSettings,
  YegitekProject,
} from "@/types/database";

type TabKey = "posts" | "announcements" | "projects" | "messages" | "settings";

interface AdminDashboardProps {
  userEmail: string;
  initialSettings: SiteSettings;
  categories: Category[];
  initialPosts: Post[];
  initialProjects: YegitekProject[];
  initialAnnouncements: Announcement[];
  initialMessages: ContactMessage[];
}

export function AdminDashboard({
  userEmail,
  initialSettings,
  categories,
  initialPosts,
  initialProjects,
  initialAnnouncements,
  initialMessages,
}: AdminDashboardProps) {
  const router = useRouter();
  const supabase = createClient();

  const [tab, setTab] = useState<TabKey>("posts");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Posts state
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [postFormOpen, setPostFormOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [savingPost, setSavingPost] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postSlug, setPostSlug] = useState("");
  const [postExcerpt, setPostExcerpt] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postCategoryId, setPostCategoryId] = useState<string>(
    categories[0] ? String(categories[0].id) : ""
  );
  const [postTags, setPostTags] = useState("");
  const [postCoverUrl, setPostCoverUrl] = useState("");
  const [postStatus, setPostStatus] = useState<"draft" | "published">("published");
  const [postFeatured, setPostFeatured] = useState(false);

  // Announcements state
  const [announcements, setAnnouncements] =
    useState<Announcement[]>(initialAnnouncements);
  const [annTitle, setAnnTitle] = useState("");
  const [annSummary, setAnnSummary] = useState("");
  const [annLink, setAnnLink] = useState("");
  const [annBadge, setAnnBadge] = useState("Duyuru");
  const [savingAnn, setSavingAnn] = useState(false);

  // Projects state
  const [projects, setProjects] = useState<YegitekProject[]>(initialProjects);
  const [projName, setProjName] = useState("");
  const [projCode, setProjCode] = useState("");
  const [projSummary, setProjSummary] = useState("");
  const [projAudience, setProjAudience] = useState("");
  const [projUrl, setProjUrl] = useState("");
  const [projColor, setProjColor] = useState("#0f4c81");
  const [savingProj, setSavingProj] = useState(false);

  // Messages state
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);

  // Site settings state
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  const unreadCount = messages.filter((m) => !m.is_read).length;

  function flash(msg: string) {
    setErrorMsg(null);
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  }

  function resetPostForm() {
    setEditingPostId(null);
    setPostTitle("");
    setPostSlug("");
    setPostExcerpt("");
    setPostContent("");
    setPostCategoryId(categories[0] ? String(categories[0].id) : "");
    setPostTags("");
    setPostCoverUrl("");
    setPostStatus("published");
    setPostFeatured(false);
    setPreviewMode(false);
  }

  function startEditPost(p: Post) {
    setEditingPostId(p.id);
    setPostTitle(p.title);
    setPostSlug(p.slug);
    setPostExcerpt(p.excerpt);
    setPostContent(p.content);
    setPostCategoryId(p.category_id ? String(p.category_id) : "");
    setPostTags(p.tags.join(", "));
    setPostCoverUrl(p.cover_image_url ?? "");
    setPostStatus(p.status);
    setPostFeatured(p.is_featured);
    setPreviewMode(false);
    setPostFormOpen(true);
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    setSavingPost(true);
    setErrorMsg(null);

    const slug = (postSlug.trim() || slugifyTr(postTitle)).trim();
    const tagsArray = postTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: postTitle.trim(),
      slug,
      excerpt: postExcerpt.trim(),
      content: postContent.trim(),
      cover_image_url: postCoverUrl.trim() || null,
      category_id: postCategoryId ? Number(postCategoryId) : null,
      tags: tagsArray,
      reading_time_minutes: estimateReadingTime(postContent),
      status: postStatus,
      is_featured: postFeatured,
      published_at:
        postStatus === "published" ? new Date().toISOString() : null,
    };

    try {
      if (editingPostId) {
        const { data, error } = await supabase
          .from("posts")
          .update(payload)
          .eq("id", editingPostId)
          .select("*, categories(*)")
          .single();
        if (error) throw error;
        setPosts((prev) =>
          prev.map((item) => (item.id === editingPostId ? (data as Post) : item))
        );
        flash("Yazı güncellendi.");
      } else {
        const { data, error } = await supabase
          .from("posts")
          .insert(payload)
          .select("*, categories(*)")
          .single();
        if (error) throw error;
        setPosts((prev) => [data as Post, ...prev]);
        flash("Yeni yazı oluşturuldu.");
      }
      resetPostForm();
      setPostFormOpen(false);
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Yazı kaydedilirken hata oluştu."
      );
    } finally {
      setSavingPost(false);
    }
  }

  async function handleDeletePost(id: number) {
    if (!confirm("Bu yazıyı kalıcı olarak silmek istiyor musunuz?")) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
    flash("Yazı silindi.");
    router.refresh();
  }

  async function handleAddAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setSavingAnn(true);
    setErrorMsg(null);
    const { data, error } = await supabase
      .from("announcements")
      .insert({
        title: annTitle.trim(),
        summary: annSummary.trim(),
        link_url: annLink.trim(),
        badge: annBadge.trim() || "Duyuru",
        is_active: true,
      })
      .select("*")
      .single();

    setSavingAnn(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setAnnouncements((prev) => [data as Announcement, ...prev]);
    setAnnTitle("");
    setAnnSummary("");
    setAnnLink("");
    setAnnBadge("Duyuru");
    flash("Duyuru eklendi.");
    router.refresh();
  }

  async function handleToggleAnnouncement(item: Announcement) {
    const { data, error } = await supabase
      .from("announcements")
      .update({ is_active: !item.is_active })
      .eq("id", item.id)
      .select("*")
      .single();
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === item.id ? (data as Announcement) : a))
    );
    router.refresh();
  }

  async function handleDeleteAnnouncement(id: number) {
    const { error } = await supabase.from("announcements").delete().eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    flash("Duyuru silindi.");
    router.refresh();
  }

  async function handleAddProject(e: React.FormEvent) {
    e.preventDefault();
    setSavingProj(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from("yegitek_projects")
      .insert({
        name: projName.trim(),
        slug: slugifyTr(projName),
        short_code: projCode.trim().toUpperCase(),
        summary: projSummary.trim(),
        target_audience: projAudience.trim() || "Tüm Kademeler",
        official_url: projUrl.trim(),
        accent_color: projColor,
        sort_order: projects.length + 1,
        is_active: true,
      })
      .select("*")
      .single();

    setSavingProj(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setProjects((prev) => [...prev, data as YegitekProject]);
    setProjName("");
    setProjCode("");
    setProjSummary("");
    setProjAudience("");
    setProjUrl("");
    flash("YEĞİTEK projesi eklendi.");
    router.refresh();
  }

  async function handleDeleteProject(id: number) {
    if (!confirm("Bu projeyi silmek istiyor musunuz?")) return;
    const { error } = await supabase
      .from("yegitek_projects")
      .delete()
      .eq("id", id);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    setProjects((prev) => prev.filter((p) => p.id !== id));
    flash("Proje silindi.");
    router.refresh();
  }

  async function handleToggleReadMessage(msg: ContactMessage) {
    const { data, error } = await supabase
      .from("contact_messages")
      .update({ is_read: !msg.is_read })
      .eq("id", msg.id)
      .select("*")
      .single();
    if (error) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? (data as ContactMessage) : m))
    );
  }

  async function handleDeleteMessage(id: number) {
    const { error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("id", id);
    if (error) return;
    setMessages((prev) => prev.filter((m) => m.id !== id));
    flash("Mesaj silindi.");
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    setErrorMsg(null);
    const { error } = await supabase
      .from("site_settings")
      .update({
        site_title: settings.site_title,
        coordinator_name: settings.coordinator_name,
        coordinator_title: settings.coordinator_title,
        province: settings.province,
        hero_badge: settings.hero_badge,
        hero_headline: settings.hero_headline,
        hero_subheadline: settings.hero_subheadline,
        bio_short: settings.bio_short,
        bio_full: settings.bio_full,
        contact_email: settings.contact_email,
        linkedin_url: settings.linkedin_url,
        twitter_url: settings.twitter_url,
        instagram_url: settings.instagram_url,
        youtube_url: settings.youtube_url,
      })
      .eq("id", 1);

    setSavingSettings(false);
    if (error) {
      setErrorMsg(error.message);
      return;
    }
    flash("Site ve profil ayarları güncellendi.");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            İçerik Yönetim Merkezi
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            Yönetim Paneli
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Oturum: {userEmail}
          </p>
        </div>
        <AdminSignOutButton />
      </div>

      {/* Feedback banners */}
      {notice && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-900 dark:bg-teal-950/50 dark:text-teal-200">
          <Check className="h-4 w-4" />
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: "posts" as TabKey, label: `Yazılar (${posts.length})`, icon: FileText },
          {
            key: "announcements" as TabKey,
            label: `Duyurular (${announcements.length})`,
            icon: Bell,
          },
          {
            key: "projects" as TabKey,
            label: `YEĞİTEK Projeleri (${projects.length})`,
            icon: Layers,
          },
          {
            key: "messages" as TabKey,
            label:
              unreadCount > 0
                ? `Mesajlar (${unreadCount} yeni)`
                : `Mesajlar (${messages.length})`,
            icon: Mail,
          },
          { key: "settings" as TabKey, label: "Site & Profil Ayarları", icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? "bg-brand-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-brand-600/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: POSTS */}
      {tab === "posts" && (
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Blog Yazıları ve Rehberler
            </h2>
            <button
              type="button"
              onClick={() => {
                if (postFormOpen) {
                  setPostFormOpen(false);
                  resetPostForm();
                } else {
                  resetPostForm();
                  setPostFormOpen(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              {postFormOpen ? "Formu Kapat" : "Yeni Yazı Ekle"}
            </button>
          </div>

          {postFormOpen && (
            <form
              onSubmit={handleSavePost}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {editingPostId ? "Yazıyı Düzenle" : "Yeni Yazı Oluştur"}
                </h3>
                <button
                  type="button"
                  onClick={() => setPreviewMode((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  <Eye className="h-3.5 w-3.5" />
                  {previewMode ? "Düzenlemeye Dön" : "Markdown Önizleme"}
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Başlık *</label>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => {
                      setPostTitle(e.target.value);
                      if (!editingPostId) {
                        setPostSlug(slugifyTr(e.target.value));
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    URL Adresi (Slug)
                  </label>
                  <input
                    type="text"
                    required
                    value={postSlug}
                    onChange={(e) => setPostSlug(slugifyTr(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Kategori</label>
                  <select
                    value={postCategoryId}
                    onChange={(e) => setPostCategoryId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="">Kategorisiz</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Etiketler (virgülle ayırın)
                  </label>
                  <input
                    type="text"
                    value={postTags}
                    onChange={(e) => setPostTags(e.target.value)}
                    placeholder="MEBİ, YEĞİTEK, Rehber"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Kapak Görseli URL (İsteğe bağlı)
                  </label>
                  <input
                    type="url"
                    value={postCoverUrl}
                    onChange={(e) => setPostCoverUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Kısa Özet (Kartlarda görünür) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={postExcerpt}
                  onChange={(e) => setPostExcerpt(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  İçerik (Markdown destekler) *
                </label>
                {previewMode ? (
                  <div className="min-h-[220px] rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-700 dark:bg-slate-950">
                    <MarkdownRenderer content={postContent || "*İçerik henüz boş...*"} />
                  </div>
                ) : (
                  <textarea
                    required
                    rows={11}
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="## Başlık&#10;&#10;Yazı içeriğini buraya Markdown formatında yazabilirsiniz..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed dark:border-slate-700 dark:bg-slate-950"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <span>Durum:</span>
                    <select
                      value={postStatus}
                      onChange={(e) =>
                        setPostStatus(e.target.value as "draft" | "published")
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 dark:border-slate-700 dark:bg-slate-950"
                    >
                      <option value="published">Yayında</option>
                      <option value="draft">Taslak</option>
                    </select>
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={postFeatured}
                      onChange={(e) => setPostFeatured(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    Ana sayfada öne çıkar
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={savingPost}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {savingPost ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  {editingPostId ? "Değişiklikleri Kaydet" : "Yazıyı Yayınla"}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {posts.map((post) => (
                <li
                  key={post.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          post.status === "published"
                            ? "bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300"
                            : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                        }`}
                      >
                        {post.status === "published" ? "Yayında" : "Taslak"}
                      </span>
                      {post.is_featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                          <Star className="h-3 w-3" />
                          Öne Çıkan
                        </span>
                      )}
                      {post.categories && (
                        <span className="text-xs text-slate-500">
                          {post.categories.name}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                      {post.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      /{post.slug} • {formatDateTr(post.published_at ?? post.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEditPost(post)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-600/40 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Düzenle
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Sil
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* TAB 2: ANNOUNCEMENTS */}
      {tab === "announcements" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddAnnouncement}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Yeni Duyuru Ekle
            </h2>
            <div>
              <label className="mb-1 block text-xs font-semibold">Başlık *</label>
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Kısa Açıklama</label>
              <textarea
                rows={3}
                value={annSummary}
                onChange={(e) => setAnnSummary(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Rozet</label>
                <input
                  type="text"
                  value={annBadge}
                  onChange={(e) => setAnnBadge(e.target.value)}
                  placeholder="Duyuru / eTwinning / MEBİ"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Bağlantı (İsteğe bağlı)
                </label>
                <input
                  type="text"
                  value={annLink}
                  onChange={(e) => setAnnLink(e.target.value)}
                  placeholder="/yazilar/... veya https://..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingAnn}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {savingAnn ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Duyuruyu Yayınla
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {announcements.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      {item.badge}
                    </span>
                    <span className="text-xs text-slate-500">
                      {item.is_active ? "Aktif" : "Pasif"}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  {item.summary && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {item.summary}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleAnnouncement(item)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    {item.is_active ? "Gizle" : "Aktifleştir"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAnnouncement(item.id)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 dark:border-red-900/60 dark:text-red-400"
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PROJECTS */}
      {tab === "projects" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddProject}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Yeni YEĞİTEK Projesi Ekle
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Proje Adı *</label>
                <input
                  type="text"
                  required
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Kısa Kod *</label>
                <input
                  type="text"
                  required
                  value={projCode}
                  onChange={(e) => setProjCode(e.target.value)}
                  placeholder="EBA"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Özet *</label>
              <textarea
                required
                rows={3}
                value={projSummary}
                onChange={(e) => setProjSummary(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Hedef Kitle</label>
                <input
                  type="text"
                  value={projAudience}
                  onChange={(e) => setProjAudience(e.target.value)}
                  placeholder="Öğretmenler & Öğrenciler"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Renk</label>
                <input
                  type="color"
                  value={projColor}
                  onChange={(e) => setProjColor(e.target.value)}
                  className="h-9 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Resmî Portal URL
              </label>
              <input
                type="url"
                value={projUrl}
                onChange={(e) => setProjUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <button
              type="submit"
              disabled={savingProj}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {savingProj ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Projeyi Ekle
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {projects.map((p) => (
              <div
                key={p.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <span
                    className="inline-block rounded-lg px-2 py-0.5 text-[11px] font-bold text-white"
                    style={{ backgroundColor: p.accent_color }}
                  >
                    {p.short_code}
                  </span>
                  <h3 className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                    {p.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {p.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteProject(p.id)}
                  className="shrink-0 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 dark:border-red-900/60 dark:text-red-400"
                >
                  Sil
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CONTACT MESSAGES */}
      {tab === "messages" && (
        <div className="mt-8 space-y-4">
          {messages.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              Henüz iletişim formundan gelen mesaj bulunmuyor.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-2xl border p-5 transition ${
                  msg.is_read
                    ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    : "border-brand-600/40 bg-brand-50/40 dark:border-brand-400/40 dark:bg-brand-500/10"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {!msg.is_read && (
                        <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          YENİ
                        </span>
                      )}
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {msg.subject}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                      <strong>{msg.full_name}</strong> ({msg.email})
                      {msg.institution ? ` • ${msg.institution}` : ""} •{" "}
                      {formatDateTr(msg.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleReadMessage(msg)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {msg.is_read ? "Okunmadı İşaretle" : "Okundu İşaretle"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 dark:border-red-900/60 dark:text-red-400"
                    >
                      Sil
                    </button>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: SETTINGS */}
      {tab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Site ve Koordinatör Profil Ayarları
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Ad Soyad</label>
              <input
                type="text"
                value={settings.coordinator_name}
                onChange={(e) =>
                  setSettings({ ...settings, coordinator_name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Ünvan</label>
              <input
                type="text"
                value={settings.coordinator_title}
                onChange={(e) =>
                  setSettings({ ...settings, coordinator_title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                İl / Kurum Adı
              </label>
              <input
                type="text"
                value={settings.province}
                onChange={(e) =>
                  setSettings({ ...settings, province: e.target.value })
                }
                placeholder="Örn. Ankara İl Millî Eğitim Müdürlüğü"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                İletişim E-postası
              </label>
              <input
                type="email"
                value={settings.contact_email}
                onChange={(e) =>
                  setSettings({ ...settings, contact_email: e.target.value })
                }
                placeholder="ornek@meb.gov.tr"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">Site Başlığı</label>
              <input
                type="text"
                value={settings.site_title}
                onChange={(e) =>
                  setSettings({ ...settings, site_title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Üst Rozet Metni
              </label>
              <input
                type="text"
                value={settings.hero_badge}
                onChange={(e) =>
                  setSettings({ ...settings, hero_badge: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              Ana Sayfa Ana Başlık
            </label>
            <input
              type="text"
              value={settings.hero_headline}
              onChange={(e) =>
                setSettings({ ...settings, hero_headline: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              Ana Sayfa Alt Başlık
            </label>
            <textarea
              rows={2}
              value={settings.hero_subheadline}
              onChange={(e) =>
                setSettings({ ...settings, hero_subheadline: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Kısa Biyografi</label>
            <textarea
              rows={2}
              value={settings.bio_short}
              onChange={(e) =>
                setSettings({ ...settings, bio_short: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">
              Detaylı Hakkımda Metni (Markdown)
            </label>
            <textarea
              rows={7}
              value={settings.bio_full}
              onChange={(e) =>
                setSettings({ ...settings, bio_full: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">LinkedIn URL</label>
              <input
                type="url"
                value={settings.linkedin_url}
                onChange={(e) =>
                  setSettings({ ...settings, linkedin_url: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">X / Twitter URL</label>
              <input
                type="url"
                value={settings.twitter_url}
                onChange={(e) =>
                  setSettings({ ...settings, twitter_url: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Instagram URL</label>
              <input
                type="url"
                value={settings.instagram_url}
                onChange={(e) =>
                  setSettings({ ...settings, instagram_url: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">YouTube URL</label>
              <input
                type="url"
                value={settings.youtube_url}
                onChange={(e) =>
                  setSettings({ ...settings, youtube_url: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {savingSettings ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Ayarları Kaydet
          </button>
        </form>
      )}
    </div>
  );
}
