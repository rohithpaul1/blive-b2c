import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  Download,
  ShieldCheck,
  Siren,
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Login from "../components/Login";
import Loader from "../components/Loader";
import { useUser } from "../contexts/UserContext";
import Navbar from "../sections/Navbar";
import ChallanSheet from "../components/ChallanSheet";
import { CHALLAN_DEMO, challanDebits, challanDue, challanTransactions, riderChallans } from "../lib/challanDemo";

const CHALLAN_PREVIEW =
  CHALLAN_DEMO && typeof window !== "undefined" && new URLSearchParams(window.location.search).get("challanPreview") === "1";

// Wallet: one balance, the deposit in plain words, one action, and a short
// activity list. Dues only appear when something is actually owed.

const rupees = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const readableDate = (value, withTime = false) => {
  if (!value) return "";
  const parsed =
    typeof value === "number" || /^\d+$/.test(String(value))
      ? new Date(Number(value))
      : new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", withTime
    ? { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }
    : { day: "numeric", month: "short" }).format(parsed);
};

const transactionLabel = {
  topup: "Money added",
  charge: "Subscription payment",
  hold: "Security deposit held",
  release: "Deposit returned",
  refund: "Refund",
  adjustment: "Balance adjustment",
  fixed_rental: "Rental payment",
  subscription: "Subscription payment",
  wallet_topup: "Money added",
  wallet_hold: "Security deposit held",
  wallet_release: "Deposit returned",
  wallet_refund: "Refund credited",
  wallet_adjustment: "Balance adjustment",
  deposit: "Security deposit",
  challan: "Traffic challan",
};

const PRESETS = [500, 1000, 2000];
const PREVIEW_ROWS = 4;
const isHold = (t) => ["hold", "wallet_hold", "deposit"].includes(t.type);

