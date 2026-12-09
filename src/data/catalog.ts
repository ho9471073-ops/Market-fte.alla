export type DepartmentId =
  | 'all'
  | 'bundles'
  | 'dairy'
  | 'meat'
  | 'pantry'
  | 'produce'
  | 'bakery';

export type MediaKey =
  | 'hero'
  | 'dairy'
  | 'meat'
  | 'pantry'
  | 'produce'
  | 'bakery';

export interface ProductItem {
  id: string;
  nameAr: string;
  nameEn: string;
  department: Exclude<DepartmentId, 'all'>;
  departmentLabelAr: string;
  unitAr: string;
  priceEgp: number;
  originalPriceEgp?: number;
  stock: number;
  originAr: string;
  descriptionAr: string;
  mediaKey: Exclude<MediaKey, 'hero'>;
  featured?: boolean;
}

export interface BranchInfo {
  nameAr: string;
  shortNameAr: string;
  addressAr: string;
  cityAr: string;
  hotline: string;
  hoursAr: string;
  mapsUrl: string;
  pickupPrepMinutes: number;
  reservationHoldHours: number;
  deliveryFeeEgp: number;
  freeDeliveryThresholdEgp: number;
  paymentMethodsAr: string[];
}

export type DeliveryMethod = 'pickup' | 'delivery';
export type ReservationStatus = 'preparing' | 'ready' | 'cancelled';

export interface ReservationLineItem {
  productId: string;
  nameAr: string;
  unitAr: string;
  quantity: number;
  unitPriceEgp: number;
  lineTotalEgp: number;
}

export interface ReservationRecord {
  code: string;
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  pickupSlot: string;
  deliveryAddress?: string;
  notes?: string;
  items: ReservationLineItem[];
  subtotalEgp: number;
  deliveryFeeEgp: number;
  savingsEgp: number;
  totalEgp: number;
  status: ReservationStatus;
  createdAt: string;
}

export const BRANCH_INFO: BranchInfo = {
  nameAr: 'فتح الله ماركت — فرع النصر',
  shortNameAr: 'فتح الله · فرع النصر',
  addressAr:
    'أبراج حدائق اللوتس، شارع النصر متفرع من شارع ١٤ مايو، حوض ملقة اللجان نمرة ٨، سموحة، الإسكندرية ٢١٥٠٠',
  cityAr: 'سموحة، الإسكندرية',
  hotline: '15260',
  hoursAr: 'يومياً من ٨:٠٠ صباحاً حتى ٢:٠٠ بعد منتصف الليل',
  mapsUrl: 'https://maps.app.goo.gl/FdgZLB6FG79Y9ERx7',
  pickupPrepMinutes: 45,
  reservationHoldHours: 24,
  deliveryFeeEgp: 35,
  freeDeliveryThresholdEgp: 1000,
  paymentMethodsAr: ['الدفع نقداً عند الاستلام', 'بطاقة بنكية أو ميزة عند الاستلام'],
};

export const DEPARTMENT_TABS: Array<{ id: DepartmentId; labelAr: string }> = [
  { id: 'all', labelAr: 'كل الأقسام' },
  { id: 'bundles', labelAr: 'عروض التوفير' },
  { id: 'dairy', labelAr: 'ألبان وأجبان' },
  { id: 'meat', labelAr: 'لحوم ودواجن' },
  { id: 'pantry', labelAr: 'بقالة وزيوت' },
  { id: 'produce', labelAr: 'خضروات وفاكهة' },
  { id: 'bakery', labelAr: 'مخبوزات' },
];

