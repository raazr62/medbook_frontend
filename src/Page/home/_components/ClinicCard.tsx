import ClinicCard from "../../../components/clinic/ClinicCard";
import { toClinicCard } from "../../../lib/clinicDisplay";
import { useFeaturedClinics } from "../../../lib/landingApi";

/** Clinics chosen by an admin. Without any live clinic, the section is left out. */
export default function FeaturedClinics({ title, subtitle }: { title: string; subtitle: string }) {
  const { data, isLoading } = useFeaturedClinics();
  const clinics = data?.map(toClinicCard) ?? [];

  if (!isLoading && !clinics.length) return null;

  return (
    <section className="w-full bg-white py-10 sm:py-14 lg:py-16 px-4 sm:px-6">
      {/* Header */}
      <div className="text-center mb-10 sm:mb-12">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 text-primary">{title}</h2>
        <p className="text-gray-400 text-sm sm:text-base">{subtitle}</p>
      </div>

      {/* Grid */}
      <div aria-busy={isLoading} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-6xl mx-auto">
        {isLoading
          ? [1, 2, 3].map((item) => <div key={item} className="h-120 animate-pulse rounded-2xl bg-gray-100" />)
          : clinics.map((clinic) => <ClinicCard key={clinic.id} clinic={clinic} />)}
      </div>
    </section>
  );
}
