import { Music2, Youtube } from "lucide-react";
import { ArrowUpRight, Facebook, Instagram } from "@/components/site/icons";
import { luzikVideoProfiles } from "@/lib/luzik-social";
import type { LuzikSiteData } from "@/lib/luzik-settings";

export function HomeSocial({ header }: { header: LuzikSiteData["header"] }) {
  const profiles = [
    { name: "Facebook", href: header.facebookHref, Icon: Facebook, description: "Terminy kursów i aktualności szkoły", color: "bg-[#0765c6] text-white" },
    { name: "Instagram", href: header.instagramHref, Icon: Instagram, description: "Szkoła i kursanci od kulis", color: "bg-[#a82a76] text-white" },
    { name: "YouTube", href: luzikVideoProfiles.youtube, Icon: Youtube, description: "Filmy od zespołu Luzika", color: "bg-[#c51e2d] text-white" },
    { name: "TikTok", href: luzikVideoProfiles.tiktok, Icon: Music2, description: "Krótkie nagrania z życia szkoły", color: "bg-[#182632] text-white" },
  ];

  return (
    <section className="home-section bg-[#edf6fc]" aria-labelledby="luzik-social-title">
      <div className="luzik-container">
        <div className="home-section-heading">
          <h2 className="home-title" id="luzik-social-title">Luzik w mediach społecznościowych</h2>
          <p className="home-copy">Sprawdź, co dzieje się w szkole, i zobacz, jak wyglądają jazdy w Kielcach.</p>
        </div>
        <ul className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {profiles.map(({ name, href, Icon, description, color }) => (
            <li key={name} className="min-w-0">
              <a href={href} target="_blank" rel="noopener noreferrer"
                className="group flex h-full flex-col gap-3 rounded-xl border border-[#d1e2ef] bg-white p-5 text-[#182632] transition-colors hover:border-[#0075b8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0075b8]">
                <span className="flex items-center justify-between gap-3">
                  <span className={`grid size-11 place-items-center rounded-lg ${color}`}><Icon size={22} aria-hidden="true" /></span>
                  <ArrowUpRight size={20} aria-hidden="true" className="text-[#07649c] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="font-heading text-xl font-semibold">{name}</span>
                <span className="text-sm leading-6 text-[#45596b]">{description}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
