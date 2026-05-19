import { BrandLogo } from "@/components/brand-logo";

export function Footer() {
  return (
    <footer className="border-t border-[#eadcc8] px-6 py-10 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center gap-2">
          <BrandLogo className="h-8 w-8 rounded-lg" />
          <span className="text-sm font-medium text-[#3b2e26]">
            StoreScope AI
          </span>
        </div>
        <p className="text-xs text-[#826d5d]">
          © {new Date().getFullYear()} StoreScope AI. All rights reserved.
        </p>
        <div className="flex flex-wrap justify-center gap-6 text-xs text-[#826d5d]">
          <a href="#hero" className="transition hover:text-[#2f241d]">
            Product
          </a>
          <a href="#how-it-works" className="transition hover:text-[#2f241d]">
            How it works
          </a>
          <a href="#features" className="transition hover:text-[#2f241d]">
            Features
          </a>
          <a href="#pricing" className="transition hover:text-[#2f241d]">
            Pricing
          </a>
          <a href="#faq" className="transition hover:text-[#2f241d]">
            FAQ
          </a>
          <a href="#stats" className="transition hover:text-[#2f241d]">
            Coverage
          </a>
        </div>
      </div>
    </footer>
  );
}
