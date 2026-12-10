import { CalendarDays, CreditCard, IdCard, MapPin, Tag } from "lucide-react";
import { franchiseHome as c } from "../../config/franchiseHome";
import { scrollToSearch } from "./scrollToSearch";
import { nxtBenefits } from "../../config/benefits";

// Spec values like "120 km" count up from 0 when they scroll in (see useHomeMotion).
const countAttrs = (value) => {
  const m = String(value).match(/^(\d+)(\s*[a-z/]+)$/i);
  return m ? { "data-count": m[1], "data-suf": m[2] } : {};
};

const FeatureCards = ({ features }) => (
  <div className="home-feat mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
    {features.map((g) =>
      g.fit === "circle" ? (
        <figure key={g.src} className="m-0 flex flex-col items-center overflow-hidden rounded-[16px] bg-[#1c1a26] px-1.5 pb-3 pt-3">
          <img src={g.src} alt={g.alt} loading="lazy" className="block aspect-square w-[72%] rounded-full object-contain ring-1 ring-white/15" />
          <figcaption className="mt-2 text-center text-[11px] font-bold leading-snug text-white">{g.caption}</figcaption>
        </figure>
      ) : (
        <figure key={g.src} className="relative m-0 overflow-hidden rounded-[16px]">
          <img
            src={g.src}
            alt={g.alt}
            loading="lazy"
            className={`block aspect-square w-full ${g.fit === "contain" ? "bg-[#f4f3f6] object-contain p-3 pb-9" : "object-cover"}`}
          />
          <figcaption className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2.5 pt-8 text-[12px] font-bold leading-snug">
            {g.caption}
          </figcaption>
        </figure>
      )
    )}
  </div>
);