const Wallet = () => {
  const { isAuthenticated } = useUser();
  const navigate = useNavigate();
  const wallet = useQuery("b2c/wallet:summary", isAuthenticated ? {} : "skip");
  const finance = useQuery("b2c/finance:history", isAuthenticated ? {} : "skip");
  const addMoney = useMutation("b2c/wallet:topUp");
  const [amount, setAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState("");
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [openId, setOpenId] = useState(undefined); // undefined = newest row open
  const [challanId, setChallanId] = useState(null);

  // RC challans (demo until b2c/wallet:summary returns challan lines).
  const challans = useMemo(
    () =>
      // Only subscription riders have challans debited from the wallet.
      // ?challanPreview=1 shows the demo on any account (for spec screenshots).
      wallet?.activeSubscription || CHALLAN_PREVIEW
        ? riderChallans({
            bookingNumber: wallet?.activeSubscription?.bookingNumber,
            available: wallet?.availableBalance,
          })
        : [],
    [wallet],
  );

  const chosenAmount = useMemo(
    () => Number(customAmount || amount || 0),
    [amount, customAmount],
  );

  const topUp = async (value) => {
    if (!Number.isFinite(value) || value < 100) {
      toast.error("Enter at least ₹100");
      return;
    }
    try {
      setAdding(true);
      await addMoney({ amount: value });
      setJustAdded(value);
      setOpenId(undefined);
      setCustomAmount("");
    } catch (error) {
      toast.error(error?.message || "Unable to add money right now");
    } finally {
      setAdding(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <Login />
      </div>
    );
  }

  const sub = wallet?.activeSubscription;
  const needed = sub?.amountNeeded > 0 ? sub.amountNeeded : 0;
  const outstanding = Number(finance?.summary?.outstanding || 0);
  const transactions = [...(finance?.transactions ?? []), ...challanTransactions(challans)].sort(
    (a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0),
  );
  const displayBalance = Number(wallet?.availableBalance || 0) - challanDebits(challans);
  const dueOnChallans = challanDue(challans);
  const latestChallan = challans[0];
  const openChallan = challans.find((c) => c.id === challanId) || null;
  const receipts = finance?.receipts ?? [];
  const visibleTx = showAll ? transactions : transactions.slice(0, PREVIEW_ROWS);
  const receiptByBooking = new Map(receipts.map((r) => [r.bookingNumber, r]));
  const firstDue = receipts.find((r) => r.outstanding > 0);

  return (
    <div className="min-h-screen bg-[#f5f4f7] text-[#1b1530]">
      <Navbar onSearchPage={false} expanded={true} />
      <main className="mx-auto w-full max-w-[1180px] px-4 pb-16 pt-[148px] sm:px-6 lg:px-8">
        <h1 className="mb-6 text-[22px] font-bold tracking-[-0.02em] sm:text-[34px]">Wallet</h1>

        {wallet === undefined ? (
          <div className="flex min-h-[360px] items-center justify-center rounded-3xl border border-[#ecebf0] bg-white">
            <Loader />
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {/* Traffic challan: what the rider's push notification links to */}
            {latestChallan && (
              <div className="flex flex-col gap-3 rounded-2xl border border-[#f3c6bd] bg-[#fdf0ed] p-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fadbd3] text-[#a3361e]">
                  <Siren size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#6e1f0f]">
                    Traffic challan: {rupees(latestChallan.fine - latestChallan.due)} taken from your wallet
                  </p>
                  <p className="mt-0.5 text-sm text-[#8a3a28]">
                    {latestChallan.offence} at {latestChallan.location} on {readableDate(latestChallan.violationAtMs)}.
                    {dueOnChallans > 0 ? ` ${rupees(dueOnChallans)} is still due.` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setChallanId(latestChallan.id)}
                    className="min-h-11 rounded-xl border border-[#e3a99b] bg-white px-4 text-sm font-semibold text-[#6e1f0f] hover:bg-[#fff8f6]"
                  >
                    View details
                  </button>
                  {dueOnChallans > 0 && (
                    <button
                      type="button"
                      onClick={() => topUp(dueOnChallans)}
                      disabled={adding}
                      className="min-h-11 rounded-xl bg-[#a3361e] px-4 text-sm font-semibold text-white hover:bg-[#8a2b17] disabled:opacity-50"
                    >
                      Add {rupees(dueOnChallans)}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Dues: only when something is owed */}
            {needed > 0 && (
              <div className="flex flex-col gap-3 rounded-2xl border border-[#f6d7a8] bg-[#fff4e5] p-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ffe4bf] text-[#8a4b00]">
                  <Clock3 size={20} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#5c3200]">
                    Add {rupees(needed)} before your renewal{sub?.nextChargeAt ? ` on ${readableDate(sub.nextChargeAt)}` : ""}
                  </p>
                  <p className="mt-0.5 text-sm text-[#7a4a10]">So your {sub?.vehicleName || "subscription"} keeps running without a break.</p>
                </div>
                <button
                  type="button"
                  onClick={() => topUp(needed)}
                  disabled={adding}
                  className="min-h-11 rounded-xl bg-[#8a4b00] px-5 text-sm font-semibold text-white hover:bg-[#723e00] disabled:opacity-50"
                >
                  Add {rupees(needed)}
                </button>
              </div>
            )}
            {outstanding > 0 && (
              <div className="flex flex-col gap-3 rounded-2xl border border-[#f6d7a8] bg-[#fff4e5] p-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ffe4bf] text-[#8a4b00]">
                  <Clock3 size={20} aria-hidden="true" />
                </span>
                <p className="min-w-0 flex-1 font-semibold text-[#5c3200]">{rupees(outstanding)} is due on your rentals</p>
                <button
                  type="button"
                  onClick={() => firstDue && navigate(`/booking/${firstDue.id}`)}
                  className="min-h-11 rounded-xl border border-[#d9a55c] bg-white px-5 text-sm font-semibold text-[#5c3200] hover:bg-[#fffaf2]"
                >
                  See what's due
                </button>
              </div>
            )}

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
              <div className="flex min-w-0 flex-col gap-5">
                {/* One number */}
                <section className="rounded-3xl bg-[#231552] p-6 text-white sm:p-10">
                  <p className="text-sm font-medium text-[#cfc8ec] sm:text-[15px]">Available to use</p>
                  <p className="mt-2 text-[44px] font-bold leading-none tracking-[-0.03em] sm:text-[64px]">
                    {displayBalance < 0 ? `−${rupees(Math.abs(displayBalance))}` : rupees(displayBalance)}
                  </p>
                  <p className="mt-3 text-sm leading-6 text-[#cfc8ec] sm:text-[15px]">
                    {sub
                      ? `Used automatically for your ${sub.vehicleName || "subscription"} renewal${sub.nextChargeAt ? ` on ${readableDate(sub.nextChargeAt)}` : ""}.`
                      : "You can use this balance once your subscription starts."}
                  </p>
                  {wallet.heldAmount > 0 && (
                    <div className="mt-7 flex items-center gap-3.5 rounded-2xl bg-[#2f1f66] p-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3d2b7d] text-[#e4defa]">
                        <ShieldCheck size={18} aria-hidden="true" />
                      </span>
                      <p className="text-sm leading-5 text-[#e4defa]">
                        <span className="font-semibold text-white">{rupees(wallet.heldAmount)} security deposit</span> is held safely. You get it back when you return your vehicle.
                      </p>
                    </div>
                  )}
                </section>

                {/* Recent activity: every payment carries its own receipt */}
                <section className="rounded-3xl border border-[#ecebf0] bg-white px-5 py-5 sm:px-8 sm:py-7">
                  <div className="flex items-start justify-between gap-3 pb-2">
                    <div>
                      <h2 className="text-lg font-semibold">Recent activity</h2>
                      <p className="mt-0.5 text-[13px] text-[#5d5870]">Tap any payment to see its receipt.</p>
                    </div>
                    {transactions.length > PREVIEW_ROWS && (
                      <button type="button" onClick={() => setShowAll((v) => !v)} className="min-h-10 px-2 text-sm font-semibold text-[#3b2380] hover:text-[#231552]">
                        {showAll ? "Show less" : "See all"}
                      </button>
                    )}
                  </div>

                  {finance === undefined ? (
                    <div className="flex min-h-[140px] items-center justify-center"><Loader /></div>
                  ) : transactions.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#5d5870]">Money you add and payments you make will show up here.</p>
                  ) : (
                    <ul>
                      {visibleTx.map((t, i) => {
                        const incoming = t.direction === "in";
                        const hold = isHold(t);
                        const receipt = t.bookingNumber ? receiptByBooking.get(t.bookingNumber) : null;
                        const open = !t.challanId && (openId === undefined ? i === 0 : openId === t.id);
                        const details = [
                          ["Receipt no.", receipt?.number || `RCPT-${String(t.id).slice(-8).toUpperCase()}`],
                          ["Date", readableDate(t.createdAtMs, true)],
                          t.bookingNumber && ["Booking", t.bookingNumber],
                          receipt && ["Rental period", `${readableDate(receipt.periodStart)} – ${readableDate(receipt.periodEnd)}`],
                          receipt && ["Paid so far", `${rupees(receipt.paid)} of ${rupees(receipt.total)}`],
                          receipt?.outstanding > 0 && ["Still due", rupees(receipt.outstanding)],
                          t.reference && ["Reference", t.reference],
                        ].filter(Boolean);
                        return (
                          <li key={t.id} className="border-t border-[#f0eff3]">
                            <button
                              type="button"
                              aria-expanded={open}
                              onClick={() => (t.challanId ? setChallanId(t.challanId) : setOpenId(open ? null : t.id))}
                              className="flex w-full items-center gap-3.5 py-3.5 text-left"
                            >
                              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${incoming && !hold ? "bg-[#e6f4ec] text-[#1f7a4a]" : "bg-[#f1f0f4] text-[#5d5870]"}`}>
                                {hold ? <ShieldCheck size={18} aria-hidden="true" /> : incoming ? <ArrowDownLeft size={18} aria-hidden="true" /> : <ArrowUpRight size={18} aria-hidden="true" />}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[15px] font-semibold">{transactionLabel[t.type] || t.note || "Wallet activity"}</span>
                                <span className="mt-0.5 block text-[13px] text-[#5d5870]">
                                  {readableDate(t.createdAtMs)}
                                  {t.challanId && " · Debited from wallet"}
                                </span>
                              </span>
                              <span className={`text-[15px] font-semibold ${incoming && !hold ? "text-[#1f7a4a]" : "text-[#1b1530]"}`}>
                                {incoming && !hold ? "+" : ""}{rupees(t.amount)}
                              </span>
                              <ChevronRight size={18} aria-hidden="true" className={`shrink-0 text-[#5d5870] transition-transform ${open ? "rotate-90" : ""}`} />
                            </button>
                            {open && (
                              <div className="mb-3.5 ml-0 rounded-2xl bg-[#f8f7fa] p-4 sm:ml-[54px]">
                                <dl className="flex flex-col gap-2.5">
                                  {details.map(([k, v]) => (
                                    <div key={k} className="flex justify-between gap-4 text-[13px]">
                                      <dt className="text-[#5d5870]">{k}</dt>
                                      <dd className="text-right font-semibold">{v}</dd>
                                    </div>
                                  ))}
                                </dl>
                                {receipt && (
                                  <button
                                    type="button"
                                    onClick={() => navigate(`/booking/${receipt.id}`)}
                                    className="mt-3 flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#3b2380] hover:text-[#231552]"
                                  >
                                    <Download size={16} aria-hidden="true" />
                                    Download receipt
                                  </button>
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {sub && (
                    <button
                      type="button"
                      onClick={() => navigate(`/booking/${sub.bookingId}`)}
                      className="mt-2 flex min-h-12 w-full items-center justify-between border-t border-[#f0eff3] pt-2 text-sm font-semibold text-[#1b1530] hover:text-[#3b2380]"
                    >
                      View active rental
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  )}
                </section>
              </div>

              {/* Add money */}
              <aside className="rounded-3xl border border-[#ecebf0] bg-white p-6 sm:p-8">
                <h2 className="text-[22px] font-bold">Add money</h2>
                <p className="mt-1 text-sm text-[#5d5870]">Top up in seconds with UPI or card.</p>
                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  {PRESETS.map((preset) => {
                    const on = !customAmount && amount === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        aria-pressed={on}
                        onClick={() => { setAmount(preset); setCustomAmount(""); setJustAdded(0); }}
                        className={`min-h-[52px] rounded-2xl text-base font-semibold transition-colors ${
                          on ? "border-2 border-[#3b2380] bg-[#f1edff] text-[#3b2380]" : "border border-[#dcdae3] bg-white hover:border-[var(--accent-tint-48)]"
                        }`}
                      >
                        {rupees(preset)}
                      </button>
                    );
                  })}
                </div>
                <label className="mt-5 block text-sm font-semibold" htmlFor="wallet-amount">Or enter an amount</label>
                <div className="mt-2 flex h-[52px] items-center rounded-2xl border border-[#dcdae3] px-4 focus-within:border-[#3b2380] focus-within:ring-2 focus-within:ring-[#3b2380]/10">
                  <span className="text-[#5d5870]">₹</span>
                  <input
                    id="wallet-amount"
                    inputMode="numeric"
                    value={customAmount}
                    onChange={(e) => { setCustomAmount(e.target.value.replace(/[^0-9]/g, "").slice(0, 6)); setJustAdded(0); }}
                    placeholder="Enter amount"
                    className="h-full min-w-0 flex-1 bg-transparent px-2 text-base outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => topUp(chosenAmount)}
                  disabled={adding || !(chosenAmount > 0)}
                  className="mt-5 flex min-h-14 w-full items-center justify-center rounded-2xl bg-[#3b2380] px-5 text-base font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {adding ? "Adding money…" : chosenAmount > 0 ? `Add ${rupees(chosenAmount)}` : "Choose an amount"}
                </button>
                {justAdded > 0 && (
                  <p className="mt-4 flex items-center gap-2 text-sm font-medium text-[#1f7a4a]" role="status">
                    <Check size={16} strokeWidth={2.4} aria-hidden="true" />
                    {rupees(justAdded)} added to your wallet
                  </p>
                )}
                <p className="mt-4 text-xs text-[#6b6780]">Demo checkout: your wallet updates instantly, no real payment is taken.</p>
              </aside>
            </div>
          </div>
        )}
      </main>
      <ChallanSheet
        challan={openChallan}
        onClose={() => setChallanId(null)}
        onPayDue={(amt) => { setChallanId(null); topUp(amt); }}
      />
    </div>
  );
};

export default Wallet;
