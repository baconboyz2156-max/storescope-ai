import type { AiFixCard } from "./scan-types";

const FIX_TEMPLATES: Record<number, AiFixCard[]> = {
  1: [
    {
      type: "headline",
      label: "Rewritten headline",
      before: "Complete your purchase",
      after: "Checkout faster with guest checkout",
      note: "Lead with speed + guest path to reduce signup friction.",
    },
    {
      type: "cta",
      label: "Improved CTA",
      before: "Create account to continue",
      after: "Continue as guest →",
      note: "Primary button styling; account link demoted below fold.",
    },
    {
      type: "description",
      label: "Better product description",
      before: "Please register to complete your order.",
      after: "We'll email your receipt. Save 10% on your next order if you create an account after checkout.",
      note: "Post-purchase account incentive instead of pre-checkout gate.",
    },
    {
      type: "trust",
      label: "Trust badge suggestion",
      after: "Secure checkout · Guest checkout available · Free returns within 30 days",
      note: "Place directly under guest CTA on mobile checkout step 1.",
    },
    {
      type: "mobile",
      label: "Mobile UX fix",
      after: "Sticky bottom bar: [Guest checkout] full-width, thumb-zone placement, 56px min height.",
      note: "Removes need to scroll past account form fields.",
    },
  ],
  2: [
    {
      type: "headline",
      label: "Rewritten headline",
      before: "Shipping",
      after: "Delivery to your door — see cost before you pay",
      note: "Sets expectation early in cart drawer.",
    },
    {
      type: "cta",
      label: "Improved CTA",
      before: "Proceed to checkout",
      after: "Checkout · $4.99 shipping to 90210",
      note: "Dynamic zip-based estimate on cart page CTA.",
    },
    {
      type: "description",
      label: "Better product description",
      before: "Shipping calculated at checkout.",
      after: "Most orders arrive in 3–5 business days. Enter zip in cart for exact shipping + free over $75.",
      note: "Add inline zip field in mini-cart.",
    },
    {
      type: "trust",
      label: "Trust badge suggestion",
      after: "✓ Free shipping over $75 · ✓ Easy returns · ✓ Real-time tracking",
      note: "Cart drawer footer, above checkout button.",
    },
    {
      type: "mobile",
      label: "Mobile UX fix",
      after: "Collapsible shipping estimator at top of cart sheet — never hidden behind checkout.",
      note: "Reduces 62% shipping-page abandonment pattern.",
    },
  ],
  3: [
    {
      type: "headline",
      label: "Rewritten headline",
      before: "Best Seller",
      after: "Selling fast — only 6 left at this price",
      note: "Scarcity + social proof hybrid for top SKUs.",
    },
    {
      type: "cta",
      label: "Improved CTA",
      before: "Add to cart",
      after: "Add to cart — ships today if ordered in 2h 14m",
      note: "Countdown creates urgency without fake timers.",
    },
    {
      type: "description",
      label: "Better product description",
      before: "Our most popular item.",
      after: "Customer favorite with limited inventory in the current batch.",
      note: "Use real purchase or review proof instead of generic popularity claims.",
    },
    {
      type: "trust",
      label: "Trust badge suggestion",
      after: "★ Top-rated product · Verified buyer reviews visible above the fold",
      note: "Surface real review proof directly under the product title.",
    },
    {
      type: "mobile",
      label: "Mobile UX fix",
      after: "Urgency pill pinned in sticky ATC bar alongside price.",
      note: "Visible during entire PDP scroll session.",
    },
  ],
  4: [
    {
      type: "headline",
      label: "Rewritten headline",
      before: "Product details",
      after: "Why customers keep choosing this product",
      note: "Benefit-led subhead above long description.",
    },
    {
      type: "cta",
      label: "Improved CTA",
      before: "Add to cart (below fold)",
      after: "Sticky: Add to cart · $49.00 · Free shipping",
      note: "Glass bar appears after 400px scroll.",
    },
    {
      type: "description",
      label: "Better product description",
      before: "Long spec list first.",
      after: "3-bullet benefit summary above fold → expandable full specs below.",
      note: "Mobile users see value prop before scrolling.",
    },
    {
      type: "trust",
      label: "Trust badge suggestion",
      after: "📱 Optimized for mobile · Pay in 4 with Shop Pay",
      note: "Inside sticky bar, reduces payment anxiety.",
    },
    {
      type: "mobile",
      label: "Mobile UX fix",
      after: "Fixed bottom ATC with variant selector dropdown + haptic on tap.",
      note: "+6% mobile PDP conversion in benchmark data.",
    },
  ],
  5: [
    {
      type: "headline",
      label: "Rewritten headline",
      before: "Add to cart",
      after: "Try risk-free for 30 days",
      note: "Risk-reversal as micro-headline near CTA cluster.",
    },
    {
      type: "cta",
      label: "Improved CTA",
      before: "Add to cart",
      after: "Add to cart · Free 30-day returns",
      note: "Subtext link to full policy, not buried in footer.",
    },
    {
      type: "description",
      label: "Better product description",
      before: "See return policy in footer.",
      after: "Not in love? Full refund within 30 days, no questions. Return policy →",
      note: "Inline link within 200px of primary CTA.",
    },
    {
      type: "trust",
      label: "Trust badge suggestion",
      after: "🛡️ 30-day money-back guarantee · Secure checkout · Easy returns",
      note: "Use policy and checkout claims the storefront can actually support.",
    },
    {
      type: "mobile",
      label: "Mobile UX fix",
      after: "Expandable 'Our guarantee' accordion open by default on first visit.",
      note: "Trust copy visible without extra tap.",
    },
  ],
};

export function getFixesForProblem(rank: number): AiFixCard[] {
  return FIX_TEMPLATES[rank] ?? FIX_TEMPLATES[1];
}

export function scoreFromUrl(url: string): number {
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    hash = (hash << 5) - hash + url.charCodeAt(i);
    hash |= 0;
  }
  return 58 + (Math.abs(hash) % 35);
}
