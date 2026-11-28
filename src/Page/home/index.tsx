import AboutUs from "./_components/AboutUs"
import Awards from "./_components/Award"
import BlogPost from "./_components/BlogPost"
import FeaturedClinics from "./_components/ClinicCard"
import ConnectPlatform from "./_components/ConnectPlatform"
import FAQSection from "../../components/shared_component/Faq"
import HeroSection from "./_components/Hero"
import OurValues from "./_components/OurValues"
import Reviews from "./_components/Reviews"
import { useLanding } from "../../lib/landingApi"

/** Every section's content comes from the admin; a hidden or empty one is left out. */
const Home = () => {
  const { data: page, isLoading } = useLanding();
  return (
    <div className="md:space-y-35 space-y-20">
        <HeroSection hero={page?.hero} isLoading={isLoading} />
        {page && <AboutUs about={page.about} />}
        {page?.values && <OurValues values={page.values} />}
        {page?.awards && <Awards awards={page.awards} />}
        {page?.clinics && <FeaturedClinics {...page.clinics} />}
        {page?.reviews && <Reviews reviews={page.reviews} />}
        {page?.blog && <BlogPost {...page.blog} />}
        {page?.faq && <FAQSection />}
        {page?.banner && <ConnectPlatform banner={page.banner} />}
    </div>
  )
}

export default Home
