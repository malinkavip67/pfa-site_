import type { Metadata } from "next";
import About from "@/components/home/About";
import AudiencePaths from "@/components/home/AudiencePaths";
import CTA from "@/components/home/CTA";
import FeaturedPlayers from "@/components/home/FeaturedPlayers";
import FeatureStatement from "@/components/home/FeatureStatement";
import Hero from "@/components/home/Hero";
import HeroStats from "@/components/home/HeroStats";
import Leadership from "@/components/home/Leadership";
import Partners from "@/components/home/Partners";
import PlayerJourney from "@/components/home/PlayerJourney";
import { partners } from "@/data/partners";
import { getPlayers } from "@/data/players";
import { getLeadership } from "@/data/leadership";
import { aboutDirections } from "@/data/services";
import { stats } from "@/data/stats";
import { createPageMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/site-settings";
import { getPublishedNews } from "@/data/news";
import NewsCard from "@/components/news/NewsCard";
import Container from "@/components/ui/Container";
import Link from "next/link";

export const metadata: Metadata = createPageMetadata({
  title: "Футбольное агентство — сопровождение карьеры игроков",
  description: "Премьер Футбольное Агентство PFA: трансферы, контракты, скаутинг, юридическая защита и развитие карьеры профессиональных футболистов.",
  path: "/",
  keywords: ["футбольное агентство", "футбольный агент", "трансферы футболистов", "карьера футболиста", "PFA"],
});

interface HomePageProps {
  searchParams: Promise<{ application?: string | string[] }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const requestedApplication = (await searchParams).application;
  const initialAudience = requestedApplication === "parent" ? "parent" : requestedApplication === "player" ? "player" : null;
  const players = await getPlayers();
  const leadership = await getLeadership();
  const settings = await getSiteSettings();
  const news = (await getPublishedNews()).slice(0, 3);
  return <><Hero settings={settings} /><HeroStats stats={stats} /><About directions={aboutDirections} /><FeatureStatement /><Leadership members={leadership} /><PlayerJourney /><AudiencePaths key={initialAudience ?? "closed"} initialAudience={initialAudience} /><FeaturedPlayers players={players} />{news.length > 0 && <section className="bg-[#070e18] py-20" aria-labelledby="latest-news-title"><Container><div className="flex flex-wrap items-end justify-between gap-5"><h2 id="latest-news-title" className="text-3xl font-extrabold text-white md:text-4xl">Новости агентства</h2><Link href="/news" className="font-bold text-pfa-accent hover:underline">Все новости →</Link></div><div className="mt-8 grid gap-5 md:grid-cols-3">{news.map((item) => <NewsCard key={item.id} item={item} />)}</div></Container></section>}<Partners partners={partners} /><CTA /></>;
}
