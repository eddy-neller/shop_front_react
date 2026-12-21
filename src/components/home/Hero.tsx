import { Link } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/images/logo/logo-en-develop.png";

const Hero = () => {
  const { t } = useTranslation("home");

  return (
    <section className="relative isolate overflow-hidden bg-linear-to-br from-blue-950 via-blue-900 to-slate-950 py-20 text-white md:py-28">
      {/* Décor : halos lumineux, grille estompée et filet de séparation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-32 left-1/4 size-[28rem] -translate-x-1/2 rounded-full bg-blue-500/30 blur-3xl" />
        <div className="absolute -right-24 top-1/3 size-[24rem] rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="absolute -bottom-40 left-10 size-[22rem] rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-cyan-300/60 to-transparent" />
      </div>

      <div className="container mx-auto px-4">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700">
          <div className="mb-10 flex items-center gap-4 md:gap-6">
            <div className="relative shrink-0">
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-cyan-400/40 blur-2xl"
              />
              <img
                src={logo}
                alt=""
                className="relative h-16 w-auto drop-shadow-[0_8px_24px_rgb(34_211_238/0.35)] md:h-24"
              />
            </div>
            <div className="text-left">
              <h1 className="bg-linear-to-r from-white via-blue-100 to-cyan-300 bg-clip-text pb-1 text-4xl font-bold tracking-tight text-transparent md:text-6xl">
                {t("hero.title")}
              </h1>
              <p className="mt-1 text-base text-blue-200/80 md:text-xl">
                {t("hero.subtitle")}
              </p>
            </div>
          </div>

          <p className="mb-10 text-lg leading-relaxed text-blue-50/90">
            <Trans
              ns="home"
              i18nKey="hero.intro"
              components={{
                mark: (
                  <mark className="mx-0.5 inline-block rounded-full bg-white/10 px-3 py-0.5 font-semibold text-cyan-200 ring-1 ring-inset ring-white/20 backdrop-blur-sm" />
                ),
              }}
            />
          </p>

          <Button
            asChild
            size="lg"
            className="group rounded-full bg-linear-to-r from-blue-500 to-cyan-500 px-7 text-white shadow-lg shadow-cyan-500/25 transition-shadow hover:from-blue-500 hover:to-cyan-400 hover:shadow-cyan-400/40"
          >
            <Link to="/about">
              {t("hero.cta")}
              <ArrowRight
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
