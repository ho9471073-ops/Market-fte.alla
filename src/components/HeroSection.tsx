import { ArrowDownLeft, MessageSquareText } from 'lucide-react';
import { BRANCH_INFO } from '../data/catalog';
import { ProductImage } from './ProductImage';

interface HeroSectionProps {
  onFocusAssistant: () => void;
}

export function HeroSection({ onFocusAssistant }: HeroSectionProps) {
  return (
    <section id="top" className="border-b border-[#E2E7E4] bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center gap-6">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#4A5750]">
              <span>سموحة، الإسكندرية</span>
              <span aria-hidden="true">·</span>
              <span>شارع النصر متفرع من ١٤ مايو</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">الخط الساخن {BRANCH_INFO.hotline}</span>
            </div>

            <h1
              className="font-display font-extrabold text-[#121815] leading-[1.2] tracking-tight"
              style={{
                fontSize: 'clamp(2.1rem, 3.6vw, 3.35rem)',
                textWrap: 'balance',
              }}
            >
              تسوق بأسعار اليوم واحجز بضاعتك فوراً من فرع النصر
            </h1>

            <p className="text-base sm:text-lg text-[#4A5750] leading-relaxed max-w-[60ch]">
              استعرض أسعار جميع الأقسام الطازجة والبقالة المحدثة يومياً بالجنيه المصري،
              احجز طلبك للاستلام السريع من الفرع أو التوصيل، واحصل على إجابات فورية عن
              أي منتج أو سعر على مدار الساعة.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0F5C3E] text-white text-sm sm:text-base font-semibold hover:bg-[#0B4730] transition-colors whitespace-nowrap shrink-0"
              >
                <span>تصفح الأسعار واحجز الآن</span>
                <ArrowDownLeft className="w-4 h-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onFocusAssistant}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#CBD4CF] bg-white text-[#121815] text-sm sm:text-base font-medium hover:border-[#0F5C3E] hover:text-[#0F5C3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                <span>اسأل المساعد عن الأسعار</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#E2E7E4] bg-[#EEF2EF]">
              <ProductImage
                mediaKey="hero"
                alt="صالة تسوق فتح الله ماركت فرع النصر بسموحة للأقسام الطازجة والمخبوزات"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-[#E2E7E4] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-display font-bold text-[#121815] text-base">
              أسعار محدثة يومياً
            </p>
            <p className="text-sm text-[#526059] mt-1">
              دليل واضح بالوزن والسعر بالجنيه المصري
            </p>
          </div>
          <div>
            <p className="font-display font-bold text-[#121815] text-base">
              تجهيز خلال ٤٥ دقيقة
            </p>
            <p className="text-sm text-[#526059] mt-1">
              استلام مباشر من شباك الحجز السريع
            </p>
          </div>
          <div>
            <p className="font-display font-bold text-[#121815] text-base">
              مساعد ذكي ٢٤/٧
            </p>
            <p className="text-sm text-[#526059] mt-1">
              رد فوري على كل أسئلة الأسعار والتوفر
            </p>
          </div>
          <div>
            <p className="font-display font-bold text-[#121815] text-base">
              توصيل مجاني فوق ١٠٠٠ ج.م
            </p>
            <p className="text-sm text-[#526059] mt-1">
              أو ٣٥ ج.م داخل سموحة والإسكندرية
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
