import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="prose prose-slate max-w-none prose-headings:font-display prose-headings:tracking-tight prose-a:text-brand-600 prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-brand-600 prose-blockquote:bg-brand-50/60 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-blockquote:not-italic prose-table:border prose-table:border-slate-200 prose-th:bg-slate-100 prose-th:px-4 prose-th:py-2.5 prose-td:px-4 prose-td:py-2.5 dark:prose-invert dark:prose-a:text-brand-400 dark:prose-blockquote:bg-brand-500/10 dark:prose-table:border-slate-800 dark:prose-th:bg-slate-800/80">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
