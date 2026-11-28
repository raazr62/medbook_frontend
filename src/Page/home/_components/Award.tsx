import Award_icon from "../../../../public/Icon/Award_Icon.svg"
import type { Landing } from "../../../lib/landingApi"

export default function Awards({ awards }: { awards: NonNullable<Landing["awards"]> }) {
  return (
    <section className="w-full px-6">
      <div className="max-w-7xl mx-auto">        
        {/* Heading */}
        <h2 className="text-3xl font-semibold text-primary mb-10">
          {awards.title}
        </h2>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {awards.items.map((award) => (
            <div
              key={award.id}
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300"
            >
              {/* Top Row */}
              <div className="flex items-center gap-4">
                
                {/* Icon Box */}
                <div className=" object-cover">
                  <img src={Award_icon} alt="" className="w-auto h-full object-cover" />
                </div>

                {/* Title */}
                <h3 className="text-sm font-semibold text-primary leading-snug">
                  {award.title}
                </h3>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-400 leading-relaxed mt-4">
                {award.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}