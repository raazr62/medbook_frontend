

import {
  FaInstagram,
  FaXTwitter,
  FaTiktok,
  FaLinkedinIn,
  FaLink,
} from "react-icons/fa6";
import { CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { getBlogs } from "../../../lib/blogApi";

interface RelatedBlog {
  id: number;
  date: string;
  title: string;
  image: string | null;
}

const socialLinks = [
  { icon: <FaInstagram size={14} />, href: "#" },
  { icon: <FaXTwitter size={14} />, href: "#" },
  { icon: <FaTiktok size={14} />, href: "#" },
  { icon: <FaLinkedinIn size={14} />, href: "#" },
  { icon: <FaLink size={14} />, href: "#" },
];

const BlogSidebar = () => {
  const { t, i18n } = useTranslation();
  const { data: blogResponse } = useQuery({
    queryKey: ["blogs"],
    queryFn: getBlogs,
  });

  const relatedBlogs: RelatedBlog[] =
    blogResponse?.data && blogResponse.data.length > 0
      ? blogResponse.data.slice(0, 5).map((b) => ({
          id: b.id,
          date: b.published_date
            ? new Date(b.published_date).toLocaleDateString(i18n.resolvedLanguage || "en", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "",
          title: b.title,
          image: b.image_url,
        }))
      : [];

  return (
    <aside className="w-full bg-slate-100 p-3 lg:w-56 rounded-lg shrink-0">
      {/* Social */}
      <div className="mb-6">
        <p className="text-xs font-semibold text-gray-700 mb-3">
          {t("blog.share")}
        </p>

        <div className="flex items-center gap-2 flex-wrap">
          {socialLinks.map((s, i) => (
            <a
              key={i}
              href={s.href}
              className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-blue-500 hover:border-blue-300 transition-colors"
            >
              {s.icon}
            </a>
          ))}
        </div>
      </div>

      {/* Related Blogs */}
      {relatedBlogs.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-700 mb-3">
            {t("blog.related")}
          </p>

          <div className="flex flex-col gap-4">
            {relatedBlogs.map((blog) => (
              <Link
                key={blog.id}
                to={`/blog/${blog.id}`}
                className="flex gap-3 items-start group hover:opacity-80 transition-opacity"
              >
                <div className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
                  {blog.image && <img src={blog.image} alt="" className="object-cover w-full h-full" />}
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-1 text-gray-400">
                    <CalendarDays size={11} />
                    <span className="text-[10px]">{blog.date}</span>
                  </div>

                  <p className="text-xs font-medium text-gray-800 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                    {blog.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};

export default BlogSidebar;