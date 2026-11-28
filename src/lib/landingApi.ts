/** The landing page's content, edited in the admin (Landing Page). Hidden sections are `null`. */
import { useQuery } from "@tanstack/react-query";
import { apiGet, type ApiEnvelope } from "./apiClient";
import type { ClinicListItem } from "./clinicApi";

export type LandingHero = {
  title: string;
  subtitle: string;
  image: string | null;
  phone_label: string;
  phone: string;
  clinic_count: string;
  clinic_count_text: string;
  photos: string[];
};

type Card = { id: number; title: string; description: string };

export type LandingReview = {
  id: number;
  name: string;
  location: string;
  photo: string | null;
  text: string;
  rating: number;
};

export type Landing = {
  hero: LandingHero;
  about: { title: string; heading: string; text: string; image: string | null };
  values: { title: string; subtitle: string; items: Card[] } | null;
  awards: { title: string; items: Card[] } | null;
  clinics: { title: string; subtitle: string } | null;
  reviews: { title: string; subtitle: string; items: LandingReview[] } | null;
  blog: { label: string; title: string } | null;
  faq: { label: string; title: string } | null;
  banner: { label: string; title: string; text: string } | null;
};

const MINUTE = 60 * 1000;

export const useLanding = () =>
  useQuery({
    queryKey: ["landing"],
    queryFn: async () => (await apiGet<ApiEnvelope<Landing | null>>("/landing/")).data,
    staleTime: MINUTE,
    retry: 1,
  });

/** The clinics an admin chose, filled up with other live clinics. */
export const useFeaturedClinics = () =>
  useQuery({
    queryKey: ["clinics", "featured"],
    queryFn: async () => (await apiGet<ApiEnvelope<{ clinics: ClinicListItem[] }>>("/clinics/featured/")).data.clinics,
  });
