import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import SiteBrand from "../components/site/SiteBrand";
import SocialLinks from "../components/site/SocialLinks";
import { useRoleLink } from "../lib/roleLink";
import { resourcePath, useResources } from "../lib/resourcesApi";
import { phoneHref, useSite } from "../lib/siteApi";

/** Resource pages linked here, while an admin shows them. */
const RESOURCE_LINKS = [
  { slug: "book-dialysis-abroad", label: "Dialysis Abroad" },
  { slug: "travel-insurance", label: "Travel Insurance" },
  { slug: "faqs", label: "Help & FAQ" },
];

export default function Footer() {
  const { t } = useTranslation();
  const roleLink = useRoleLink();
  const { data: site } = useSite();
  const contact = site?.contact;
  const { data: resources } = useResources();
  const shown = new Set(resources?.pages.map(({ slug }) => slug));

  return (
    <footer className="bg-[#0f172a] text-white mt-30 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          
          {/* Logo & Description */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <Link to="/" className="flex items-center gap-2 group">
              <SiteBrand
                logoClassName="h-12 w-auto transition-transform group-hover:scale-110 duration-300"
                nameClassName="text-2xl font-semibold tracking-tighter text-primary"
              />
            </Link>
            </div>
            
            <p className="text-gray-400 text-[15px] leading-relaxed max-w-md">
              {site?.description}
            </p>

            {/* Social Icons with Animation */}
            <div className="mt-8">
              <SocialLinks look="dark" />
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-semibold mb-5 text-lg">Quick Links</h3>
            <ul className="space-y-3 text-gray-400 text-[15px]">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/see-all-clinic" className="hover:text-white transition-colors">Find Clinics</Link></li>
              {roleLink && <li><Link to={roleLink.to} className="hover:text-white transition-colors">{t(`nav.${roleLink.id}`)}</Link></li>}
              <li><Link to="/about-us" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Legal & Resources */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-semibold mb-5 text-lg">Resources</h3>
            <ul className="space-y-3 text-gray-400 text-[15px]">
              <li><Link to="/blog" className="hover:text-white transition-colors">Health Blog</Link></li>
              {RESOURCE_LINKS.filter(({ slug }) => shown.has(slug)).map(({ slug, label }) => (
                <li key={slug}><Link to={resourcePath(slug)} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <h3 className="text-white font-semibold mb-5 text-lg">Contact Information</h3>
            <div className="space-y-4 text-gray-400 text-[15px]">
              {contact?.phone && <p dir="ltr" className="text-start"><a href={phoneHref(contact.phone)} className="hover:text-white transition-colors">{contact.phone}</a></p>}
              {contact?.email && <p className="break-all"><a href={`mailto:${contact.email}`} className="hover:text-white transition-colors">{contact.email}</a></p>}
              {contact?.address && <p className="whitespace-pre-line">{contact.address}</p>}
            </div>
          </div>
        </div>

        {/* Bottom Divider */}
        <div className="border-t border-gray-800 mt-16 pt-8">
          <div className="text-center gap-4 text-sm text-gray-500">
            <p>{site?.copyright}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}