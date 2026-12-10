import SearchBar from "../../components/SearchBar";
import { franchiseHome as c } from "../../config/franchiseHome";

// Hero with the live search. The search card sits inside the hero (half over its bottom
// padding) so it never covers the band below. The two rental types are explained under it.
const HomeHero = () => (
  <section
    id="hero"
    className="home-hero-bg relative px-[clamp(16px,5vw,80px)] pb-[56px] pt-[112px] text-white md:pb-[72px] md:pt-[128px]"
  >
    <div className="mx-auto max-w-[1180px]">
      <h1 className="font-display m-0 max-w-[900px]">{c.headline}</h1>
      {c.heroSub && <p className="home-hero-sub m-0 mt-4">{c.heroSub}</p>}
    </div>
    <div id="hero-search" className="relative mx-auto mt-8 max-w-[1180px] md:mt-12">
      <SearchBar singleHub />
      <p className="m-0 mt-[14px] text-[13px] leading-[1.6] text-white/80">
        *<b>Fixed rental</b>: rent for a fixed period you choose. &nbsp; *<b>Subscription</b>: auto-renews every cycle until you
        cancel, at the lowest rate.
      </p>
    </div>
  </section>
);

export default HomeHero;
