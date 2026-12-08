// RC challan integration - rider-side DEMO data (spec: /specs/rc-challan.html).
// In production these come from b2c/wallet:summary (challan ledger lines with
// proof). Turn off with VITE_CHALLAN_DEMO=off.

export const CHALLAN_DEMO = import.meta.env.VITE_CHALLAN_DEMO !== "off";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/**
 * Two challans on the rider's current vehicle:
 *  1. Red signal: ₹500 + ₹50 fee, fully debited from the wallet.
 *  2. Over-speeding: ₹1,000 + ₹50 fee. If the wallet can't cover a debit,
 *     the rest is due (it's in collections on the franchise side).
 */
export function riderChallans({ vehicleNumber, bookingNumber, available = 0, now = Date.now() } = {}) {
  if (!CHALLAN_DEMO) return [];
  const reg = vehicleNumber || "KA01EV4821";
  const first = {
    id: "rider-ch-1",
    challanNo: `${reg.slice(0, 2).toUpperCase()}-TC-4408127`,
    registrationNo: reg,
    bookingNumber,
    offence: "Jumping red signal",
    location: "Silk Board Jn, Hosur Rd",
    violationAtMs: now - 6 * DAY - 5 * HOUR,
    chargedAtMs: now - 4 * DAY,
    fine: 500,
    fee: 50,
  };
  const second = {
    id: "rider-ch-2",
    challanNo: `${reg.slice(0, 2).toUpperCase()}-TC-6391960`,
    registrationNo: reg,
    bookingNumber,
    offence: "Over-speeding",
    location: "Hebbal Flyover",
    violationAtMs: now - 2 * DAY - 9 * HOUR,
    chargedAtMs: now - 1 * DAY,
    fine: 1000,
    fee: 50,
  };
  // Wallet effect, oldest first: each debit can take the balance below zero;
  // whatever goes below zero is due (in collections on the franchise side).
  let balance = Number(available) || 0;
  let dueSoFar = 0;
  const settled = [first, second].map((c) => {
    balance -= c.fine + c.fee;
    const owed = Math.max(0, -balance);
    const due = Math.min(c.fine + c.fee, owed - dueSoFar);
    dueSoFar += due;
    return { ...c, due };
  });
  return settled.reverse();
}

/** Ledger lines for Recent activity: fine and fee are separate entries. */
export function challanTransactions(challans) {
  return challans.flatMap((c) => [
    { id: `${c.id}-fine`, type: "challan", direction: "out", amount: c.fine, createdAtMs: c.chargedAtMs, challanId: c.id },
    { id: `${c.id}-fee`, type: "challan_fee", direction: "out", amount: c.fee, createdAtMs: c.chargedAtMs + 1, challanId: c.id },
  ]);
}

export const challanDebits = (challans) => challans.reduce((s, c) => s + c.fine + c.fee, 0);
export const challanDue = (challans) => challans.reduce((s, c) => s + (c.due || 0), 0);
