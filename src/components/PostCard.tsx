import Link from "next/link";
import { Calendar, Clock, ArrowUpRight } from "lucide-react";
import type { Post } from "@/types/database";
import { formatDateTr } from "@/lib/utils";

export function PostCard({
  post,
  featured = false,
}: {
  post: Post;
  featured?: boolean;
}) {
  const accent = post.categories?.color ?? "#0f4c81";

  return (
    <article
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-brand-600/35 hover:shadow-lg hover:shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-brand-400/40 ${
        featured ? "p-7 lg:p-8" : "p-6"
      }`}
    >
      <div>
        {post.cover_image_url && (
          <div className="mb-5 overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.cover_image_url}
              alt={post.title}
              className={`w-full object-cover transition duration-300 group-hover:scale-[1.03] ${
                featured ? "h-56" : "h-44"
              }`}
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {post.categories && (
            <span
              className="inline-flex items-center rounded-full px-2.5 py-1 font-semibold"
              style={{
                backgroundColor: `${accent}16`,
                color: accent,
              }}
            >
              {post.categories.name}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            {formatDateTr(post.published_at ?? post.created_at)}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            {post.reading_time_minutes} dk
          </span>
        </div>

        <h3
          className={`mt-3.5 font-display font-bold tracking-tight text-slate-900 transition group-hover:text-brand-600 dark:text-white dark:group-hover:text-brand-400 ${
            featured ? "text-xl sm:text-2xl leading-snug" : "text-lg leading-snug"
          }`}
        >
          <Link href={`/yazilar/${post.slug}`} className="focus:outline-none">
            <span className="absolute inset-0" aria-hidden="true" />
            {post.title}
          </Link>
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {post.excerpt}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800/80">
        <div className="flex flex-wrap gap-1.5">
          {post.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              #{tag}
            </span>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition group-hover:translate-x-0.5 dark:text-brand-400">
          Oku
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </article>
  );
}
