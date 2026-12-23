import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
import { getPostBySlug, getRelatedPosts, getSiteSettings } from "@/lib/queries";
import { formatDateTr, getInitials } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { ShareBar } from "@/components/ShareBar";
import { PostCard } from "@/components/PostCard";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return { title: "Yazı Bulunamadı" };
  }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: "article",
      locale: "tr_TR",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published_at ?? post.created_at,
    },
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getPostBySlug(slug),
    getSiteSettings(),
  ]);

  if (!post) {
    notFound();
  }

  const relatedPosts = await getRelatedPosts(post.id, post.category_id, 3);
  const accent = post.categories?.color ?? "#0f4c81";

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/yazilar"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Tüm Yazılara Dön
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {post.categories && (
            <Link
              href={`/yazilar?kategori=${post.categories.slug}`}
              className="inline-flex items-center rounded-full px-3 py-1 font-semibold"
              style={{
                backgroundColor: `${accent}18`,
                color: accent,
              }}
            >
              {post.categories.name}
            </Link>
          )}
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            {formatDateTr(post.published_at ?? post.created_at)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {post.reading_time_minutes} dk okuma
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {post.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          {post.excerpt}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-slate-200/80 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-teal-600 font-display text-xs font-bold text-white">
              {getInitials(settings.coordinator_name)}
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {settings.coordinator_name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {settings.coordinator_title}
              </p>
            </div>
          </div>
          <ShareBar title={post.title} />
        </div>
      </header>

      {post.cover_image_url && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="max-h-[440px] w-full object-cover"
          />
        </div>
      )}

      <div className="mt-10 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10 dark:border-slate-800 dark:bg-slate-900/70">
        <MarkdownRenderer content={post.content} />

        {post.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-6 dark:border-slate-800">
            <Tag className="h-4 w-4 text-slate-400" />
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/yazilar?q=${encodeURIComponent(tag)}`}
                className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-brand-500/15 dark:hover:text-brand-300"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Author Box */}
      <div className="mt-10 rounded-2xl border border-brand-600/20 bg-brand-50/50 p-6 dark:border-brand-400/20 dark:bg-brand-500/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
              Yazar Hakkında
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
              {settings.coordinator_name} — {settings.coordinator_title}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {settings.bio_short}
            </p>
          </div>
          <Link
            href="/iletisim"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          >
            Soru Sor / İletişim
          </Link>
        </div>
      </div>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            İlgili Yazılar
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((rel) => (
              <PostCard key={rel.id} post={rel} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
