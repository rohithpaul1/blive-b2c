import { ArrowRight, Briefcase, FileX, GraduationCap, Package, Star, Zap } from "lucide-react";
import { franchiseHome as c } from "../../config/franchiseHome";
import { rideSmarter, riderTypes } from "../../config/benefits";
import { scrollToSearch } from "./scrollToSearch";

const ICONS = { star: Star, doc: FileX, zap: Zap, box: Package, cap: GraduationCap, briefcase: Briefcase };

// "Ride smarter": the pitch on the left, three staggered reason cards on the right.
export const RideSmarter = () => (
  <section className="home-ab-band">
    <div className="home-ab">
      <div>
        <h2 className="font-display">
          Ride smarter with <em>{c.brand}</em>
        </h2>
        <p className="lead">
          Premium electric scooters at {c.city}&apos;s best prices, booked from your phone in minutes.
        </p>
        <a className="cta" href="#hero-search" onClick={scrollToSearch}>
          Rent now <ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
      <div className="cards">
        {rideSmarter.map((r, i) => {
          const Icon = ICONS[r.icon];
          return (
            <div key={r.title} className="cd home-lift">
              <span className="ic">
                <Icon size={24} aria-hidden="true" />
              </span>
              <div>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </div>
              <span className="no" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

// "Made for every kind of rider": one card per rider type, a 3D render on top.
export const RiderTypes = () => (
  <section className="home-who px-[clamp(16px,5vw,80px)]">
    <div className="mx-auto max-w-[1180px]">
      <h2 className="font-display m-0 text-[#0f0d16]">Made for every kind of rider</h2>
      <p className="m-0 mt-4 text-[17px] text-[#4c4750]">Different days, different needs. One easy way to ride.</p>
      <div className="home-who-grid">
        {riderTypes(c).map((r) => {
          const Icon = ICONS[r.icon];
          return (
            <div key={r.id} className="home-who-card home-lift">
              <img className="home-who-img" src={r.image} alt={r.alt} width="800" height="600" loading="lazy" />
              <p className="home-who-tag">
                <span className="home-who-ic">
                  <Icon size={20} aria-hidden="true" />
                </span>
                {r.tag}
              </p>
              <h3>
                {r.title[0]}
                <br />
                {r.title[1]}
              </h3>
              <p className="d">{r.body}</p>
            </div>
          );
        })}
      </div>
      <a
        href="#plans"
        className="mt-7 inline-flex min-h-12 items-center rounded-[14px] bg-[var(--accent)] px-6 text-[16px] font-bold text-white hover:bg-[var(--accent-hover)] hover:text-white"
      >
        Find your plan
      </a>
    </div>
  </section>
);
