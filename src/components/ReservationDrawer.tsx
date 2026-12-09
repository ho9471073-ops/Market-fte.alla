import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  BRANCH_INFO,
  PICKUP_SLOTS,
  type DeliveryMethod,
  type ProductItem,
  type ReservationRecord,
} from '../data/catalog';
import {
  calculateReservationTotals,
  formatEgp,
  validateReservationInput,
  type BasketEntry,
  type ValidationResult,
} from '../utils/storeLogic';

interface ReservationDrawerProps {
  isOpen: boolean;
  products: ProductItem[];
  basket: BasketEntry[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, nextQty: number) => void;
  onClearBasket: () => void;
  onReservationCreated: (
    reservation: ReservationRecord,
    updatedProducts: ProductItem[]
  ) => void;
}

export function ReservationDrawer({
  isOpen,
  products,
  basket,
  onClose,
  onUpdateQuantity,
  onClearBasket,
  onReservationCreated,
}: ReservationDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [pickupSlot, setPickupSlot] = useState(PICKUP_SLOTS[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ValidationResult['errors']>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedReservation, setConfirmedReservation] =
    useState<ReservationRecord | null>(null);

  if (!isOpen) return null;

  const totals = calculateReservationTotals(
    basket,
    products,
    deliveryMethod,
    BRANCH_INFO
  );
  const productMap = new Map(products.map((p) => [p.id, p]));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateReservationInput(
      {
        customerName,
        customerPhone,
        deliveryMethod,
        pickupSlot,
        deliveryAddress,
        notes,
      },
      totals.totalItemCount
    );

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          basket,
          customerName,
          customerPhone,
          deliveryMethod,
          pickupSlot,
          deliveryAddress,
          notes,
        }),
      });

      const data = (await response.json()) as {
        reservation?: ReservationRecord;
        products?: ProductItem[];
        error?: string;
        fieldErrors?: ValidationResult['errors'];
      };

      if (!response.ok || !data.reservation) {
        if (data.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        throw new Error(data.error || 'تعذر تأكيد الحجز، يرجى المراجعة.');
      }

      setConfirmedReservation(data.reservation);
      onReservationCreated(
        data.reservation,
        data.products ?? products
      );
      onClearBasket();
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'حدث خطأ أثناء تأكيد الحجز.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetAndClose() {
    setConfirmedReservation(null);
    setSubmitError(null);
    setFieldErrors({});
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-r border-[#E2E7E4]">
        <div className="px-6 py-4 border-b border-[#E2E7E4] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#0F5C3E]" aria-hidden="true" />
            <h2 id="drawer-title" className="font-display text-lg font-bold text-[#121815]">
              {confirmedReservation ? 'تم تأكيد الحجز بنجاح' : 'سلة الحجز وتأكيد الطلب'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="إغلاق سلة الحجز"
            onClick={handleResetAndClose}
            className="p-2 rounded-lg text-[#526059] hover:text-[#121815] hover:bg-[#F2F4F3] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {confirmedReservation ? (
            <div data-testid="reservation-confirmation" className="flex flex-col gap-6">
              <div className="rounded-xl border border-[#0F5C3E]/30 bg-[#0F5C3E]/5 p-6 text-center">
                <CheckCircle2
                  className="w-10 h-10 text-[#0F5C3E] mx-auto mb-3"
                  aria-hidden="true"
                />
                <p className="text-sm text-[#4A5750]">كود الحجز الخاص بك</p>
                <p
                  data-testid="confirmed-code"
                  className="font-mono tabular-nums text-2xl font-bold text-[#121815] mt-1"
                >
                  {confirmedReservation.code}
                </p>
                <p className="text-sm text-[#0F5C3E] font-medium mt-2">
                  الحالة: قيد التجهيز — يحتفظ بالبضاعة لمدة {BRANCH_INFO.reservationHoldHours} ساعة
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E7E4] p-5 text-sm flex flex-col gap-3">
                <div className="flex justify-between gap-4">
                  <span className="text-[#526059]">الاسم</span>
                  <span className="font-medium text-[#121815]">
                    {confirmedReservation.customerName}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#526059]">الموبايل</span>
                  <span className="font-mono tabular-nums text-[#121815]">
                    {confirmedReservation.customerPhone}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#526059]">الطريقة</span>
                  <span className="text-[#121815]">
                    {confirmedReservation.deliveryMethod === 'pickup'
                      ? 'استلام من فرع النصر'
                      : 'توصيل للمنزل'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#526059]">الموعد</span>
                  <span className="text-[#121815]">{confirmedReservation.pickupSlot}</span>
                </div>
                <div className="pt-3 border-t border-[#E2E7E4] flex justify-between gap-4 font-bold text-base">
                  <span>الإجمالي عند الاستلام</span>
                  <span className="font-mono tabular-nums text-[#0F5C3E]">
                    {formatEgp(confirmedReservation.totalEgp)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <a
                  href="#reservations"
                  onClick={handleResetAndClose}
                  className="w-full py-3 rounded-lg bg-[#0F5C3E] text-white text-center text-sm font-semibold hover:bg-[#0B4730] transition-colors"
                >
                  متابعة الحجز في قسم حجوزاتي
                </a>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full py-2.5 rounded-lg border border-[#CBD4CF] text-sm font-medium text-[#121815] hover:border-[#0F5C3E] cursor-pointer"
                >
                  العودة للتسوق
                </button>
              </div>
            </div>
          ) : totals.items.length === 0 ? (
            <div className="py-16 text-center flex flex-col items-center gap-3">
              <ShoppingBag className="w-10 h-10 text-[#9AA6A0]" aria-hidden="true" />
              <p className="font-display text-lg font-bold text-[#121815]">
                سلة الحجز فارغة حالياً
              </p>
              <p className="text-sm text-[#526059] max-w-xs">
                اختر المنتجات المطلوبة من دليل الأسعار لإضافتها وحجزها فوراً من فرع النصر.
              </p>
              <a
                href="#catalog"
                onClick={onClose}
                className="mt-2 px-5 py-2.5 rounded-lg bg-[#0F5C3E] text-white text-sm font-medium hover:bg-[#0B4730]"
              >
                تصفح دليل الأسعار
              </a>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <ul className="divide-y divide-[#E2E7E4] border border-[#E2E7E4] rounded-xl bg-[#FAFAF8]">
                {totals.items.map((item) => {
                  const product = productMap.get(item.productId);
                  const maxStock = product?.stock ?? item.quantity;

                  return (
                    <li
                      key={item.productId}
                      className="p-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-bold text-sm text-[#121815] truncate">
                          {item.nameAr}
                        </p>
                        <p className="text-xs text-[#526059] mt-0.5">
                          {item.unitAr} · {formatEgp(item.unitPriceEgp)} للقطعة
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          aria-label={`زيادة ${item.nameAr}`}
                          disabled={item.quantity >= maxStock}
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.quantity + 1)
                          }
                          className="w-7 h-7 rounded border border-[#CBD4CF] bg-white inline-flex items-center justify-center hover:border-[#0F5C3E] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center font-mono tabular-nums text-sm font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`إنقاص ${item.nameAr}`}
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.quantity - 1)
                          }
                          className="w-7 h-7 rounded border border-[#CBD4CF] bg-white inline-flex items-center justify-center hover:border-[#0F5C3E] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`حذف ${item.nameAr}`}
                          onClick={() => onUpdateQuantity(item.productId, 0)}
                          className="p-1.5 text-[#526059] hover:text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="rounded-xl border border-[#E2E7E4] p-4 bg-white flex flex-col gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#526059]">قيمة البضاعة</span>
                  <span className="font-mono tabular-nums font-medium">
                    {formatEgp(totals.subtotalEgp)}
                  </span>
                </div>
                {totals.savingsEgp > 0 && (
                  <div className="flex justify-between text-[#0F5C3E]">
                    <span>إجمالي التوفير من العروض</span>
                    <span className="font-mono tabular-nums font-medium">
                      - {formatEgp(totals.savingsEgp)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#526059]">رسوم الاستلام / التوصيل</span>
                  <span className="font-mono tabular-nums font-medium">
                    {totals.deliveryFeeEgp === 0
                      ? 'مجاني'
                      : formatEgp(totals.deliveryFeeEgp)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#E2E7E4] flex justify-between font-bold text-base text-[#121815]">
                  <span>الإجمالي النهائي</span>
                  <span
                    data-testid="drawer-total"
                    className="font-mono tabular-nums text-[#0F5C3E]"
                  >
                    {formatEgp(totals.totalEgp)}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                <div>
                  <span className="block text-sm font-semibold text-[#121815] mb-2">
                    طريقة الاستلام
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('pickup')}
                      className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                        deliveryMethod === 'pickup'
                          ? 'bg-[#0F5C3E] text-white border-[#0F5C3E]'
                          : 'bg-white text-[#4A5750] border-[#CBD4CF] hover:border-[#0F5C3E]'
                      }`}
                    >
                      استلام من الفرع (مجاني)
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('delivery')}
                      className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                        deliveryMethod === 'delivery'
                          ? 'bg-[#0F5C3E] text-white border-[#0F5C3E]'
                          : 'bg-white text-[#4A5750] border-[#CBD4CF] hover:border-[#0F5C3E]'
                      }`}
                    >
                      توصيل بالإسكندرية
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="res-name"
                    className="block text-sm font-medium text-[#121815] mb-1"
                  >
                    الاسم الكامل
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="مثال: أحمد محمد حسن"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD4CF] text-sm focus:outline-none focus:border-[#0F5C3E]"
                  />
                  {fieldErrors.customerName && (
                    <p className="text-xs text-[#B91C1C] mt-1">
                      {fieldErrors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-phone"
                    className="block text-sm font-medium text-[#121815] mb-1"
                  >
                    رقم الموبايل المصري
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    dir="ltr"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="01012345678"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD4CF] text-sm text-right font-mono focus:outline-none focus:border-[#0F5C3E]"
                  />
                  {fieldErrors.customerPhone && (
                    <p className="text-xs text-[#B91C1C] mt-1">
                      {fieldErrors.customerPhone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="res-slot"
                    className="block text-sm font-medium text-[#121815] mb-1"
                  >
                    {deliveryMethod === 'pickup'
                      ? 'موعد الاستلام المفضل'
                      : 'موعد التوصيل المفضل'}
                  </label>
                  <select
                    id="res-slot"
                    value={pickupSlot}
                    onChange={(e) => setPickupSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD4CF] bg-white text-sm focus:outline-none focus:border-[#0F5C3E]"
                  >
                    {PICKUP_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                {deliveryMethod === 'delivery' && (
                  <div>
                    <label
                      htmlFor="res-address"
                      className="block text-sm font-medium text-[#121815] mb-1"
                    >
                      عنوان التوصيل بالتفصيل (سموحة / الإسكندرية)
                    </label>
                    <input
                      id="res-address"
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="الشارع، رقم العمارة، الدور، الشقة"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD4CF] text-sm focus:outline-none focus:border-[#0F5C3E]"
                    />
                    {fieldErrors.deliveryAddress && (
                      <p className="text-xs text-[#B91C1C] mt-1">
                        {fieldErrors.deliveryAddress}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="res-notes"
                    className="block text-sm font-medium text-[#121815] mb-1"
                  >
                    ملاحظات التجهيز (اختياري)
                  </label>
                  <input
                    id="res-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثال: تقطيع اللحم شرائح رفيعة"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#CBD4CF] text-sm focus:outline-none focus:border-[#0F5C3E]"
                  />
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-[#F5C2C7] bg-[#FDF2F2] text-[#991B1B] px-4 py-3 text-sm"
                  >
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  data-testid="confirm-reservation-button"
                  className="w-full py-3.5 rounded-lg bg-[#0F5C3E] text-white text-sm font-bold hover:bg-[#0B4730] disabled:bg-[#B8C2BD] transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'جاري تسجيل الحجز...'
                    : `تأكيد حجز البضاعة (${formatEgp(totals.totalEgp)})`}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
