import { useApolloClient } from '@apollo/client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ProductCard, type ProductCardModel } from '@/components/ProductCard'
import {
  LANDING_PRODUCTS_V1,
  LANDING_PRODUCTS_V2,
  SEARCH_PRODUCTS_V1,
  SEARCH_PRODUCTS_V2,
} from '@/graphql/queries'
import { runFirstSuccessful } from '@/utils/graphqlFallback'

function normalizeProducts(data: any): ProductCardModel[] {
  const root = data?.getLandingProducts ?? data?.searchHomeProducts ?? data

  if (!root) return []

  const direct = root.products
  if (Array.isArray(direct)) return direct

  const edges = root.edges
  if (Array.isArray(edges)) return edges.map((e: any) => e?.node).filter(Boolean)

  return []
}

function normalizePageInfo(data: any): { endCursor?: string; hasNextPage?: boolean } {
  const root = data?.getLandingProducts ?? data?.searchHomeProducts ?? data
  return root?.pageInfo ?? {}
}

export function HomePage() {
  const client = useApolloClient()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [products, setProducts] = useState<ProductCardModel[]>([])
  const [cursor, setCursor] = useState<string | undefined>(undefined)
  const [hasNext, setHasNext] = useState<boolean>(false)

  const [query, setQuery] = useState('')
  const debounced = useRef<number | null>(null)

  const landingQueries = useMemo(
    () => [
      {
        key: 'landing-v1',
        document: LANDING_PRODUCTS_V1,
        pick: (d: any) => d,
      },
      {
        key: 'landing-v2',
        document: LANDING_PRODUCTS_V2,
        pick: (d: any) => d,
      },
    ],
    [],
  )

  const searchQueries = useMemo(
    () => [
      {
        key: 'search-v1',
        document: SEARCH_PRODUCTS_V1,
        pick: (d: any) => d,
      },
      {
        key: 'search-v2',
        document: SEARCH_PRODUCTS_V2,
        pick: (d: any) => d,
      },
    ],
    [],
  )

  async function loadLanding(nextCursor?: string) {
    setLoading(true)
    setError(null)

    try {
      const res = await runFirstSuccessful(client, landingQueries, { cursor: nextCursor ?? null })
      const list = normalizeProducts(res.data)
      const page = normalizePageInfo(res.data)

      setProducts((prev) => (nextCursor ? [...prev, ...list] : list))
      setCursor(page.endCursor)
      setHasNext(Boolean(page.hasNextPage))
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  async function loadSearch(term: string) {
    setLoading(true)
    setError(null)

    try {
      const res = await runFirstSuccessful(client, searchQueries, {
        keyword: term,
        query: term,
        cursor: null,
      })
      const list = normalizeProducts(res.data)
      setProducts(list)
      setHasNext(false)
      setCursor(undefined)
    } catch (e: any) {
      // If the dedicated search query isn't available, fall back to filtering the landing dataset.
      setError(null)
      const lower = term.toLowerCase()
      setProducts((prev) =>
        prev.filter((p) => String(p.title ?? '').toLowerCase().includes(lower)),
      )
      setHasNext(false)
      setCursor(undefined)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLanding()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (debounced.current) window.clearTimeout(debounced.current)

    debounced.current = window.setTimeout(() => {
      const term = query.trim()
      if (!term) {
        loadLanding()
      } else {
        loadSearch(term)
      }
    }, 300)

    return () => {
      if (debounced.current) window.clearTimeout(debounced.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  return (
    <div>
      <div className="searchBarWrap">
        <input
          className="searchInput"
          placeholder="Search products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search products"
        />
      </div>

      {error ? <div className="error">{error}</div> : null}

      {loading && products.length === 0 ? <div className="muted">Loading...</div> : null}

      <div className="grid">
        {products.map((p) => (
          <ProductCard key={p.id ?? p.slug ?? Math.random()} product={p} />
        ))}
      </div>

      <div className="footerActions">
        {loading && products.length > 0 ? <div className="muted">Loading...</div> : null}

        {!query.trim() && hasNext ? (
          <button
            className="button buttonSecondary"
            disabled={loading}
            onClick={() => loadLanding(cursor)}
          >
            Load more
          </button>
        ) : null}
      </div>
    </div>
  )
}
