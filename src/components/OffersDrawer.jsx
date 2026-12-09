import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronDown, Gift, Lock, Check, X } from "lucide-react";
import { getAPI } from "../caller/axiosUrls";

// Offers drawer: slides in from the right at checkout. Typed code + Apply on
// top, then the offers this booking qualifies for (biggest saving first, the
// first one marked Best offer), then locked offers with what unlocks them.
// Rules and savings come from the server (b2c/booking:couponCatalog).

const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const offLabel = (c) => (c.discountType === "percentage" ? `${c.discountValue}% off` : `${inr(c.discountValue)} off`);
const ctxParam = (ctx) => (ctx ? `couponContext=${encodeURIComponent(JSON.stringify(ctx))}` : "");

const toApplied = (c) => ({
  promocode: c.code,
  discountAmount: Number(c.saving ?? c.discountValue),
  discountLabel: c.saving != null ? `${inr(c.saving)} off` : offLabel(c),
  discountType: c.discountType,
  discountValue: Number(c.discountValue),
  couponId: c.id,
  couponData: c,
});

function Ribbon({ coupon, tone }) {
  const [big, ...rest] = offLabel(coupon).split(" ");
  return (
    <div
      aria-hidden="true"
      className={`offer-ribbon flex w-[76px] shrink-0 flex-col items-center justify-start pt-[16px] pb-[22px] text-center text-white ${tone}`}
    >
      <span className="text-[20px] font-extrabold leading-none tracking-[-0.02em]">{big}</span>
      <span className="mt-[4px] text-[11px] font-semibold uppercase tracking-[0.08em] opacity-90">{rest.join(" ")}</span>
    </div>
  );
}

