import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BRANCH_INFO,
  INITIAL_PRODUCTS,
  type DepartmentId,
  type ProductItem,
  type ReservationRecord,
} from './data/catalog';
import {
  calculateReservationTotals,
  formatEgp,
  type BasketEntry,
} from './utils/storeLogic';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { FeaturedShowcase } from './components/FeaturedShowcase';
import { PriceCatalog } from './components/PriceCatalog';
import { AssistantSection } from './components/AssistantSection';
import { LocationAndReservations } from './components/LocationAndReservations';
import { ReservationDrawer } from './components/ReservationDrawer';

const STORAGE_CODES_KEY = 'fathalla_elnasr_reservation_codes';
const STORAGE_BASKET_KEY = 'fathalla_elnasr_basket';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [activeDepartment, setActiveDepartment] = useState<DepartmentId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [basket, setBasket] = useState<BasketEntry[]>(() =>
    readStoredJson<BasketEntry[]>(STORAGE_BASKET_KEY, [])
  );
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const assistantInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_BASKET_KEY, JSON.stringify(basket));
  }, [basket]);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const catRes = await fetch('/api/catalog');
        if (catRes.ok) {
          const catData = (await catRes.json()) as { products?: ProductItem[] };
          if (active && Array.isArray(catData.products)) {
            setProducts(catData.products);
          }
        }
      } catch {
        // Keep deterministic INITIAL_PRODUCTS fallback if offline
      }

      const savedCodes = readStoredJson<string[]>(STORAGE_CODES_KEY, []);
      if (savedCodes.length > 0) {
        try {
          const res = await fetch(
            `/api/reservations?codes=${encodeURIComponent(savedCodes.join(','))}`
          );
          if (res.ok) {
            const data = (await res.json()) as {
              reservations?: ReservationRecord[];
            };
            if (active && Array.isArray(data.reservations)) {
              setReservations(data.reservations);
            }
          }
        } catch {
          // Ignore network lookup failure on startup
        }
      }
    }

    void loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const basketMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of basket) {
      if (entry.quantity > 0) map.set(entry.productId, entry.quantity);
    }
    return map;
  }, [basket]);

  const basketTotals = useMemo(
    () => calculateReservationTotals(basket, products, 'pickup', BRANCH_INFO),
    [basket, products]
  );

  const basketSummaryText = useMemo(() => {
    if (basketTotals.items.length === 0) return '';
    return (
      basketTotals.items
        .map((item) => `- ${item.nameAr} × ${item.quantity} (${formatEgp(item.lineTotalEgp)})`)
        .join('\n') + `\nالإجمالي الحالي في السلة: ${formatEgp(basketTotals.subtotalEgp)}`
    );
  }, [basketTotals]);

  function handleUpdateQuantity(productId: string, nextQty: number) {
    const product = products.find((p) => p.id === productId);
    const maxStock = product?.stock ?? 0;
    const clamped = Math.max(0, Math.min(nextQty, maxStock));

    setBasket((prev) => {
      const existing = prev.find((e) => e.productId === productId);
      if (clamped === 0) {
        return prev.filter((e) => e.productId !== productId);
      }
      if (existing) {
        return prev.map((e) =>
          e.productId === productId ? { ...e, quantity: clamped } : e
        );
      }
      return [...prev, { productId, quantity: clamped }];
    });
  }

  function handleAddFromFeatured(productId: string) {
    const current = basketMap.get(productId) ?? 0;
    handleUpdateQuantity(productId, current + 1);
    setIsDrawerOpen(true);
  }

  function handleReservationCreated(
    created: ReservationRecord,
    updatedProducts: ProductItem[]
  ) {
    setProducts(updatedProducts);
    setReservations((prev) => [
      created,
      ...prev.filter((r) => r.code !== created.code),
    ]);

    const prevCodes = readStoredJson<string[]>(STORAGE_CODES_KEY, []);
    const nextCodes = Array.from(new Set([created.code, ...prevCodes]));
    window.localStorage.setItem(STORAGE_CODES_KEY, JSON.stringify(nextCodes));
  }

  async function handleLookupReservations(query: string) {
    const res = await fetch(`/api/reservations?q=${encodeURIComponent(query)}`);
    if (!res.ok) return;
    const data = (await res.json()) as { reservations?: ReservationRecord[] };
    if (Array.isArray(data.reservations)) {
      setReservations(data.reservations);
    }
  }

  async function handleCancelReservation(code: string) {
    const res = await fetch(`/api/reservations/${encodeURIComponent(code)}/cancel`, {
      method: 'PATCH',
    });
    if (!res.ok) return;
    const data = (await res.json()) as {
      reservation?: ReservationRecord;
      products?: ProductItem[];
    };
    if (data.reservation) {
      setReservations((prev) =>
        prev.map((r) => (r.code === code ? data.reservation! : r))
      );
    }
    if (Array.isArray(data.products)) {
      setProducts(data.products);
    }
  }

  function handleFocusAssistant() {
    const section = document.getElementById('assistant');
    section?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      assistantInputRef.current?.focus();
    }, 300);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#121815]">
      <Header
        basketCount={basketTotals.totalItemCount}
        onOpenBasket={() => setIsDrawerOpen(true)}
      />

      <main className="flex-1">
        <HeroSection onFocusAssistant={handleFocusAssistant} />

        <FeaturedShowcase
          products={products}
          onAddProduct={handleAddFromFeatured}
        />

        <PriceCatalog
          products={products}
          activeDepartment={activeDepartment}
          searchQuery={searchQuery}
          basketMap={basketMap}
          onDepartmentChange={setActiveDepartment}
          onSearchChange={setSearchQuery}
          onUpdateQuantity={handleUpdateQuantity}
        />

        <AssistantSection
          inputRef={assistantInputRef}
          basketSummary={basketSummaryText}
        />

        <LocationAndReservations
          reservations={reservations}
          onLookup={handleLookupReservations}
          onCancelReservation={handleCancelReservation}
        />
      </main>

      <footer className="bg-white border-t border-[#E2E7E4] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#526059]">
          <p>
            {BRANCH_INFO.nameAr} · {BRANCH_INFO.cityAr}
          </p>
          <p className="font-mono tabular-nums">
            الخط الساخن {BRANCH_INFO.hotline} · {BRANCH_INFO.hoursAr}
          </p>
        </div>
      </footer>

      <ReservationDrawer
        isOpen={isDrawerOpen}
        products={products}
        basket={basket}
        onClose={() => setIsDrawerOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onClearBasket={() => setBasket([])}
        onReservationCreated={handleReservationCreated}
      />
    </div>
  );
}
