export interface SiteSettings {
  id: number;
  site_title: string;
  coordinator_name: string;
  coordinator_title: string;
  province: string;
  hero_badge: string;
  hero_headline: string;
  hero_subheadline: string;
  bio_short: string;
  bio_full: string;
  contact_email: string;
  linkedin_url: string;
  twitter_url: string;
  instagram_url: string;
  youtube_url: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  color: string;
  sort_order: number;
  created_at: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  category_id: number | null;
  tags: string[];
  reading_time_minutes: number;
  status: "draft" | "published";
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  categories?: Category | null;
}

export interface YegitekProject {
  id: number;
  name: string;
  slug: string;
  short_code: string;
  summary: string;
  target_audience: string;
  official_url: string;
  accent_color: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: number;
  title: string;
  summary: string;
  link_url: string;
  badge: string;
  is_active: boolean;
  published_at: string;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  full_name: string;
  email: string;
  institution: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}
