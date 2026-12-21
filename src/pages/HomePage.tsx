import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import LatestNews from "@/features/News/components/LatestNews";

// Le bandeau (Hero) est rendu par MainLayout sur « / ».
export default function HomePage() {
  const { t } = useTranslation("home");

  return (
    <>
      <Helmet>
        <title>{t("helmet.title")}</title>
        <meta name="description" content={t("helmet.description")} />
      </Helmet>

      <LatestNews />
    </>
  );
}