export const PICKUP_SLOTS: string[] = [
  'خلال ٤٥ دقيقة (تجهيز فوري)',
  'اليوم — الفترة المسائية (٥:٠٠ م - ٩:٠٠ م)',
  'اليوم — السهرة (٩:٠٠ م - ١:٠٠ ص)',
  'غداً — الفترة الصباحية (٩:٠٠ ص - ١:٠٠ م)',
];

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'dairy-roumy-aged',
    nameAr: 'جبن رومي قديم بطارخ ممتاز',
    nameEn: 'Aged Egyptian Roumy Cheese',
    department: 'dairy',
    departmentLabelAr: 'ألبان وأجبان',
    unitAr: '١ كجم',
    priceEgp: 340,
    originalPriceEgp: 375,
    stock: 24,
    originAr: 'إنتاج دمياط الفاخر',
    descriptionAr: 'جبن رومي معتق بمذاق غني ومقرمش مثالي للساندوتشات والمائدة اليومية.',
    mediaKey: 'dairy',
    featured: true,
  },
  {
    id: 'dairy-white-feta',
    nameAr: 'جبن أبيض ثلاجة طبيعي قليل الملح',
    nameEn: 'Natural White Refrigerator Cheese',
    department: 'dairy',
    departmentLabelAr: 'ألبان وأجبان',
    unitAr: '٥٠٠ جم',
    priceEgp: 95,
    stock: 40,
    originAr: 'مزارع الدلتا',
    descriptionAr: 'جبن أبيض طازج كريمي القوام محضر من الحليب الطبيعي ١٠٠٪.',
    mediaKey: 'dairy',
  },
  {
    id: 'dairy-fresh-milk',
    nameAr: 'لبن بقري طازج كامل الدسم',
    nameEn: 'Fresh Full Cream Farm Milk',
    department: 'dairy',
    departmentLabelAr: 'ألبان وأجبان',
    unitAr: '١ لتر',
    priceEgp: 46,
    stock: 55,
    originAr: 'مزارع الإسكندرية',
    descriptionAr: 'حليب مبستر يومي طازج معبأ ومبرد لضمان أعلى جودة ونقاء.',
    mediaKey: 'dairy',
  },
  {
    id: 'meat-beef-ribeye',
    nameAr: 'لحم بقري بلدي ممتاز — إنتركوت',
    nameEn: 'Prime Local Beef Ribeye',
    department: 'meat',
    departmentLabelAr: 'لحوم ودواجن',
    unitAr: '١ كجم',
    priceEgp: 445,
    originalPriceEgp: 480,
    stock: 16,
    originAr: 'جزارة فتح الله المعتمدة',
    descriptionAr: 'قطعيات إنتركوت بلدي طازجة مختارة يومياً، طرية ومناسبة للشوي والطهي السريع.',
    mediaKey: 'meat',
    featured: true,
  },
  {
    id: 'meat-chicken-fillet',
    nameAr: 'صدور دجاج فيليه طازجة مخلي',
    nameEn: 'Fresh Chicken Breast Fillet',
    department: 'meat',
    departmentLabelAr: 'لحوم ودواجن',
    unitAr: '١ كجم',
    priceEgp: 225,
    stock: 30,
    originAr: 'مزارع مبردة يومياً',
    descriptionAr: 'صدور دجاج نظيفة ومخلية جاهزة للشوي أو البانيه بدون أي إضافات.',
    mediaKey: 'meat',
  },
  {
    id: 'meat-beef-minced',
    nameAr: 'لحم بقري مفروم بلدي قليل الدهن',
    nameEn: 'Lean Local Minced Beef',
    department: 'meat',
    departmentLabelAr: 'لحوم ودواجن',
    unitAr: '٥٠٠ جم',
    priceEgp: 215,
    stock: 22,
    originAr: 'جزارة فتح الله المعتمدة',
    descriptionAr: 'يفرم طازجاً عند الطلب بنسبة دهن متوازنة ١٥٪ للكفتة والمكرونة.',
    mediaKey: 'meat',
  },
  {
    id: 'pantry-olive-oil',
    nameAr: 'زيت زيتون بكر ممتاز عصرة أولى',
    nameEn: 'Extra Virgin Olive Oil',
    department: 'pantry',
    departmentLabelAr: 'بقالة وزيوت',
    unitAr: '٧٥٠ مل',
    priceEgp: 390,
    originalPriceEgp: 430,
    stock: 18,
    originAr: 'معاصر مطروح وسيوة',
    descriptionAr: 'زيت زيتون بكر معصور على البارد بنكهة نقية ودرجة حموضة منخفضة.',
    mediaKey: 'pantry',
    featured: true,
  },
  {
    id: 'pantry-egyptian-rice',
    nameAr: 'أرز مصري فاخر حبة عريضة',
    nameEn: 'Premium Egyptian Short Grain Rice',
    department: 'pantry',
    departmentLabelAr: 'بقالة وزيوت',
    unitAr: '٥ كجم',
    priceEgp: 175,
    stock: 45,
    originAr: 'كفر الشيخ',
    descriptionAr: 'أرز مصري نقي منقى إلكترونياً بدون كسر، مثالي للطبخ اليومي والمحشي.',
    mediaKey: 'pantry',
  },
  {
    id: 'pantry-clover-honey',
    nameAr: 'عسل نحل برسيم طبيعي ١٠٠٪',
    nameEn: 'Pure Natural Clover Honey',
    department: 'pantry',
    departmentLabelAr: 'بقالة وزيوت',
    unitAr: '١ كجم',
    priceEgp: 260,
    stock: 20,
    originAr: 'مناحل الصعيد والدلتا',
    descriptionAr: 'عسل نقي غير مسخن غني بالعناصر الطبيعية، معبأ في برطمان زجاجي محكم.',
    mediaKey: 'pantry',
  },
  {
    id: 'pantry-pasta-trio',
    nameAr: 'عبوة توفير مكرونة سباجيتي (٣ عبوات)',
    nameEn: 'Spaghetti Value Trio Pack',
    department: 'pantry',
    departmentLabelAr: 'بقالة وزيوت',
    unitAr: '٥٠٠ جم × ٣',
    priceEgp: 96,
    originalPriceEgp: 114,
    stock: 60,
    originAr: 'سمولينا فاخرة',
    descriptionAr: 'مكرونة من القمح الصلب لا تعجن أثناء الطهي ومناسبة لجميع الصلصات.',
    mediaKey: 'pantry',
  },
  {
    id: 'produce-valencia-orange',
    nameAr: 'برتقال عصير فالنسي طازج منتقى',
    nameEn: 'Fresh Valencia Oranges',
    department: 'produce',
    departmentLabelAr: 'خضروات وفاكهة',
    unitAr: '٢ كجم',
    priceEgp: 44,
    stock: 70,
    originAr: 'بساتين البحيرة',
    descriptionAr: 'برتقال غني بالعصير ومذاق متوازن بين الحلاوة والانتعاش.',
    mediaKey: 'produce',
  },
  {
    id: 'produce-pomegranate',
    nameAr: 'رمان منفلوطي أحمر فاخر',
    nameEn: 'Ruby Manfalouty Pomegranate',
    department: 'produce',
    departmentLabelAr: 'خضروات وفاكهة',
    unitAr: '١.٥ كجم',
    priceEgp: 58,
    stock: 35,
    originAr: 'أسيوط',
    descriptionAr: 'حبات رمان كبيرة ممتلئة بالعصير وحلوة المذاق منتقاة يومياً.',
    mediaKey: 'produce',
  },
  {
    id: 'produce-daily-veg-crate',
    nameAr: 'صندوق خضار اليوم الطازج (٤ أصناف)',
    nameEn: 'Daily Fresh Vegetable Box',
    department: 'produce',
    departmentLabelAr: 'خضروات وفاكهة',
    unitAr: '٤ كجم',
    priceEgp: 115,
    originalPriceEgp: 135,
    stock: 25,
    originAr: 'توريد صباحي يومي',
    descriptionAr: 'يضم طماطم شيري، خيار بلدي، فلفل رومي، ونعناع طازج مغلف بعناية.',
    mediaKey: 'produce',
    featured: true,
  },
  {
    id: 'bakery-feteer',
    nameAr: 'فطير مشلتت بالسمن البلدي',
    nameEn: 'Traditional Butter Feteer Meshaltet',
    department: 'bakery',
    departmentLabelAr: 'مخبوزات',
    unitAr: '٧٠٠ جم',
    priceEgp: 145,
    stock: 15,
    originAr: 'مخبز فرع النصر',
    descriptionAr: 'مخبوز طازجاً كل ساعتين بطبقات هشة مقرمشة وسمن بلدي أصلي.',
    mediaKey: 'bakery',
    featured: true,
  },
  {
    id: 'bakery-croissant-box',
    nameAr: 'علبة كرواسون بالزبدة الطبيعية (٤ قطع)',
    nameEn: 'All-Butter Croissant Box',
    department: 'bakery',
    departmentLabelAr: 'مخبوزات',
    unitAr: '٤ قطع',
    priceEgp: 88,
    stock: 28,
    originAr: 'مخبز فرع النصر',
    descriptionAr: 'كرواسون ذهبي مورق مخبوز صباحاً بالزبدة الأوروبية الطبيعية.',
    mediaKey: 'bakery',
  },
  {
    id: 'bakery-sourdough',
    nameAr: 'خبز ساوردو مخبوز بالحجر',
    nameEn: 'Stone-Baked Artisan Sourdough',
    department: 'bakery',
    departmentLabelAr: 'مخبوزات',
    unitAr: '٦٠٠ جم',
    priceEgp: 65,
    stock: 20,
    originAr: 'مخبز فرع النصر',
    descriptionAr: 'تخمير طبيعي بطيء ٢٤ ساعة لقشرة مقرمشة ولب طري سهل الهضم.',
    mediaKey: 'bakery',
  },
  {
    id: 'bundle-breakfast-family',
    nameAr: 'بوكس الفطار والجبن العائلي',
    nameEn: 'Family Breakfast & Dairy Bundle',
    department: 'bundles',
    departmentLabelAr: 'عروض التوفير',
    unitAr: '٤ منتجات متكاملة',
    priceEgp: 520,
    originalPriceEgp: 569,
    stock: 12,
    originAr: 'عرض فرع النصر الحصري',
    descriptionAr: 'يشمل ١ كجم جبن رومي قديم + ٥٠٠ جم جبن أبيض + ١ لتر لبن طازج + ٤ كرواسون زبدة.',
    mediaKey: 'dairy',
  },
  {
    id: 'bundle-pantry-essentials',
    nameAr: 'بوكس المطبخ والأساسيات الشهرية',
    nameEn: 'Monthly Pantry Essentials Bundle',
    department: 'bundles',
    departmentLabelAr: 'عروض التوفير',
    unitAr: '٤ منتجات أساسية',
    priceEgp: 860,
    originalPriceEgp: 921,
    stock: 10,
    originAr: 'عرض فرع النصر الحصري',
    descriptionAr: 'يشمل ٥ كجم أرز مصري + ٧٥٠ مل زيت زيتون بكر + ١ كجم عسل نحل + ٣ عبوات مكرونة.',
    mediaKey: 'pantry',
  },
];
