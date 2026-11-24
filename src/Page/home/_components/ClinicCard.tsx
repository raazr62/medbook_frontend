import { useQuery } from "@tanstack/react-query";
import ClinicCard from "../../../components/clinic/ClinicCard";
import { getClinics } from "../../../lib/clinicApi";
import { toClinicCard } from "../../../lib/clinicDisplay";

/** The first live clinics. Without any, the section is left out. */
export default function FeaturedClinics() {
  const { data, isLoading } = useQuery({
    queryKey: ["clinics"],
    queryFn: () => getClinics(),
  });
  const clinics = data?.clinics?.slice(0, 3).map(toClinicCard) ?? [];

  if (!isLoading && !clinics.length) return null;

  return (
    <section className="w-full bg-white py-10 sm:py-14 lg:py-16 px-4 sm:px-6">
      {/* Header */}
      <div className="text-center mb-10 sm:mb-12">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 text-primary">
          Featured Clinics
        </h2>
        <p className="text-gray-400 text-sm sm:text-base">
          Trusted and certified dialysis centers available for booking
        </p>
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
