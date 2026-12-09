import { Minus, Plus, Search, X } from 'lucide-react';
import {
  DEPARTMENT_TABS,
  type DepartmentId,
  type ProductItem,
} from '../data/catalog';
import { filterProducts, formatEgp } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface PriceCatalogProps {
  products: ProductItem[];
  activeDepartment: DepartmentId;
  searchQuery: string;
  basketMap: Map<string, number>;
  onDepartmentChange: (dept: DepartmentId) => void;
  onSearchChange: (q: string) => void;
  onUpdateQuantity: (productId: string, nextQty: number) => void;
}

export function PriceCatalog({
  products,
  activeDepartment,
  searchQuery,
  basketMap,
  onDepartmentChange,
  onSearchChange,
  onUpdateQuantity,
}: PriceCatalogProps) {
  const filtered = filterProducts(products, activeDepartment, searchQuery);

  return (
    <section id="catalog" className="py-14 lg:py-20 bg-[#FAFAF8] border-b border-[#E2E7E4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-[#526059] mb-1.5">
              أسعار اليوم والحجز المباشر
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#121815]">
              دليل الأسعار وحجز البضاعة
            </h2>
          </div>

          <div className="relative w-full lg:w-88">
            <label htmlFor="catalog-search" className="sr-only">
              ابحث في منتجات وأسعار فرع النصر
            </label>
            <Search
              className="w-4 h-4 text-[#526059] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ابحث عن منتج... مثال: جبن رومي، أرز، لحم"
              className="w-full pr-10 pl-10 py-2.5 rounded-lg border border-[#CBD4CF] bg-white text-sm text-[#121815] placeholder:text-[#6E7C74] focus:outline-none focus:border-[#0F5C3E]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="مسح البحث"
                onClick={() => onSearchChange('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#526059] hover:text-[#121815] p-1 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="أقسام المتجر"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8"
        >
          {DEPARTMENT_TABS.map((tab) => {
            const isActive = activeDepartment === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onDepartmentChange(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#0F5C3E] text-white'
                    : 'bg-white border border-[#E2E7E4] text-[#4A5750] hover:text-[#121815] hover:border-[#CBD4CF]'
                }`}
              >
                {tab.labelAr}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E2E7E4] bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-[#121815]">
              لم نجد منتجات مطابقة لبحثك
            </p>
            <p className="text-sm text-[#526059] mt-2">
              جرب البحث باسم آخر أو استعرض كل الأقسام المتاحة في فرع النصر.
            </p>
            <button
              type="button"
              onClick={() => {
                onDepartmentChange('all');
                onSearchChange('');
              }}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#0F5C3E] text-white text-sm font-medium hover:bg-[#0B4730] transition-colors cursor-pointer"
            >
              عرض جميع المنتجات
            </button>
          </div>
        ) : (
          <div
            data-testid="catalog-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filtered.map((product) => {
              const qtyInBasket = basketMap.get(product.id) ?? 0;
              const isOutOfStock = product.stock <= 0;

              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.id}`}
                  className="rounded-xl border border-[#E2E7E4] bg-white overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF2EF]">
                    <ProductImage
                      mediaKey={product.mediaKey}
                      alt={product.nameAr}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#526059]">
                        <span>{product.departmentLabelAr}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.unitAr}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isOutOfStock
                              ? 'text-[#B91C1C] font-medium'
                              : product.stock <= 12
                                ? 'text-[#9A5B04] font-medium'
                                : 'text-[#0F5C3E]'
                          }
                        >
                          {isOutOfStock
                            ? 'نفدت الكمية'
                            : `متوفر (${product.stock})`}
                        </span>
                      </div>

                      <h3 className="font-display text-base sm:text-lg font-bold text-[#121815] mt-2 leading-snug">
                        {product.nameAr}
                      </h3>
                      <p className="text-sm text-[#4A5750] mt-1.5 leading-relaxed line-clamp-2">
                        {product.descriptionAr}
                      </p>
                      <p className="text-xs text-[#6E7C74] mt-2">
                        {product.originAr}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-[#E2E7E4]">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono tabular-nums text-lg font-bold text-[#121815]">
                          {formatEgp(product.priceEgp)}
                        </span>
                        {product.originalPriceEgp && (
                          <span className="font-mono tabular-nums text-xs text-[#6E7C74] line-through">
                            {formatEgp(product.originalPriceEgp)}
                          </span>
                        )}
                      </div>

                      {qtyInBasket > 0 ? (
                        <div className="inline-flex items-center gap-1 rounded-lg border border-[#0F5C3E] bg-[#0F5C3E]/5 p-1">
                          <button
                            type="button"
                            aria-label={`زيادة كمية ${product.nameAr}`}
                            disabled={qtyInBasket >= product.stock}
                            onClick={() =>
                              onUpdateQuantity(product.id, qtyInBasket + 1)
                            }
                            className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-[#0F5C3E] text-white hover:bg-[#0B4730] disabled:bg-[#B8C2BD] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span
                            data-testid={`qty-${product.id}`}
                            className="w-8 text-center font-mono tabular-nums text-sm font-bold text-[#121815]"
                          >
                            {qtyInBasket}
                          </span>
                          <button
                            type="button"
                            aria-label={`إنقاص كمية ${product.nameAr}`}
                            onClick={() =>
                              onUpdateQuantity(product.id, qtyInBasket - 1)
                            }
                            className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-white border border-[#CBD4CF] text-[#121815] hover:border-[#0F5C3E] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => onUpdateQuantity(product.id, 1)}
                          aria-label={`أضف ${product.nameAr} للحجز`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F5C3E] text-white text-sm font-medium hover:bg-[#0B4730] disabled:bg-[#B8C2BD] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>أضف للحجز</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