function OfferCard({ coupon, best, applied, locked, onApply, onRemove }) {
  const [open, setOpen] = useState(false);
  const terms = coupon.terms ?? [];
  return (
    <article
      className={`overflow-hidden rounded-[16px] border bg-white transition-shadow ${
        applied
          ? "border-[var(--accent)] shadow-[0_0_0_3px_var(--accent-tint-13)]"
          : best
            ? "border-[var(--accent-tint-35)] shadow-[0_10px_28px_-18px_rgba(28,26,34,0.45)]"
            : "border-[#e3e0e8]"
      } ${locked ? "opacity-[0.92]" : ""}`}
    >
      <div className="flex">
        <div className="min-w-0 flex-1 px-[18px] pb-[14px]">
          {best && !locked ? (
            <span className="-ml-[18px] mb-[12px] inline-flex items-center gap-[6px] rounded-br-[10px] bg-[var(--accent)] px-[14px] py-[6px] text-[11px] font-bold uppercase tracking-[0.08em] text-white">
              <Gift className="size-[13px]" aria-hidden="true" /> Best offer
            </span>
          ) : (
            <div className="h-[16px]" />
          )}
          <p className="m-0 flex items-center gap-[8px] text-[17px] font-extrabold tracking-[0.02em] text-[#1c1a22]">
            {locked && <Lock className="size-[15px] text-[#8a8592]" aria-hidden="true" />}
            {coupon.code}
          </p>
          <p className="m-0 mt-[4px] text-[14px] font-medium text-[#3d3846]">
            {coupon.name || coupon.description || offLabel(coupon)}
          </p>
          {locked ? (
            <p className="m-0 mt-[10px] inline-flex rounded-[8px] bg-[var(--accent-tint-9)] px-[10px] py-[6px] text-[12px] font-semibold text-[var(--accent-hover)]">
              {coupon.lockedReason}
            </p>
          ) : coupon.saving != null ? (
            <p className="m-0 mt-[6px] text-[13px] font-semibold text-[#1C840F]">
              You save {inr(coupon.saving)} on this booking
            </p>
          ) : null}
          {terms.length > 0 && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="mt-[8px] flex items-center gap-[4px] text-[12px] font-semibold text-[#5a5562] hover:text-[#1c1a22]"
            >
              {open ? "Hide details" : "View details"}
              <ChevronDown className={`size-[14px] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
          )}
          {open && (
            <ul className="m-0 mt-[8px] flex list-none flex-col gap-[6px] p-0 text-[12px] leading-[1.45] text-[#5a5562]">
              {terms.map((t) => (
                <li key={t} className="flex gap-[8px]">
                  <span className="mt-[6px] size-[4px] shrink-0 rounded-full bg-[#a8a3ae]" />
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Ribbon coupon={coupon} tone={locked ? "bg-[#a8a3ae]" : best ? "bg-[var(--accent)]" : "bg-[#1c1a22]"} />
      </div>
      {!locked && (
        <div className="mx-[18px] border-t border-dashed border-[#dcd8e1]">
          {applied ? (
            <div className="flex h-[48px] items-center justify-between">
              <span className="inline-flex items-center gap-[6px] text-[13px] font-bold uppercase tracking-[0.06em] text-[#1C840F]">
                <Check className="size-[16px]" aria-hidden="true" /> Applied
              </span>
              <button type="button" onClick={onRemove} className="text-[13px] font-semibold text-[#5a5562] hover:text-[#1c1a22]">
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onApply}
              className="h-[48px] w-full text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent)] transition-colors hover:text-[var(--accent-hover)]"
            >
              Apply
            </button>
          )}
        </div>
      )}
    </article>
  );
}

const OffersDrawer = ({ onClose, appliedCode, setAppliedPromocode, couponContext }) => {
  const [offers, setOffers] = useState({ coupons: [], locked: [] });
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [justApplied, setJustApplied] = useState(null);
  const [shown, setShown] = useState(false);
  const inputRef = useRef(null);

  const close = () => {
    setShown(false);
    setTimeout(onClose, 200);
  };

  useEffect(() => {
    requestAnimationFrame(() => setShown(true));
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await getAPI(`/vehicle-plan/offers?${ctxParam(couponContext)}`);
        if (live && res?.status === "success") setOffers({ coupons: res.data?.coupons ?? [], locked: res.data?.locked ?? [] });
      } catch (e) {
        console.error("Error loading offers:", e);
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const apply = (coupon) => {
    setAppliedPromocode(toApplied(coupon));
    setJustApplied(coupon);
    setTimeout(close, 1100);
  };

  const applyTyped = async (e) => {
    e?.preventDefault();
    const wanted = code.trim().toUpperCase();
    if (!wanted || checking) return;
    setError("");
    const listed = offers.coupons.find((c) => c.code.toUpperCase() === wanted);
    if (listed) return apply(listed);
    setChecking(true);
    try {
      const res = await getAPI(`/vehicle-plan/check-coupon?code=${encodeURIComponent(wanted)}&${ctxParam(couponContext)}`);
      const data = res?.data;
      if (data?.valid && data.coupon) apply(data.coupon);
      else setError(data?.reason || "This code isn't valid");
    } catch {
      setError("Couldn't check this code. Try again.");
    } finally {
      setChecking(false);
    }
  };

  const { coupons, locked } = offers;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby="offers-title">
      <div
        onClick={close}
        className={`absolute inset-0 bg-[#0f0d16]/45 transition-opacity duration-200 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-[#f6f5f8] shadow-[-24px_0_60px_-30px_rgba(15,13,22,0.5)] transition-transform duration-200 ease-out ${
          shown ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-center gap-[12px] border-b border-[#ebe8ef] bg-white px-[20px] py-[16px]">
          <button
            type="button"
            onClick={close}
            aria-label="Back to checkout"
            className="-ml-[6px] flex size-[36px] items-center justify-center rounded-full text-[#1c1a22] hover:bg-[#f4f3f6]"
          >
            <ChevronLeft className="size-[22px]" />
          </button>
          <h2 id="offers-title" className="font-display m-0 text-[30px] leading-none text-[#0f0d16]">
            Offers
          </h2>
        </header>

        <div className="flex-1 overflow-y-auto px-[20px] pb-[32px] pt-[20px]">
          <form
            onSubmit={applyTyped}
            className={`flex h-[56px] items-center rounded-[14px] border bg-white pl-[16px] pr-[6px] transition-colors focus-within:border-[var(--accent)] ${
              error ? "border-[#d92d20]" : "border-[#e3e0e8]"
            }`}
          >
            <input
              ref={inputRef}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError("");
              }}
              placeholder="Enter coupon code"
              aria-label="Coupon code"
              aria-invalid={Boolean(error)}
              className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold tracking-[0.04em] text-[#1c1a22] outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-[#a8a3ae]"
            />
            {code && (
              <button
                type="button"
                aria-label="Clear code"
                onClick={() => {
                  setCode("");
                  setError("");
                  inputRef.current?.focus();
                }}
                className="mr-[2px] flex size-[28px] items-center justify-center rounded-full text-[#8a8592] hover:bg-[#f4f3f6]"
              >
                <X className="size-[15px]" />
              </button>
            )}
            <button
              type="submit"
              disabled={!code.trim() || checking}
              className="h-[44px] rounded-[10px] px-[16px] text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--accent)] transition-colors hover:bg-[var(--accent-tint-9)] disabled:text-[#b9b5bf] disabled:hover:bg-transparent"
            >
              {checking ? "Checking" : "Apply"}
            </button>
          </form>
          {error && (
            <p role="alert" className="m-0 mt-[8px] px-[4px] text-[13px] font-medium text-[#b42318]">
              {error}
            </p>
          )}

          {justApplied && (
            <div className="mt-[16px] flex items-center gap-[12px] rounded-[14px] bg-[#e9f6e7] px-[16px] py-[14px] text-[#14600b]">
              <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-[#1C840F] text-white">
                <Check className="size-[18px]" />
              </span>
              <p className="m-0 text-[14px] font-semibold">
                {justApplied.code} applied
                {justApplied.saving != null ? ` · you save ${inr(justApplied.saving)}` : ""}
              </p>
            </div>
          )}

          {loading ? (
            <div className="mt-[24px] flex flex-col gap-[14px]">
              {[0, 1].map((i) => (
                <div key={i} className="h-[150px] animate-pulse rounded-[16px] bg-white" />
              ))}
            </div>
          ) : (
            <>
              {coupons.length > 0 && (
                <section className="mt-[24px]">
                  <h3 className="m-0 mb-[12px] text-[12px] font-bold uppercase tracking-[0.1em] text-[#6a6573]">
                    Available for this booking
                  </h3>
                  <div className="flex flex-col gap-[14px]">
                    {coupons.map((c, i) => (
                      <OfferCard
                        key={c.id}
                        coupon={c}
                        best={i === 0 && coupons.length > 1 && (c.saving ?? 0) > 0}
                        applied={appliedCode === c.code}
                        onApply={() => apply(c)}
                        onRemove={() => setAppliedPromocode(null)}
                      />
                    ))}
                  </div>
                </section>
              )}

              {locked.length > 0 && (
                <section className="mt-[28px]">
                  <h3 className="m-0 mb-[12px] text-[12px] font-bold uppercase tracking-[0.1em] text-[#6a6573]">
                    Unlock more offers
                  </h3>
                  <div className="flex flex-col gap-[14px]">
                    {locked.map((c) => (
                      <OfferCard key={c.id} coupon={c} locked />
                    ))}
                  </div>
                </section>
              )}

              {coupons.length === 0 && locked.length === 0 && (
                <div className="mt-[40px] flex flex-col items-center px-[24px] text-center">
                  <span className="flex size-[52px] items-center justify-center rounded-full bg-white text-[var(--accent)]">
                    <Gift className="size-[24px]" />
                  </span>
                  <p className="m-0 mt-[14px] text-[16px] font-bold text-[#1c1a22]">No offers for this booking yet</p>
                  <p className="m-0 mt-[6px] text-[13px] leading-[1.5] text-[#6a6573]">
                    Got a code from us? Enter it above to check it.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
};

export default OffersDrawer;
