import { useTranslation } from "react-i18next";
import BlogPosts from "./_components/Blog"

const BlogPage = () => {
  const { t } = useTranslation();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 mt-24">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <h1 className="text-4xl font-bold text-secondary">{t("blog.title")}</h1>
        <p className="text-sm tex-secondary max-w-sm">{t("blog.subtitle")}</p>
      </div>

            <BlogPosts />

    </div>
  )
}

export default BlogPage