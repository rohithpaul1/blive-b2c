// Why-ride benefits, shared by every NXT EV Rental franchise site (brand copy).
// A franchise can override with `benefits` in its own config.
// The homepage shows every item with a `photo` as a card, in this order, evenly in one row:
// "city" = the city photo, "bike" = the road photo (or `image`), "model" = the scooter cutout (or `image`).
// `title` is two lines on the card. `cta` adds a button: href "#plans" scrolls to the plans,
// anything else to the search. "Save" on the fuel card is the monthly saving pill instead.
// The rest are approved copy kept here for other placements.
export const nxtBenefits = [
  { icon: "fuel", title: ["Save on", "fuel costs"], body: "Go electric and keep more of what you earn.", photo: "city" },
  {
    icon: "emi",
    title: ["No commitment", "of EMIs"],
    body: "No loans, no EMIs. Rent only as long as you need.",
    photo: "model",
    cta: { label: "Rent now", href: "#hero-search" },
  },
  {
    icon: "flexible",
    title: ["Rent on", "your terms"],
    body: "A day, a week or a month. Pick what fits your plans.",
    photo: "bike",
    cta: { label: "See plans", href: "#plans" },
  },
  {
    icon: "maintenance",
    title: ["Zero", "maintenance cost"],
    body: "Regular service and repairs are always on us.",
    photo: "model",
    cta: { label: "Start riding", href: "#hero-search" },
  },
  { icon: "ev", title: "Best-in-class EVs", body: "Reliable, long-range scooters built for delivery and daily riding." },
  { icon: "price", title: "Lowest rentals", body: "Great rides at prices that fit your earnings." },
  { icon: "insured", title: "Insured and assisted", body: "Every vehicle is insured, with roadside assistance when you need it." },
  { icon: "kyc", title: "Quick onboarding", body: "Simple KYC and you're ready to ride." },
  { icon: "book", title: "Book in a few taps", body: "Book, pay and manage your rental online." },
];

// "Made for every kind of rider": who the service is for. Pictures are shared 3D renders
// (public/images/home/riders); the numbers in the copy come from the franchise config.
export const riderTypes = (c) => {
  const spec = (label) => c.model.specs.find((s) => s.label.includes(label))?.value;
  const range = spec("range");
  const load = spec("carrying");
  return [
    {
      id: "gig",
      icon: "box",
      tag: "Gig and delivery workers",
      title: ["Ride-ready EVs", "for every delivery"],
      body: `Built for full delivery shifts${range ? `: up to ${range} per charge` : ""}${
        load ? ` and ${load} capacity for your orders` : ""
      }, on daily, weekly or monthly plans.`,
      image: "/images/home/riders/rider-gig.webp",
      alt: "Delivery rider on a red electric scooter with a delivery box",
    },
    {
      id: "student",
      icon: "cap",
      tag: "College students",
      title: ["Cheaper than your", "daily auto ride"],
      body: `Get to class and back on your own schedule. On subscription it works out to ${c.subscribePerDay} a day, with ${c.kmPerDay} km included.`,
      image: "/images/home/riders/rider-student.webp",
      alt: "College student riding a blue electric scooter with a backpack",
    },
    {
      id: "pro",
      icon: "briefcase",
      tag: "Working professionals",
      title: ["No worries about", "EMI commitments"],
      body: "Ride a premium scooter to work without locking into a loan or monthly EMIs. Maintenance is on us, so more of your salary stays with you.",
      image: "/images/home/riders/rider-pro.webp",
      alt: "Working professional riding a white electric scooter with a laptop bag",
    },
  ];
};

// "Ride smarter": three reasons, shared copy.
export const rideSmarter = [
  { icon: "star", title: "You ride premium, and pay the least", body: "Well-kept, rider-ready electric scooters at rental prices that beat every alternative in town." },
  { icon: "doc", title: "You skip the paperwork", body: "No queues, no hidden charges. Pick a plan, pick up your scooter and go." },
  { icon: "zap", title: "You are on the road in a few clicks", body: "Sign up, verify and book from your phone in minutes." },
];
