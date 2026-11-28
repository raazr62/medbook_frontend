import type { IconType } from "react-icons";
import { FaFacebookF, FaInstagram, FaLink, FaLinkedinIn, FaTiktok, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { useSite, type SocialLink } from "../../lib/siteApi";

const ICONS: Record<string, { icon: IconType; color: string }> = {
  facebook: { icon: FaFacebookF, color: "#1877F2" },
  instagram: { icon: FaInstagram, color: "#E1306C" },
  linkedin: { icon: FaLinkedinIn, color: "#0A66C2" },
  tiktok: { icon: FaTiktok, color: "#111111" },
  twitter: { icon: FaXTwitter, color: "#111111" },
  whatsapp: { icon: FaWhatsapp, color: "#25D366" },
  x: { icon: FaXTwitter, color: "#111111" },
  youtube: { icon: FaYoutube, color: "#FF0000" },
};

const Picture = ({ link }: { link: SocialLink }) => {
  const known = ICONS[link.name.trim().toLowerCase()];
  if (known) return <known.icon size={17} aria-hidden />;
  return link.icon ? <img src={link.icon} alt="" className="h-4 w-4 object-contain" /> : <FaLink size={15} aria-hidden />;
};

/** Links to the site's social pages: outlined on the dark footer, or in each network's own colour. */
export default function SocialLinks({ look }: { look: "dark" | "color" }) {
  const { data } = useSite();
  const links = data?.social_media.filter(({ url }) => /^https?:\/\//i.test(url)) ?? [];
  if (!links.length) return null;
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {links.map((link) => (
        <li key={link.id}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.name}
            style={look === "color" ? { backgroundColor: ICONS[link.name.trim().toLowerCase()]?.color ?? "#64748b" } : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
              look === "color"
                ? "text-white hover:scale-110 active:scale-95"
                : "border border-[#334155] bg-[#1e2937] text-white hover:border-[#22d3ee] hover:bg-[#22d3ee]"
            }`}
          >
            <Picture link={link} />
          </a>
        </li>
      ))}
    </ul>
  );
}
