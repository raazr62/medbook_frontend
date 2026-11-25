/** Name, logo and contact details for the menu, footer and contact page (admin: System Setting, Contact). */
import { useQuery } from "@tanstack/react-query";
import { apiGet, type ApiEnvelope } from "./apiClient";

export type SocialLink = { id: number; name: string; url: string; icon: string | null };

export type Site = {
  name: string;
  description: string;
  copyright: string;
  menu_logo: string | null;
  contact: { address: string | null; email: string; phone: string } | null;
  social_media: SocialLink[];
};

export const useSite = () =>
  useQuery({
    queryKey: ["site"],
    queryFn: async () => (await apiGet<ApiEnvelope<Site>>("/about-system/")).data,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

/** "+65 6789 0123" -> "tel:+6567890123" */
export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
