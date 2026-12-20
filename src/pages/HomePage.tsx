import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import HomeCard from "@/components/home/HomeCard";
import { selectHomeCards } from "@/components/home/homeCards";
import { MODULE_NAV_ITEMS } from "@/components/layout/navItems";
import LatestNews from "@/features/News/components/LatestNews";

// Le bandeau (Hero) est rendu par MainLayout sur « / ».
export default function HomePage() {
  const { t } = useTranslation("home");
  const cards = selectHomeCards(MODULE_NAV_ITEMS);

  return (
    <>
      <Helmet>
        <title>{t("helmet.title")}</title>
        <meta name="description" content={t("helmet.description")} />
      </Helmet>

      <section className="container mx-auto px-4 py-16">
        <div className="flex flex-wrap justify-center gap-8">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex w-full md:w-[calc((100%-4rem)/3)]"
            >
              <HomeCard card={card} />
            </div>
          ))}
        </div>
      </section>

      <LatestNews />
    </>
  );
}
