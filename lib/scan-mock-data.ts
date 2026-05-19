export type ScanPhase = "landing" | "scanning" | "results";

export const SCAN_STEPS = [
  "Crawling storefront",
  "Reading product pages",
  "Checking trust signals",
  "Finding conversion leaks",
  "Building AI report",
] as const;

export const MOCK_SCORES = {
  overall: 72,
  mobileUx: 68,
  trust: 61,
  copywriting: 74,
};

export const MOCK_REVENUE_LEAKS = [
  {
    id: "checkout",
    title: "Checkout abandonment spike",
    impact: "$2,840/mo",
    severity: "critical" as const,
    description: "34% drop-off between cart and payment—mobile users hit extra friction at shipping step.",
  },
  {
    id: "pdp",
    title: "Weak product page CTAs",
    impact: "$1,620/mo",
    severity: "high" as const,
    description: "Add-to-cart buttons below fold on 78% of top SKUs; benefit bullets buried under gallery.",
  },
  {
    id: "trust",
    title: "Missing trust on PDP",
    impact: "$980/mo",
    severity: "medium" as const,
    description: "No reviews, guarantees, or secure-checkout badges visible above the fold on product pages.",
  },
  {
    id: "speed",
    title: "Mobile LCP delay",
    impact: "$740/mo",
    severity: "medium" as const,
    description: "Hero images load at 3.8s on 4G—Google estimates 7% conversion loss per second delay.",
  },
];

export const MOCK_PROBLEMS = [
  {
    rank: 1,
    title: "Guest checkout buried",
    category: "Checkout",
    impact: "High",
    detail: "Account creation prompt appears before email field—add guest checkout as primary path.",
  },
  {
    rank: 2,
    title: "Shipping cost surprise",
    category: "Cart",
    impact: "High",
    detail: "Shipping only revealed at final step; 62% of abandoned carts exit on shipping page.",
  },
  {
    rank: 3,
    title: "No urgency on bestsellers",
    category: "Copywriting",
    impact: "Medium",
    detail: "Top 12 products lack scarcity, social proof, or limited-time framing near CTA.",
  },
  {
    rank: 4,
    title: "Sticky ATC missing on mobile",
    category: "Mobile UX",
    impact: "High",
    detail: "Product pages require scroll-back to purchase after reading long descriptions.",
  },
  {
    rank: 5,
    title: "Return policy not linked near CTA",
    category: "Trust",
    impact: "Medium",
    detail: "Risk-reversal copy absent within 200px of add-to-cart on 91% of PDPs scanned.",
  },
];

export const MOCK_RECOMMENDATIONS = [
  {
    id: "rec-1",
    title: "Enable one-tap guest checkout",
    effort: "Low",
    lift: "+8–12% checkout completion",
    priority: 1,
    description:
      "Move guest checkout above account creation. Pre-fill email from cart session to reduce fields by 40%.",
  },
  {
    id: "rec-2",
    title: "Add shipping estimator to cart drawer",
    effort: "Medium",
    lift: "+$1.1k/mo estimated",
    priority: 2,
    description:
      "Show estimated delivery + cost before checkout. Stores with early shipping transparency see 23% fewer cart abandons.",
  },
  {
    id: "rec-3",
    title: "Deploy sticky mobile Add to Cart",
    effort: "Low",
    lift: "+6% mobile PDP conversion",
    priority: 3,
    description:
      "Pin a glassmorphic ATC bar after 400px scroll with price + variant summary visible at all times.",
  },
  {
    id: "rec-4",
    title: "Inject review snippet above fold",
    effort: "Low",
    lift: "+4% trust-driven purchases",
    priority: 4,
    description:
      "Pull 4.8★ aggregate + 3 review highlights directly under product title using your existing Judge.me feed.",
  },
];

export function normalizeStoreUrl(url: string): string {
  const trimmed = url.trim();

  if (!trimmed) return "";

  try {
    const parsed = new URL(
      trimmed.startsWith("http") ? trimmed : `https://${trimmed}`
    );

    const pathname =
      parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/$/, "");

    return `${parsed.protocol}//${parsed.hostname}${pathname}`;
  } catch {
    return trimmed;
  }
}

export function formatStoreUrl(url: string): string {
  try {
    const parsed = new URL(normalizeStoreUrl(url));
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
}

export function getScanDurationMs(): number {
  return 5500 + Math.floor(Math.random() * 2500);
}
