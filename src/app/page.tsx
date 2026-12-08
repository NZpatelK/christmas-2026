import Nav from "@/components/home/Nav";
import ChristmasHero from "@/components/home/ChristmasHero";
import ChristmasInspiration from "@/components/home/ChristmasInspiration";
import ChristmasQuotes from "@/components/home/ChristmasQuotes";
import ChristmasCardCreator from "@/components/creator/ChristmasCardCreator";
import Footer from "@/components/home/Footer";
import SnowCanvas from "@/components/snow/SnowCanvas";
import FxCanvas from "@/components/fx/FxCanvas";
import Toasts from "@/components/layout/Toasts";
import Loader from "@/components/home/Loader";

export default function Home() {
  return (
    <>
      <Loader />
      {/* without JavaScript the loading screen could never finish, so hide it */}
      <noscript>
        <style>{"[data-loader]{display:none!important}"}</style>
      </noscript>
      <a href="#create" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-night">
        Skip to the card maker
      </a>
      <Nav />
      <main className="relative">
        <ChristmasHero />
        <ChristmasInspiration />
        <ChristmasQuotes />
        <ChristmasCardCreator />
      </main>
      <Footer />
      <SnowCanvas />
      <FxCanvas />
      <Toasts />
    </>
  );
}
