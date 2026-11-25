import { useTranslation } from "react-i18next";
import type { BlogDetailItem } from "../../../lib/blogApi";

type BlogDetailProps = {
  blog?: BlogDetailItem;
  isLoading?: boolean;
  isError?: boolean;
};

const BlogDetail = ({ blog, isLoading, isError }: BlogDetailProps) => {
  const { t, i18n } = useTranslation();

  if (isLoading || isError || !blog) {
    return (
      <section className="max-w-5xl mx-auto px-4 py-10">
        <p role="status" className={`text-sm ${isLoading ? "text-gray-500" : "text-red-500"}`}>
          {t(isLoading ? "common.loading" : "blog.notFound")}
        </p>
      </section>
    );
  }

  return (
    <article className="max-w-5xl mx-auto px-4 py-10 min-w-0">
      <h1 className="text-2xl font-bold text-gray-900 mb-5 leading-snug break-words">{blog.title}</h1>
      <p className="text-xs text-gray-400 mb-4">
        {new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", { dateStyle: "long" }).format(new Date(`${blog.published_date}T00:00:00`))}
      </p>
      {blog.image_url && (
        <img src={blog.image_url} alt="" className="w-full h-56 sm:h-80 object-cover rounded-lg mb-6" />
      )}
      {blog.short_description && <p className="text-base text-gray-700 leading-relaxed mb-6">{blog.short_description}</p>}
      {/* Admin-written rich text, sanitised by the backend on save. */}
      <div className="rich-text" dangerouslySetInnerHTML={{ __html: blog.content }} />
    </article>
  );
};

export default BlogDetail;
