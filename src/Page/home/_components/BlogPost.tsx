import { useQuery } from "@tanstack/react-query";
import BlogCards from "../../../components/blog/BlogCards";
import { getBlogs } from "../../../lib/blogApi";

/** The newest posts. Without any, the section is left out. */
export default function BlogPosts({ label, title }: { label: string; title: string }) {
  const { data } = useQuery({ queryKey: ["blogs"], queryFn: getBlogs });
  const posts = data?.data.slice(0, 3) ?? [];

  if (!posts.length) return null;

  return (
    <section className="w-full bg-white py-10 px-6">
      <div className="text-center mb-12">
        <p className="text-base text-primary font-bold tracking-widest mb-2">{label}</p>
        <h2 className="text-3xl sm:text-[45px] leading-tight font-extrabold text-secondary">{title}</h2>
      </div>
      <BlogCards posts={posts} />
    </section>
  );
}
