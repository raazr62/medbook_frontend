import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import BlogCards from "../../../components/blog/BlogCards";
import { getBlogs } from "../../../lib/blogApi";
import { errorMessage } from "../../../lib/errorMessage";

export default function BlogPosts() {
  const { t } = useTranslation();
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["blogs"], queryFn: getBlogs });
  const posts = data?.data ?? [];

  return (
    <section className="w-full bg-white py-10 px-6">
      {isLoading && (
        <div aria-busy="true" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => <div key={item} className="h-96 animate-pulse rounded-2xl bg-gray-100" />)}
        </div>
      )}
      {isError && <p role="alert" className="text-center text-sm text-red-600">{errorMessage(error, t("blog.failed"))}</p>}
      {!isLoading && !isError && !posts.length && <p className="text-center text-gray-500">{t("blog.none")}</p>}
      {posts.length > 0 && <BlogCards posts={posts} withSummary />}
    </section>
  );
}
