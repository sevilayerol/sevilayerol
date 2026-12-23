import { createClient } from "@/lib/supabase/server";
import type {
  Announcement,
  Category,
  Post,
  SiteSettings,
  YegitekProject,
} from "@/types/database";

const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  site_title: "Sevilay Erol — Bilişim İl Koordinatörü",
  coordinator_name: "Sevilay Erol",
  coordinator_title: "Bilişim İl Koordinatörü",
  province: "İl Millî Eğitim Müdürlüğü",
  hero_badge: "YEĞİTEK & Eğitim Teknolojileri Rehberi",
  hero_headline: "Eğitimde Dijital Dönüşüm ve YEĞİTEK Projeleri Notları",
  hero_subheadline:
    "Öğretmenler, okul yöneticileri ve Yeğitek Okul Sorumluları için güncel bilgilendirmeler, uygulama rehberleri ve saha deneyimleri.",
  bio_short:
    "Bilişim İl Koordinatörü olarak YEĞİTEK projelerinin okullarımızda etkin uygulanması ve dijital öğrenme ortamlarının yaygınlaştırılması üzerine çalışıyorum.",
  bio_full: "",
  contact_email: "",
  linkedin_url: "",
  twitter_url: "",
  instagram_url: "",
  youtube_url: "",
  updated_at: new Date().toISOString(),
};

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return (data as SiteSettings | null) ?? DEFAULT_SETTINGS;
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  return (data as Category[] | null) ?? [];
}

export async function getPublishedPosts(options?: {
  categorySlug?: string;
  query?: string;
  featuredOnly?: boolean;
  limit?: number;
}): Promise<Post[]> {
  const supabase = await createClient();

  let builder = supabase
    .from("posts")
    .select("*, categories(*)")
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (options?.featuredOnly) {
    builder = builder.eq("is_featured", true);
  }

  if (options?.limit) {
    builder = builder.limit(options.limit);
  }

  const { data } = await builder;
  let posts = (data as Post[] | null) ?? [];

  if (options?.categorySlug) {
    posts = posts.filter((p) => p.categories?.slug === options.categorySlug);
  }

  if (options?.query && options.query.trim().length > 0) {
    const q = options.query.trim().toLocaleLowerCase("tr-TR");
    posts = posts.filter((p) => {
      const inTitle = p.title.toLocaleLowerCase("tr-TR").includes(q);
      const inExcerpt = p.excerpt.toLocaleLowerCase("tr-TR").includes(q);
      const inContent = p.content.toLocaleLowerCase("tr-TR").includes(q);
      const inTags = p.tags.some((t) => t.toLocaleLowerCase("tr-TR").includes(q));
      const inCat = p.categories?.name.toLocaleLowerCase("tr-TR").includes(q) ?? false;
      return inTitle || inExcerpt || inContent || inTags || inCat;
    });
  }

  return posts;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("posts")
    .select("*, categories(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  return (data as Post | null) ?? null;
}

export async function getRelatedPosts(
  postId: number,
  categoryId: number | null,
  limit = 3
): Promise<Post[]> {
  const supabase = await createClient();

  let builder = supabase
    .from("posts")
    .select("*, categories(*)")
    .eq("status", "published")
    .neq("id", postId)
    .order("published_at", { ascending: false })
    .limit(limit);

  if (categoryId) {
    builder = builder.eq("category_id", categoryId);
  }

  const { data } = await builder;
  const related = (data as Post[] | null) ?? [];

  if (related.length < limit) {
    const { data: fallback } = await supabase
      .from("posts")
      .select("*, categories(*)")
      .eq("status", "published")
      .neq("id", postId)
      .order("published_at", { ascending: false })
      .limit(limit);

    const existingIds = new Set(related.map((r) => r.id));
    for (const item of (fallback as Post[] | null) ?? []) {
      if (!existingIds.has(item.id) && related.length < limit) {
        related.push(item);
      }
    }
  }

  return related;
}

export async function getActiveProjects(): Promise<YegitekProject[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("yegitek_projects")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  return (data as YegitekProject[] | null) ?? [];
}

export async function getActiveAnnouncements(limit = 5): Promise<Announcement[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .eq("is_active", true)
    .order("published_at", { ascending: false })
    .limit(limit);

  return (data as Announcement[] | null) ?? [];
}

export async function checkIsAdmin(): Promise<{
  user: { id: string; email?: string } | null;
  isAdmin: boolean;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, isAdmin: false };
  }

  const { data } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    user: { id: user.id, email: user.email },
    isAdmin: Boolean(data),
  };
}
