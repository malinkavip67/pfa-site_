import Image from "next/image";
import Card from "@/components/ui/Card";
import type { Partner } from "@/types/partner";

interface Props { partners: Partner[]; }

function PartnerCard({ partner }: { partner: Partner }) {
  return (
    <Card as="div" aria-label={partner.name} className="relative flex h-full min-h-[140px] flex-col overflow-hidden border-0 bg-[#09121f] px-6 py-5">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-pfa-accent/70" />
      <div>
        <div className="mb-3 flex h-10 w-[140px] items-center md:h-12 md:w-[180px]">
          {partner.logo ? (
            <Image src={partner.logo} alt={partner.name} width={180} height={48} sizes="(max-width: 767px) 140px, 180px" className={`w-full object-contain object-left grayscale brightness-0 invert opacity-80 transition duration-300 hover:grayscale-0 hover:brightness-100 hover:invert-0 hover:opacity-100 ${partner.name === "Major Auto" ? "h-8" : "h-10 md:h-12"}`} />
          ) : (
            <span className="font-display text-xl font-bold leading-tight text-slate-200">{partner.name}</span>
          )}
        </div>
        <p className="text-[13px] font-semibold leading-5 text-slate-200">{partner.category}</p>
      </div>
    </Card>
  );
}

export default function PartnersGrid({ partners }: Props) {
  return (
    <div className="space-y-10">
      {[{ title: "Бизнес-партнёры", items: partners.filter((partner) => partner.id !== "05") }, { title: "Футбол и аналитика", items: partners.filter((partner) => partner.id === "05") }].map((group) => group.items.length > 0 && <section key={group.title}><h3 className="mb-4 text-xl font-bold text-white">{group.title}</h3><div className="flex flex-wrap justify-center gap-4">{group.items.map((partner) => <div key={partner.id} className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc((100%-2rem)/3)]"><PartnerCard partner={partner} /></div>)}</div></section>)}
    </div>
  );
}
