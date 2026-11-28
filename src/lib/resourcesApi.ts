/** The Resources menu and its pages, edited in the admin (Resources). */
import { useQuery } from "@tanstack/react-query";
import { apiGet, type ApiEnvelope } from "./apiClient";

export type ResourcePage = {
  slug: string;
  label: string;
  description: string;
  /** See resourceIcons. */
  icon: string;
  eyebrow: string;
  title: string;
  intro: string;
  checklist: string[];
};

export type Resources = {
  texts: { checklist_title: string; more_label: string; more_title: string };
  pages: ResourcePage[];
};

export const resourcePath = (slug: string) => `/${slug}`;

const MINUTE = 60 * 1000;

/** Loaded once and shared by the menu, the footer and the pages. */
export const useResources = () =>
  useQuery({
    queryKey: ["resources"],
    queryFn: async () => (await apiGet<ApiEnvelope<Resources>>("/resources/")).data,
    staleTime: MINUTE,
    retry: 1,
  });
