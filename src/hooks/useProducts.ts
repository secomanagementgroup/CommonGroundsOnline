import { useCallback, useEffect, useRef, useState } from 'react';
import type { Product, SquareCatalogProduct, SquareCatalogResponse } from '@/types';
import { fallbackProducts } from '@/data/products';
import { supabase } from '@/lib/supabase';

const CACHE_KEY = 'cg_square_catalog';
// Short TTL: Square is the source of truth, so revalidate frequently.
const CACHE_TTL = 60 * 1000;
// Background refresh interval while the page is open.
const REFRESH_INTERVAL = 5 * 60 * 1000;

export type CatalogStatus = 'idle' | 'loading' | 'refreshing' | 'success' | 'error';

interface CachedCatalog {
  products: Product[];
  cachedAt: number;
}

const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const MODIFIER_LIST_ID = 'JG7CFWZAVLG2E5XPGCXG6KBH';

const fallbackBySlug = new Map(
  fallbackProducts.map((p) => [slugify(p.name), p]),
);

function getFallbackImage(name: string): string {
  return fallbackBySlug.get(slugify(name))?.image || '';
}

function getFallbackDescription(name: string): string {
  return fallbackBySlug.get(slugify(name))?.description || '';
}

function mapSquareProduct(sp: SquareCatalogProduct): Product {
  const variations = sp.variations.map((v) => {
    const lowerName = v.name.toLowerCase();
    let size = 'regular';
    if (lowerName.includes('small')) size = 'small';
    else if (lowerName.includes('to go') || lowerName.includes('bottle')) size = 'to_go';
    else if (lowerName.includes('regular') || lowerName.includes('medium')) size = 'regular';

    return {
      id: `${slugify(sp.name)}-${slugify(v.name)}`,
      label: v.name,
      size,
      priceCents: v.priceCents,
      flavor: v.flavor,
      squareVariationId: v.squareVariationId,
    };
  });

  const flavors = [...new Set(variations.map((v) => v.flavor).filter(Boolean))];
  const hasFlavors = flavors.length > 1;

  return {
    id: slugify(sp.name),
    name: sp.name,
    description: sp.description || getFallbackDescription(sp.name),
    image: sp.image || getFallbackImage(sp.name),
    variations,
    hasFlavors,
    squareItemId: sp.squareItemId,
    squareModifierListId: MODIFIER_LIST_ID,
  };
}

function readCache(): CachedCatalog | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCatalog;
    if (!parsed.products || !parsed.cachedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(products: Product[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ products, cachedAt: Date.now() }));
  } catch {
    // ignore
  }
}

function clearCache() {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(() => {
    const cached = readCache();
    return cached?.products ?? fallbackProducts;
  });
  const [status, setStatus] = useState<CatalogStatus>('loading');
  // Tracks whether we have ever successfully loaded the live catalog.
  // Until we have, an error falls back to the static list; after, an error
  // keeps the last live products and surfaces a message instead of silently
  // reverting to stale static data.
  const hasLoadedLiveRef = useRef(false);

  const fetchCatalog = useCallback(async (force: boolean): Promise<boolean> => {
    if (!force) {
      const cached = readCache();
      if (cached && Date.now() - cached.cachedAt < CACHE_TTL) {
        setProducts(cached.products);
        hasLoadedLiveRef.current = true;
        setStatus('success');
        return true;
      }
    }

    setStatus(force ? 'refreshing' : 'loading');

    try {
      const { data, error } = await supabase.functions.invoke<SquareCatalogResponse>(
        'get-square-catalog',
      );

      if (error || !data?.products) throw error || new Error('No products returned');

      const mapped = data.products.map(mapSquareProduct).filter((p) => p.variations.length > 0);

      if (mapped.length === 0) {
        setStatus('error');
        return false;
      }

      writeCache(mapped);
      setProducts(mapped);
      hasLoadedLiveRef.current = true;
      setStatus('success');
      return true;
    } catch {
      // Only use the static fallback on the very first load when we have no
      // live data yet. Once we have loaded the live catalog, keep showing the
      // last live products and surface a refresh-error status instead of
      // silently dropping back to the hardcoded list.
      if (!hasLoadedLiveRef.current) {
        const cached = readCache();
        if (cached?.products.length) {
          setProducts(cached.products);
          hasLoadedLiveRef.current = true;
        } else {
          setProducts(fallbackProducts);
        }
      }
      setStatus('error');
      return false;
    }
  }, []);

  // Initial load: always revalidate against Square.
  useEffect(() => {
    void fetchCatalog(false);
  }, [fetchCatalog]);

  // Refresh when the tab regains focus (user returns to the page).
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchCatalog(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [fetchCatalog]);

  // Periodic background refresh while the page stays open.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void fetchCatalog(false);
      }
    }, REFRESH_INTERVAL);
    return () => window.clearInterval(id);
  }, [fetchCatalog]);

  const refresh = useCallback(async () => {
    clearCache();
    await fetchCatalog(true);
  }, [fetchCatalog]);

  return { products, status, refresh };
}
