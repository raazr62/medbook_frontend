import { Target, Eye } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { AboutMissionVision } from "../../../lib/aboutApi";

const img1 = "/Images/our_mission.png";
const img2 = "/Images/our_vission.png";

type MissionVisionProps = {
  items?: AboutMissionVision[];
};

const MissionVision = ({ items }: MissionVisionProps) => {
  const { t } = useTranslation();
  const mission = items?.find((item) => item.section_type === "mission") ?? {
    title: t("about.missionTitle"), description: t("about.missionText"), image: img1,
  };
  const vision = items?.find((item) => item.section_type === "vision") ?? {
    title: t("about.visionTitle"), description: t("about.visionText"), image: img2,
  };

  return (
    <section className="w-full  px-6 bg-white">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">

        {/* Row 1 — Image Left, Mission Right */}
        <div className="flex flex-col md:flex-row gap-6 items-stretch">
          {/* Doctor Image */}
          <div className="w-full md:w-[47%] rounded-2xl overflow-hidden min-h-80">
            <img
              src={mission.image}
              alt={mission.title}
              width={600}
              height={420}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Mission Card */}
          <div className="w-full md:w-[53%] bg-gray-50 rounded-2xl p-8 flex flex-col justify-center">
            {/* Green icon */}
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Target className="w-5 h-5 text-emerald-500" strokeWidth={1.5} />
            </div>

            <h2 className="text-2xl font-bold text-emerald-500 mb-4">
              {mission.title}
            </h2>

            <p className="text-sm text-gray-600 leading-relaxed text-justify">
              {mission.description}
            </p>
          </div>
        </div>

        {/* Row 2 — Vision Left, Image Right */}
        <div className="flex flex-col md:flex-row gap-6 items-stretch">
          {/* Vision Card */}
          <div className="w-full md:w-[53%] bg-gray-50 rounded-2xl p-8 flex flex-col justify-center">
            {/* Blue icon */}
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <Eye className="w-5 h-5 text-primary" strokeWidth={1.5} />
            </div>

            <h2 className="text-2xl font-bold text-primary mb-4">
              {vision.title}
            </h2>

            <p className="text-sm text-gray-600 leading-relaxed text-justify">
              {vision.description}
            </p>
          </div>

          {/* Doctor Image */}
          <div className="w-full md:w-[47%] rounded-2xl overflow-hidden min-h-80">
            <img
              src={vision.image}
              alt={vision.title}
              width={600}
              height={420}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

      </div>
    </section>
  );
};

export default MissionVision;
