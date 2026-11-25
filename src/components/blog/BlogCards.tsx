import { motion } from "framer-motion";
import { BookOpen, Link as LinkIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { BlogListItem } from "../../lib/blogApi";

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.15 } } };
const card = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

/** Blog posts on the landing page and the blog page. */
export default function BlogCards({ posts, withSummary = false }: { posts: BlogListItem[]; withSummary?: boolean }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const date = new Intl.DateTimeFormat(i18n.resolvedLanguage || "en", { dateStyle: "long" });

  return (
    <motion.div
      className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
    >
      {posts.map((post) => (
        <motion.article
          key={post.id}
          variants={card}
          whileHover={{ y: -6, boxShadow: "0 16px 40px rgba(0,0,0,0.10)" }}
          onClick={() => navigate(`/blog/${post.id}`)}
          className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#f0f4f8] bg-white shadow-[0_2px_16px_rgba(0,0,0,0.07)] transition-colors hover:border-sky-200"
        >
          <div className="flex h-55 items-center justify-center overflow-hidden bg-sky-50 text-sky-200">
            {post.image_url ? (
              <img src={post.image_url} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            ) : (
              <BookOpen size={56} aria-hidden />
            )}
          </div>

          <div className="flex flex-1 flex-col px-5 pt-4 pb-6">
            <div className="mb-4 flex min-h-7 items-center justify-between gap-3">
              <span className="text-xs text-gray-400">{date.format(new Date(`${post.published_date}T00:00:00`))}</span>
              <div className="flex items-center gap-2">
                {post.social_links.slice(0, 4).map((link, index) => (
                  <a
                    key={`${link.link}-${index}`}
                    href={link.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform_name}
                    onClick={(e) => e.stopPropagation()}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#d0dde8] text-[#b0c4d8] transition-colors hover:border-[#4fc3f7]"
                  >
                    <LinkIcon size={14} aria-hidden />
                  </a>
                ))}
              </div>
            </div>
            <h3 className="mb-5 text-sm leading-relaxed font-bold break-words text-[#1a2e3b] transition-colors group-hover:text-sky-500">{post.title}</h3>
            {withSummary && post.short_description && <p className="mb-4 text-xs leading-relaxed text-gray-500">{post.short_description}</p>}
            <Link
              to={`/blog/${post.id}`}
              onClick={(e) => e.stopPropagation()}
              className="mt-auto block border-t border-[#f0f4f8] pt-4 text-xs font-semibold text-gray-500 hover:text-secondary hover:underline"
            >
              {t("home.learnMore")}
            </Link>
          </div>
        </motion.article>
      ))}
    </motion.div>
  );
}
