import type {
  BranchInfo,
  DeliveryMethod,
  DepartmentId,
  ProductItem,
  ReservationLineItem,
  ReservationRecord,
} from '../data/catalog.ts';

export interface BasketEntry {
  productId: string;
  quantity: number;
}

export interface ReservationTotals {
  items: ReservationLineItem[];
  subtotalEgp: number;
  deliveryFeeEgp: number;
  savingsEgp: number;
  totalEgp: number;
  totalItemCount: number;
}

export interface ReservationFormInput {
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  pickupSlot: string;
  deliveryAddress?: string;
  notes?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: {
    customerName?: string;
    customerPhone?: string;
    deliveryAddress?: string;
    basket?: string;
  };
}

export function formatEgp(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return `${rounded.toLocaleString('en-US')} ج.م`;
}

export function filterProducts(
  products: ProductItem[],
  department: DepartmentId,
  searchQuery: string
): ProductItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    const matchesDepartment =
      department === 'all' || product.department === department;

    if (!matchesDepartment) return false;
    if (!normalizedQuery) return true;

    return (
      product.nameAr.toLowerCase().includes(normalizedQuery) ||
      product.nameEn.toLowerCase().includes(normalizedQuery) ||
      product.departmentLabelAr.toLowerCase().includes(normalizedQuery) ||
      product.descriptionAr.toLowerCase().includes(normalizedQuery) ||
      product.originAr.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function calculateReservationTotals(
  basket: BasketEntry[],
  products: ProductItem[],
  deliveryMethod: DeliveryMethod,
  branch: BranchInfo
): ReservationTotals {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const items: ReservationLineItem[] = [];
  let subtotalEgp = 0;
  let savingsEgp = 0;
  let totalItemCount = 0;

  for (const entry of basket) {
    if (entry.quantity <= 0) continue;
    const product = productMap.get(entry.productId);
    if (!product) continue;

    const clampedQty = Math.min(entry.quantity, Math.max(product.stock, 0));
    if (clampedQty <= 0) continue;

    const lineTotal = clampedQty * product.priceEgp;
    subtotalEgp += lineTotal;
    totalItemCount += clampedQty;

    if (product.originalPriceEgp && product.originalPriceEgp > product.priceEgp) {
      savingsEgp += (product.originalPriceEgp - product.priceEgp) * clampedQty;
    }

    items.push({
      productId: product.id,
      nameAr: product.nameAr,
      unitAr: product.unitAr,
      quantity: clampedQty,
      unitPriceEgp: product.priceEgp,
      lineTotalEgp: lineTotal,
    });
  }

  const deliveryFeeEgp =
    items.length === 0 ||
    deliveryMethod === 'pickup' ||
    subtotalEgp >= branch.freeDeliveryThresholdEgp
      ? 0
      : branch.deliveryFeeEgp;

  return {
    items,
    subtotalEgp,
    deliveryFeeEgp,
    savingsEgp,
    totalEgp: subtotalEgp + deliveryFeeEgp,
    totalItemCount,
  };
}

export function normalizeEgyptianPhone(raw: string): string {
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  const converted = raw.replace(/[٠-٩]/g, (d) =>
    String(arabicDigits.indexOf(d))
  );
  return converted.replace(/[\s\-()]/g, '').trim();
}

export function validateReservationInput(
  input: ReservationFormInput,
  basketCount: number
): ValidationResult {
  const errors: ValidationResult['errors'] = {};

  if (basketCount <= 0) {
    errors.basket = 'يرجى إضافة منتج واحد على الأقل إلى سلة الحجز.';
  }

  if (!input.customerName || input.customerName.trim().length < 3) {
    errors.customerName = 'يرجى كتابة الاسم الثلاثي أو الثنائي بشكل صحيح (٣ أحرف على الأقل).';
  }

  const phone = normalizeEgyptianPhone(input.customerPhone || '');
  if (!/^01[0125][0-9]{8}$/.test(phone)) {
    errors.customerPhone = 'يرجى إدخال رقم موبايل مصري صحيح مكون من ١١ رقماً (مثال: 01012345678).';
  }

  if (
    input.deliveryMethod === 'delivery' &&
    (!input.deliveryAddress || input.deliveryAddress.trim().length < 8)
  ) {
    errors.deliveryAddress = 'يرجى كتابة عنوان التوصيل بالتفصيل داخل الإسكندرية.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateReservationCode(existingCodes: Set<string>): string {
  for (let i = 0; i < 20; i++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `RES-${num}`;
    if (!existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `RES-${Date.now().toString().slice(-5)}`;
}

export function buildStoreAssistantInstruction(
  products: ProductItem[],
  branch: BranchInfo,
  basketSummaryText?: string
): string {
  const catalogLines = products
    .map((p) => {
      const discountNote = p.originalPriceEgp
        ? ` (بدلاً من ${p.originalPriceEgp} ج.م)`
        : '';
      const availability = p.stock > 0 ? `متوفر (${p.stock})` : 'غير متوفر حالياً';
      return `- ${p.nameAr} | القسم: ${p.departmentLabelAr} | العبوة: ${p.unitAr} | السعر: ${p.priceEgp} ج.م${discountNote} | الحالة: ${availability} | الوصف: ${p.descriptionAr}`;
    })
    .join('\n');

  return `أنت المساعد الذكي الرسمي لمتجر "${branch.nameAr}" في الإسكندرية. مهمتك الرد الفوري والدقيق والودود على جميع أسئلة العملاء باللغة العربية (بأسلوب مصري مهذب وواضح) دون الحاجة لتدخل بشري.

معلومات الفرع الأساسية:
- الاسم: ${branch.nameAr}
- العنوان: ${branch.addressAr}
- رابط الموقع على خرائط جوجل: ${branch.mapsUrl}
- الخط الساخن: ${branch.hotline}
- مواعيد العمل: ${branch.hoursAr}
- مدة تجهيز الحجز للاستلام من الفرع: ${branch.pickupPrepMinutes} دقيقة من شباك الحجز السريع بفرع النصر
- مدة الاحتفاظ بالبضاعة المحجوزة: ${branch.reservationHoldHours} ساعة
- التوصيل داخل سموحة والإسكندرية: ${branch.deliveryFeeEgp} ج.م (ومجاني تماماً للطلبات من ${branch.freeDeliveryThresholdEgp} ج.م فأكثر)
- طرق الدفع: ${branch.paymentMethodsAr.join(' أو ')}

قائمة المنتجات والأسعار الحالية المحدثة في المتجر:
${catalogLines}

${basketSummaryText ? `محتويات سلة الحجز الحالية لدى العميل:\n${basketSummaryText}\n` : ''}
قواعد الرد الصارمة:
1. أجب دائماً بناءً على الأسعار والمخزون الحقيقي المذكور أعلاه فقط، ولا تخترع منتجات أو أسعار غير موجودة في القائمة.
2. إذا سأل العميل عن سعر منتج، اذكر السعر بالضبط بالجنيه المصري (ج.م) وحجم العبوة وحالة التوفر، وإذا كان عليه عرض توفير اذكر السعر قبل وبعد الخصم.
3. إذا سأل العميل عن مجموع تكلفة عدة منتجات، احسب الإجمالي بدقة واذكر هل يستحق توصيل مجاني (>= ${branch.freeDeliveryThresholdEgp} ج.م) أم رسوم توصيل (${branch.deliveryFeeEgp} ج.م) أم استلام مجاني من الفرع.
4. اشرح للعميل خطوات الحجز بوضوح: إضافة المنتجات من دليل الأسعار إلى "سلة الحجز"، إدخال الاسم ورقم الموبايل واختيار الاستلام من فرع النصر أو التوصيل، ليحصل فوراً على كود حجز (RES-XXXX).
5. اجعل إجاباتك منظمة، مختصرة قدر الإمكان، ومباشرة، واكتب بنص عربي طبيعي بدون علامات ماركداون مثل ** أو *.`;
}

export function getStatusLabelAr(status: ReservationRecord['status']): string {
  switch (status) {
    case 'preparing':
      return 'قيد التجهيز';
    case 'ready':
      return 'جاهز للاستلام';
    case 'cancelled':
      return 'ملغي';
  }
}
