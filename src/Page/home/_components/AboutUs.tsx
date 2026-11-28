import { MoveRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import type { Landing } from "../../../lib/landingApi";

const AboutUs = ({ about }: { about: Landing["about"] }) => {
  const { t } = useTranslation();
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
        {about.image && (
          <div className="w-full max-w-xl">
            <img src={about.image} alt="" className="w-full h-auto object-cover rounded-xl" />
          </div>
        )}

        <div className="flex flex-col gap-4 text-center lg:text-start">
          <h2 className="text-primary text-3xl sm:text-4xl lg:text-[48px] leading-tight">{about.title}</h2>
          {about.heading && (
            <h3 className="flex items-center justify-center lg:justify-start gap-3">
              <MoveRight className="text-primary w-6 h-6 sm:w-7 sm:h-7 shrink-0 rtl:rotate-180" />
              <span className="text-lg sm:text-xl lg:text-[24px]">{about.heading}</span>
            </h3>
          )}
          <p className="text-sm sm:text-base text-secondary/70 max-w-lg mx-auto lg:mx-0 whitespace-pre-line">{about.text}</p>
          <Link
            to="/about-us"
            className="bg-primary text-white mt-5 text-sm sm:text-base w-full sm:w-auto lg:w-fit text-center px-8 py-2.5 rounded-md"
          >
            {t("home.learnMore")}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