// The model: name, headline specs and the feature close-ups on the left, one large shot on the right.
export const ScooterSpotlight = () => {
  const shot = c.model.heroShot ?? c.model.cutout;
  const features = c.model.gallery;
  return (
    <section id="scooter" className="bg-[#0f0d16] px-[clamp(16px,5vw,80px)] text-white">
      <div className="mx-auto max-w-[1180px]">
        <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-display m-0">{c.model.name}</h2>
            <div className="mt-4 grid grid-cols-2 gap-x-10 gap-y-3">
              {c.model.specs.map((s) => (
                <div key={s.label}>
                  <p className="font-display m-0 text-[clamp(34px,4vw,44px)] normal-case leading-none tabular-nums" {...countAttrs(s.value)}>
                    {s.value}
                  </p>
                  <p className="m-0 text-[14px] text-[#b8b3c4]">{s.label}</p>
                </div>
              ))}
            </div>
            {features.length > 0 && <FeatureCards features={features} />}
          </div>
          {shot && (
            <div className="home-shot flex items-end justify-center px-6 [background:radial-gradient(closest-side,#3a3550_0%,#0f0d16_100%)]">
              <img src={shot} alt={c.model.name} className="max-h-full w-full object-contain" />
            </div>
          )}
        </div>
        <a
          href="#hero-search"
          onClick={scrollToSearch}
          className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 bg-[#1c1a26] px-[18px] text-[13px] font-bold text-white hover:bg-[#2a2538] hover:text-white"
        >
          <CalendarDays size={16} aria-hidden="true" />
          Rent Now
        </a>
      </div>
    </section>
  );
};

// Benefit cards, evenly in one row, in the "More BLive NXT" card style: centred title, text
// and button on a dark gradient, the picture standing at the foot of the card.
// Text comes from the shared NXT benefits (config/benefits.js); pictures from the franchise.
const benefitPicture = (b) => {
  if (b.photo === "city") return { src: c.heroImage, alt: `${c.city} skyline`, fit: "cover" };
  if (b.photo === "bike") return { src: b.image ?? c.tileImage, alt: c.model.name, fit: b.image ? "contain" : "cover" };
  return { src: b.image ?? c.model.cutout, alt: c.model.name, fit: "contain" };
};

const BenefitCard = ({ b }) => {
  const pic = benefitPicture(b);
  const title = Array.isArray(b.title) ? b.title : [b.title];
  return (
    <article className="home-ben flex flex-col items-center overflow-hidden rounded-[20px] bg-[linear-gradient(180deg,#0f0d16_0%,#1d1a26_45%,#6c6878_100%)] px-5 pt-[26px] text-center text-white">
      <h3 className="font-display m-0">
        {title.map((t, i) => (
          <span key={t}>
            {i > 0 && <br />}
            {t}
          </span>
        ))}
      </h3>
      <p className="m-0 mt-2 max-w-[250px] text-[#e1dde8]">{b.body}</p>
      {b.photo === "city" && c.monthlySaving && (
        // Sits where the other cards' buttons do, so the rows line up.
        <span className="home-ben-btn rounded-full border-2 border-[var(--accent)] bg-[var(--accent)] font-bold">Save {c.monthlySaving}/month</span>
      )}
      {b.cta && (
        <a
          href={b.cta.href}
          onClick={b.cta.href === "#plans" ? undefined : scrollToSearch}
          className="home-ben-btn rounded-full border-2 border-white font-bold text-white hover:bg-white hover:text-[#0f0d16]"
        >
          {b.cta.label}
        </a>
      )}
      {pic.src && (
        <img
          src={pic.src}
          alt={pic.alt}
          loading="lazy"
          className={
            pic.fit === "contain"
              ? "home-ben-cut mt-auto block w-full object-contain object-bottom"
              : "home-ben-photo -mx-5 mt-auto block w-[calc(100%+40px)] max-w-none object-cover [mask-image:linear-gradient(180deg,transparent_0%,#000_35%)]"
          }
        />
      )}
    </article>
  );
};

export const BenefitTiles = () => {
  const tiles = (c.benefits ?? nxtBenefits).filter((b) => b.photo);
  return (
    <section className="home-bens px-[clamp(16px,5vw,80px)]">
      <div className="mx-auto mb-10 max-w-[1180px]">
        <h2 className="font-display m-0 text-[#0f0d16]">Why EV rentals make sense</h2>
        <p className="m-0 mt-4 text-[17px] text-[#4c4750]">No fuel bills, no EMIs and no long commitments. Just ride.</p>
      </div>
      <div
        className="mx-auto grid max-w-[1180px] grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[repeat(var(--n),minmax(0,1fr))]"
        style={{ "--n": tiles.length }}
      >
        {tiles.map((b) => (
          <BenefitCard key={b.icon} b={b} />
        ))}
      </div>
    </section>
  );
};

// Step icons, picked from the step title.
const stepIcon = (title) => {
  const t = title.toLowerCase();
  if (/date|time/.test(t)) return CalendarDays;
  if (/plan/.test(t)) return Tag;
  if (/pay/.test(t)) return CreditCard;
  if (/verif|licen|document/.test(t)) return IdCard;
  return MapPin;
};

export const HomeSteps = () => (
  <section className="home-steps bg-[#f1f0f4] px-[clamp(16px,5vw,80px)]">
    <div className="mx-auto max-w-[1180px]">
      <h2 className="font-display m-0 text-[#0f0d16]">Get Your EV in Minutes</h2>
      <ol className="m-0 mt-9 list-none p-0">
        {c.steps.map((s, i) => {
          const Icon = stepIcon(s.title);
          return (
            <li key={s.title}>
              <span className="home-step-ic" data-n={String(i + 1).padStart(2, "0")}>
                <Icon size={26} aria-hidden="true" />
              </span>
              <p className="m-0 text-[17px] font-bold leading-snug text-[#1c1a22]">{s.title}</p>
              <p className="m-0 mt-[6px] text-[15px] leading-normal text-[#5a5562]">{s.body}</p>
            </li>
          );
        })}
      </ol>
      <a
        href="#hero-search"
        onClick={scrollToSearch}
        className="mt-8 inline-flex min-h-12 items-center rounded-[14px] bg-[var(--accent)] px-6 text-[16px] font-bold text-white hover:bg-[var(--accent-hover)] hover:text-white"
      >
        Check dates and price
      </a>
    </div>
  </section>
);
