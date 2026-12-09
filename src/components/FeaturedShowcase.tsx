import { Plus } from 'lucide-react';
import type { ProductItem } from '../data/catalog';
import { formatEgp } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface FeaturedShowcaseProps {
  products: ProductItem[];
  onAddProduct: (productId: string) => void;
}

export function FeaturedShowcase({
  products,
  onAddProduct,
}: FeaturedShowcaseProps) {
  const featured = products.filter((p) => p.featured).slice(0, 5);
  const topRow = featured.slice(0, 2);
  const bottomRow = featured.slice(2, 5);

  if (featured.length === 0) return null;

  return (
    <section id="featured" className="py-14 lg:py-20 bg-white border-b border-[#E2E7E4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-[#526059] mb-1.5">
              مختارات فرع النصر اليومية
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121815]">
              أبرز الأصناف الطازجة والعروض المختارة
            </h2>
          </div>
          <a
            href="#catalog"
            className="text-sm font-semibold text-[#0F5C3E] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            عرض كل الأسعار ({products.length} منتج)
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {topRow.map((product) => (
            <article
              key={product.id}
              className="group rounded-xl border border-[#E2E7E4] bg-[#FAFAF8] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF2EF]">
                <ProductImage
                  mediaKey={product.mediaKey}
                  alt={product.nameAr}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#526059]">
                    <span>{product.departmentLabelAr}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.unitAr}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {product.stock > 0 ? `متوفر ${product.stock}` : 'نفدت الكمية'}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#121815] mt-2">
                    {product.nameAr}
                  </h3>
                  <p className="text-sm text-[#4A5750] mt-1.5 leading-relaxed">
                    {product.descriptionAr}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#E2E7E4]">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono tabular-nums text-lg font-bold text-[#121815]">
                      {formatEgp(product.priceEgp)}
                    </span>
                    {product.originalPriceEgp && (
                      <span className="font-mono tabular-nums text-xs text-[#6E7C74] line-through">
                        {formatEgp(product.originalPriceEgp)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => onAddProduct(product.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F5C3E] text-white text-sm font-medium hover:bg-[#0B4730] disabled:bg-[#B8C2BD] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>احجز الآن</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {bottomRow.map((product) => (
            <article
              key={product.id}
              className="group rounded-xl border border-[#E2E7E4] bg-[#FAFAF8] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF2EF]">
                <ProductImage
                  mediaKey={product.mediaKey}
                  alt={product.nameAr}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#526059]">
                    <span>{product.departmentLabelAr}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.unitAr}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#121815] mt-1.5">
                    {product.nameAr}
                  </h3>
                  <p className="text-sm text-[#4A5750] mt-1 line-clamp-2">
                    {product.descriptionAr}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E2E7E4]">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono tabular-nums text-base font-bold text-[#121815]">
                      {formatEgp(product.priceEgp)}
                    </span>
                    {product.originalPriceEgp && (
                      <span className="font-mono tabular-nums text-xs text-[#6E7C74] line-through">
                        {formatEgp(product.originalPriceEgp)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => onAddProduct(product.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F5C3E] text-white text-xs sm:text-sm font-medium hover:bg-[#0B4730] disabled:bg-[#B8C2BD] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>أضف للحجز</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
