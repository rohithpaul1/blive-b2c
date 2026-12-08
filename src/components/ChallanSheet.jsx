import { useEffect, useState } from "react";
import { Camera, Check, MapPin, X } from "lucide-react";

// Rider-side challan detail: proof, where/when, what was charged, and a
// dispute form. Opens from a challan entry in Wallet → Recent activity.

const rupees = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value || 0));

const when = (ms) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(ms));

const REASONS = [
  "I had returned the vehicle by then",
  "That's not my vehicle in the photo",
  "The offence didn't happen",
  "Something else",
];

export default function ChallanSheet({ challan, disputed, onDispute, onClose, onPayDue }) {
  const [step, setStep] = useState("detail");
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");

  useEffect(() => {
    setStep(disputed ? "done" : "detail");
    setReason("");
    setDetails("");
  }, [challan?.id, disputed]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!challan) return null;
  const total = challan.fine + challan.fee;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="challan-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 sm:max-w-[460px] sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-[#5d5870]">Traffic challan</p>
            <h2 id="challan-title" className="mt-0.5 text-xl font-bold text-[#1b1530]">{challan.offence}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[#f5f4f7]">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {step === "detail" && (
          <>
            <div
              className="relative mt-4 h-[170px] overflow-hidden rounded-2xl border border-[#ecebf0]"
              style={{ background: "repeating-linear-gradient(135deg,#f1edff 0 10px,#f9f7ff 10px 20px)" }}
              role="img"
              aria-label={`Challan photo of ${challan.registrationNo}`}
            >
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-[#3b2380]">
                <Camera size={13} aria-hidden="true" /> Traffic camera photo
              </span>
              <span className="absolute bottom-3 left-3 rounded-md border-2 border-[#1b1530] bg-white px-2 py-0.5 font-mono text-sm font-bold tracking-wider">
                {challan.registrationNo}
              </span>
            </div>

            <dl className="mt-4 flex flex-col gap-2.5 text-[14px]">
              <div className="flex justify-between gap-4"><dt className="text-[#5d5870]">When</dt><dd className="text-right font-semibold">{when(challan.violationAtMs)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[#5d5870]">Where</dt><dd className="flex items-center gap-1 text-right font-semibold"><MapPin size={14} aria-hidden="true" />{challan.location}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[#5d5870]">Challan no.</dt><dd className="text-right font-semibold">{challan.challanNo}</dd></div>
              {challan.bookingNumber && <div className="flex justify-between gap-4"><dt className="text-[#5d5870]">Your booking</dt><dd className="text-right font-semibold">{challan.bookingNumber}</dd></div>}
            </dl>

            <div className="mt-4 rounded-2xl bg-[#f8f7fa] p-4 text-[14px]">
              <div className="flex justify-between"><span className="text-[#5d5870]">Fine</span><span className="font-semibold">{rupees(challan.fine)}</span></div>
              <div className="mt-2 flex justify-between"><span className="text-[#5d5870]">Processing fee</span><span className="font-semibold">{rupees(challan.fee)}</span></div>
              <div className="mt-2 flex justify-between border-t border-[#ecebf0] pt-2"><span className="font-semibold">Taken from your wallet</span><span className="font-bold">{rupees(total - (challan.due || 0))}</span></div>
              {challan.due > 0 && (
                <div className="mt-2 flex justify-between text-[#a3361e]"><span className="font-semibold">Still due</span><span className="font-bold">{rupees(challan.due)}</span></div>
              )}
            </div>
            <p className="mt-3 text-[13px] leading-5 text-[#5d5870]">
              You had this vehicle when the challan was issued, so it&apos;s charged to you. If it&apos;s wrong, tell us and we&apos;ll check.
            </p>

            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              {challan.due > 0 && (
                <button type="button" onClick={() => onPayDue(challan.due)} className="min-h-12 flex-1 rounded-2xl bg-[#3b2380] px-5 font-semibold text-white hover:bg-[var(--accent-hover)]">
                  Add {rupees(challan.due)}
                </button>
              )}
              <button type="button" onClick={() => setStep("dispute")} className="min-h-12 flex-1 rounded-2xl border border-[#dcdae3] px-5 font-semibold text-[#1b1530] hover:bg-[#f8f7fa]">
                Dispute this challan
              </button>
            </div>
          </>
        )}

        {step === "dispute" && (
          <>
            <p className="mt-3 text-[14px] text-[#5d5870]">Tell us what&apos;s wrong. If we agree, the fine and fee go back to your wallet.</p>
            <fieldset className="mt-4 flex flex-col gap-2">
              <legend className="sr-only">Reason</legend>
              {REASONS.map((r) => (
                <label key={r} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 text-[14px] ${reason === r ? "border-[#3b2380] bg-[#f1edff]" : "border-[#dcdae3]"}`}>
                  <input type="radio" name="dispute-reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="accent-[#3b2380]" />
                  {r}
                </label>
              ))}
            </fieldset>
            <label htmlFor="dispute-details" className="mt-4 block text-sm font-semibold">Anything else? <span className="font-normal text-[#5d5870]">(optional)</span></label>
            <textarea
              id="dispute-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g. I dropped the vehicle at the hub at 6:10 pm"
              className="mt-2 w-full resize-none rounded-2xl border border-[#dcdae3] px-4 py-3 text-[14px] outline-none focus:border-[#3b2380]"
            />
            <div className="mt-5 flex gap-2.5">
              <button type="button" onClick={() => setStep("detail")} className="min-h-12 flex-1 rounded-2xl border border-[#dcdae3] font-semibold">Back</button>
              <button
                type="button"
                disabled={!reason}
                onClick={() => { onDispute(challan.id, { reason, details }); setStep("done"); }}
                className="min-h-12 flex-1 rounded-2xl bg-[#3b2380] font-semibold text-white disabled:opacity-50"
              >
                Send dispute
              </button>
            </div>
          </>
        )}

        {step === "done" && (
          <div className="py-6 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#e6f4ec] text-[#1f7a4a]">
              <Check size={24} strokeWidth={2.4} aria-hidden="true" />
            </span>
            <p className="mt-3 text-lg font-bold">Dispute sent</p>
            <p className="mx-auto mt-1 max-w-[320px] text-[14px] text-[#5d5870]">
              We&apos;ll check and reply within 48 hours. If we agree, {rupees(total)} comes back to your wallet.
            </p>
            <button type="button" onClick={onClose} className="mt-5 min-h-12 rounded-2xl border border-[#dcdae3] px-6 font-semibold">Done</button>
          </div>
        )}
      </div>
    </div>
  );
}
