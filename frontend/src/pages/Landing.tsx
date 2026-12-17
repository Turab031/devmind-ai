import { GlowBackground } from "../components/ui/GlowBackground";
import { Navbar } from "../components/landing/Navbar";
import { Hero } from "../components/landing/Hero";
import { Features } from "../components/landing/Features";
import { ProductPreview } from "../components/landing/ProductPreview";
import { BuiltOn } from "../components/landing/BuiltOn";
import { FinalCta } from "../components/landing/FinalCta";
import { PageTransition } from "../components/PageTransition";

export default function Landing() {
  return (
    <PageTransition>
      <GlowBackground />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <ProductPreview />
        <BuiltOn />
      </main>
      <FinalCta />
    </PageTransition>
  );
}
