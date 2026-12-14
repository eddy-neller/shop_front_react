import { Link } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import logo from "@/assets/images/logo/logo-en-develop.png";

const Hero = () => {
  const { t } = useTranslation("home");

  return (
    <section className="bg-gradient-to-r from-blue-600 to-blue-800 py-20 text-white">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <img src={logo} alt="" className="mx-auto mb-6 h-20 w-auto" />
          <h1 className="mb-3 text-5xl font-bold">{t("hero.title")}</h1>
          <p className="mb-8 text-xl text-blue-100">{t("hero.subtitle")}</p>
          <p className="mb-10 text-lg leading-relaxed">
            <Trans
              ns="home"
              i18nKey="hero.intro"
              components={{
                mark: (
                  <mark className="rounded-md bg-white/15 px-1.5 py-0.5 font-semibold text-white ring-1 ring-white/25" />
                ),
              }}
            />
          </p>
          <Button
            asChild
            variant="secondary"
            size="lg"
            className="border-white/20 bg-white/10 text-white hover:bg-white/20"
          >
            <Link to="/about">{t("hero.cta")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
