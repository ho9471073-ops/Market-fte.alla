import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  basketCount: number;
  onOpenBasket: () => void;
}

export function Header({ basketCount, onOpenBasket }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-16 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E2E7E4]">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#121815] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C3E]"
        >
          فتح الله · فرع النصر
        </a>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5750]"
        >
          <a
            href="#featured"
            className="hover:text-[#0F5C3E] hover:underline underline-offset-8 decoration-[#0F5C3E] transition-colors whitespace-nowrap shrink-0"
          >
            الأقسام المميزة
          </a>
          <a
            href="#catalog"
            className="hover:text-[#0F5C3E] hover:underline underline-offset-8 decoration-[#0F5C3E] transition-colors whitespace-nowrap shrink-0"
          >
            دليل الأسعار
          </a>
          <a
            href="#assistant"
            className="hover:text-[#0F5C3E] hover:underline underline-offset-8 decoration-[#0F5C3E] transition-colors whitespace-nowrap shrink-0"
          >
            المساعد الذكي
          </a>
          <a
            href="#reservations"
            className="hover:text-[#0F5C3E] hover:underline underline-offset-8 decoration-[#0F5C3E] transition-colors whitespace-nowrap shrink-0"
          >
            حجوزاتي
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBasket}
            data-testid="open-basket-button"
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-lg bg-[#0F5C3E] text-white text-sm font-medium hover:bg-[#0B4730] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C3E]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>سلة الحجز</span>
            <span
              data-testid="basket-count"
              className="font-mono tabular-nums text-xs bg-white/15 px-1.5 py-0.5 rounded"
            >
              {basketCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
