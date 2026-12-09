import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Phone,
  Search,
  XCircle,
} from 'lucide-react';
import { BRANCH_INFO, type ReservationRecord } from '../data/catalog';
import { formatEgp, getStatusLabelAr } from '../utils/storeLogic';

interface LocationAndReservationsProps {
  reservations: ReservationRecord[];
  onLookup: (query: string) => Promise<void>;
  onCancelReservation: (code: string) => Promise<void>;
}

export function LocationAndReservations({
  reservations,
  onLookup,
  onCancelReservation,
}: LocationAndReservationsProps) {
  const [lookupQuery, setLookupQuery] = useState('');
  const [busyCode, setBusyCode] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  async function handleLookupSubmit(e: FormEvent) {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    setSearching(true);
    try {
      await onLookup(lookupQuery.trim());
    } finally {
      setSearching(false);
    }
  }

  async function handleCancel(code: string) {
    setBusyCode(code);
    try {
      await onCancelReservation(code);
    } finally {
      setBusyCode(null);
    }
  }

  return (
    <section id="reservations" className="py-14 lg:py-20 bg-[#FAFAF8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 rounded-xl border border-[#E2E7E4] bg-white p-6 sm:p-8">
            <p className="text-xs font-medium text-[#526059] mb-1.5">
              بيانات الموقع والاستلام
            </p>
            <h2 className="font-display text-2xl font-bold text-[#121815]">
              {BRANCH_INFO.nameAr}
            </h2>

            <dl className="mt-6 flex flex-col gap-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#0F5C3E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#121815]">العنوان</dt>
                  <dd className="text-[#4A5750] mt-0.5 leading-relaxed">
                    {BRANCH_INFO.addressAr}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#0F5C3E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#121815]">مواعيد العمل</dt>
                  <dd className="text-[#4A5750] mt-0.5">{BRANCH_INFO.hoursAr}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#0F5C3E] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <dt className="font-semibold text-[#121815]">الخط الساخن الموحد</dt>
                  <dd className="font-mono tabular-nums text-[#4A5750] mt-0.5">
                    {BRANCH_INFO.hotline}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-6 pt-5 border-t border-[#E2E7E4] flex flex-col gap-3">
              <p className="text-xs text-[#526059] leading-relaxed">
                يُجهز الحجز خلال {BRANCH_INFO.pickupPrepMinutes} دقيقة ويُحتفظ به لمدة{' '}
                {BRANCH_INFO.reservationHoldHours} ساعة. {BRANCH_INFO.paymentMethodsAr.join(' · ')}.
              </p>
              <a
                href={BRANCH_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#0F5C3E] text-[#0F5C3E] text-sm font-semibold hover:bg-[#0F5C3E] hover:text-white transition-colors"
              >
                <span>فتح موقع الفرع على خرائط جوجل</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-medium text-[#526059] mb-1.5">
                  متابعة حالة البضاعة المحجوزة
                </p>
                <h2 className="font-display text-2xl font-bold text-[#121815]">
                  حجوزاتي والاستعلام بالكود
                </h2>
              </div>

              <form onSubmit={handleLookupSubmit} className="flex items-center gap-2">
                <label htmlFor="reservation-lookup" className="sr-only">
                  ابحث برقم الحجز أو الموبايل
                </label>
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#526059] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="reservation-lookup"
                    type="text"
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="كود الحجز (RES-1042) أو الموبايل"
                    className="w-56 pr-9 pl-3 py-2 rounded-lg border border-[#CBD4CF] bg-white text-sm text-[#121815] placeholder:text-[#6E7C74] focus:outline-none focus:border-[#0F5C3E]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="px-4 py-2 rounded-lg bg-[#121815] text-white text-sm font-medium hover:bg-[#27322C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {searching ? 'جاري البحث...' : 'استعلام'}
                </button>
              </form>
            </div>

            {reservations.length === 0 ? (
              <div className="rounded-xl border border-[#E2E7E4] bg-white p-10 text-center">
                <p className="font-display text-base font-bold text-[#121815]">
                  لا توجد حجوزات مسجلة في هذه الجلسة بعد
                </p>
                <p className="text-sm text-[#526059] mt-1.5">
                  أضف منتجاتك من دليل الأسعار لإصدار كود حجز فوري، أو ابحث بكود مثل{' '}
                  <span className="font-mono">RES-1042</span> للمعاينة.
                </p>
              </div>
            ) : (
              <div data-testid="reservations-list" className="flex flex-col gap-4">
                {reservations.map((res) => {
                  const statusLabel = getStatusLabelAr(res.status);
                  const isCancelled = res.status === 'cancelled';

                  return (
                    <article
                      key={res.code}
                      data-testid={`reservation-item-${res.code}`}
                      className="rounded-xl border border-[#E2E7E4] bg-white p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E7E4]">
                        <div className="flex flex-wrap items-center gap-2.5 text-sm">
                          <span className="font-mono tabular-nums font-bold text-[#121815] text-base">
                            {res.code}
                          </span>
                          <span aria-hidden="true" className="text-[#CBD4CF]">·</span>
                          <span className="text-[#4A5750]">{res.customerName}</span>
                          <span aria-hidden="true" className="text-[#CBD4CF]">·</span>
                          <span className="font-mono tabular-nums text-[#526059]">
                            {res.customerPhone}
                          </span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-sm font-semibold">
                          {res.status === 'ready' && (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-[#0F5C3E]" aria-hidden="true" />
                              <span className="text-[#0F5C3E]">{statusLabel}</span>
                            </>
                          )}
                          {res.status === 'preparing' && (
                            <>
                              <Clock className="w-4 h-4 text-[#9A5B04]" aria-hidden="true" />
                              <span className="text-[#9A5B04]">{statusLabel}</span>
                            </>
                          )}
                          {isCancelled && (
                            <>
                              <XCircle className="w-4 h-4 text-[#B91C1C]" aria-hidden="true" />
                              <span className="text-[#B91C1C]">{statusLabel}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="py-3 text-sm text-[#4A5750] flex flex-wrap items-center gap-2">
                        <span>
                          {res.deliveryMethod === 'pickup'
                            ? 'استلام من فرع النصر'
                            : `توصيل إلى: ${res.deliveryAddress ?? 'الإسكندرية'}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{res.pickupSlot}</span>
                      </div>

                      <ul className="divide-y divide-[#F0F2F1] text-sm">
                        {res.items.map((item) => (
                          <li
                            key={item.productId}
                            className="py-2 flex items-center justify-between gap-4"
                          >
                            <span className="text-[#121815]">
                              {item.nameAr}{' '}
                              <span className="text-xs text-[#526059]">
                                ({item.unitAr} × {item.quantity})
                              </span>
                            </span>
                            <span className="font-mono tabular-nums text-[#121815] font-medium shrink-0">
                              {formatEgp(item.lineTotalEgp)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 pt-3 border-t border-[#E2E7E4] flex flex-wrap items-center justify-between gap-4">
                        <div className="text-sm">
                          <span className="text-[#526059]">الإجمالي النهائي: </span>
                          <span className="font-mono tabular-nums font-bold text-[#121815] text-base">
                            {formatEgp(res.totalEgp)}
                          </span>
                        </div>

                        {!isCancelled && (
                          <button
                            type="button"
                            disabled={busyCode === res.code}
                            onClick={() => void handleCancel(res.code)}
                            className="px-3.5 py-1.5 rounded-lg border border-[#E2E7E4] text-xs font-medium text-[#B91C1C] hover:border-[#B91C1C] hover:bg-[#FDF2F2] transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            {busyCode === res.code ? 'جاري الإلغاء...' : 'إلغاء الحجز'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
