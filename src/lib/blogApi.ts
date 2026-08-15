const API_BASE_URL = "https://alrahman87.softvencealpha.com/api";

type ApiErrorBody = {
  message?: string;
  detail?: string;
  error?: string;
};

export type BlogSocialLink = {
  platform_name: string;
  link: string;
};

export type BlogListItem = {
  id: number;
  language: number;
  language_code: string;
  language_name: string;
  title: string;
  image_url: string | null;
  short_description: string;
  published_date: string;
  social_links: BlogSocialLink[];
};

export type BlogDetailItem = BlogListItem & {
  content: string;
};

export type BlogListResponse = {
  message: string;
  requested_language: string;
  count: number;
  data: BlogListItem[];
};

export type BlogDetailResponse = {
  message: string;
  blog_detail: BlogDetailItem;
};

export class BlogApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "BlogApiError";
    this.status = status;
  }
}

const parseJson = async <T>(response: Response): Promise<T | null> => {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
};

const extractErrorMessage = (body: ApiErrorBody | null) =>
  body?.message ?? body?.detail ?? body?.error ?? "Unable to load blogs.";

export const getBlogs = async () => {
  const response = await fetch(`${API_BASE_URL}/blogs/`);
  const body = await parseJson<BlogListResponse & ApiErrorBody>(response);

  if (!response.ok || !body) {
    throw new BlogApiError(extractErrorMessage(body), response.status);
  }

  return body;
};

export const getBlogDetails = async (blogId: string | number) => {
  const response = await fetch(
    `${API_BASE_URL}/blogs/${encodeURIComponent(String(blogId))}/`
  );
  const body = await parseJson<BlogDetailResponse & ApiErrorBody>(response);

  if (!response.ok || !body) {
    throw new BlogApiError(extractErrorMessage(body), response.status);
  }

  return body.blog_detail;
};
