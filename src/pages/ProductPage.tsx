import { useApolloClient } from '@apollo/client'
import { Link, useParams } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { Carousel } from '@/components/Carousel'
import { Stars } from '@/components/Stars'
import {
  PRODUCT_BY_SLUG_V1,
  PRODUCT_BY_SLUG_V2,
  PRODUCT_REVIEWS_V1,
  PRODUCT_REVIEWS_V2,
} from '@/graphql/queries'
import { ADD_REVIEW_V1 } from '@/graphql/mutations'
import { runFirstSuccessful } from '@/utils/graphqlFallback'

type ProductModel = {
  id?: string
  slug?: string
  title?: string
  price?: number | string
  rating?: number
  description?: string
  images?: Array<string> | string | null
  image?: string | null
  video?: string | null
  videoUrl?: string | null
  inStock?: boolean
  isNegotiable?: boolean
  shop?: { name?: string }
}

type ReviewModel = {
  id?: string
  review?: string
  rating?: number
  createdAt?: string
  user?: { email?: string; name?: string }
}

function normalizeProduct(data: any): ProductModel | null {
  const root = data?.getProductBySlug
  if (!root) return null
  return (root.product ?? root) as ProductModel
}

function normalizeReviews(data: any): ReviewModel[] {
  const root = data?.getProductReviews
  if (!root) return []

  if (Array.isArray(root.reviews)) return root.reviews
  if (Array.isArray(root.edges)) return root.edges.map((e: any) => e?.node).filter(Boolean)
  return []
}

function normalizeReviewsPage(data: any): { endCursor?: string; hasNextPage?: boolean } {
  return data?.getProductReviews?.pageInfo ?? {}
}

export function ProductPage() {
  const { slug } = useParams({ strict: false }) as { slug: string }
  const client = useApolloClient()

  const [tab, setTab] = useState<'desc' | 'reviews'>('desc')

  const [product, setProduct] = useState<ProductModel | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [reviews, setReviews] = useState<ReviewModel[]>([])
  const [reviewsCursor, setReviewsCursor] = useState<string | undefined>(undefined)
  const [reviewsHasNext, setReviewsHasNext] = useState(false)
  const [reviewsLoading, setReviewsLoading] = useState(false)

  const [showAdd, setShowAdd] = useState(false)
  const [newRating, setNewRating] = useState(5)
  const [newText, setNewText] = useState('')
  const [submitLoading, setSubmitLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const productQueries = useMemo(
    () => [
      { key: 'product-v1', document: PRODUCT_BY_SLUG_V1, pick: (d: any) => d },
      { key: 'product-v2', document: PRODUCT_BY_SLUG_V2, pick: (d: any) => d },
    ],
    [],
  )

  const reviewQueries = useMemo(
    () => [
      { key: 'reviews-v1', document: PRODUCT_REVIEWS_V1, pick: (d: any) => d },
      { key: 'reviews-v2', document: PRODUCT_REVIEWS_V2, pick: (d: any) => d },
    ],
    [],
  )

  async function loadProduct() {
    setLoading(true)
    setError(null)
    try {
      const res = await runFirstSuccessful(client, productQueries, { slug })
      const p = normalizeProduct(res.data)
      if (!p) throw new Error('Product not found')
      setProduct(p)
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load product')
    } finally {
      setLoading(false)
    }
  }

  async function loadReviews(nextCursor?: string) {
    setReviewsLoading(true)
    try {
      const res = await runFirstSuccessful(client, reviewQueries, {
        slug,
        cursor: nextCursor ?? null,
      })
      const list = normalizeReviews(res.data)
      const page = normalizeReviewsPage(res.data)

      setReviews((prev) => (nextCursor ? [...prev, ...list] : list))
      setReviewsCursor(page.endCursor)
      setReviewsHasNext(Boolean(page.hasNextPage))
    } catch {
      // reviews are optional
      setReviews((prev) => (nextCursor ? prev : []))
      setReviewsHasNext(false)
      setReviewsCursor(undefined)
    } finally {
      setReviewsLoading(false)
    }
  }

  useEffect(() => {
    loadProduct()
    loadReviews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  const media = useMemo(() => {
    const imgs = Array.isArray(product?.images)
      ? product?.images
      : product?.images
        ? [product?.images]
        : []

    const allImgs = [...imgs, ...(product?.image ? [product.image] : [])].filter(Boolean) as string[]

    const video = (product?.videoUrl ?? product?.video ?? null) as string | null

    return { images: allImgs, video }
  }, [product])

  const [mediaMode, setMediaMode] = useState<'images' | 'video'>('images')
  useEffect(() => {
    setMediaMode(media.video ? 'video' : 'images')
  }, [media.video])

  async function submitReview() {
    if (!product?.id) return
    setSubmitError(null)
    setSubmitLoading(true)
    try {
      const res = await client.mutate({
        mutation: ADD_REVIEW_V1,
        variables: {
          product: product.id,
          review: newText,
          rating: newRating,
          isImages: true,
        },
      })

      const created = (res.data as any)?.addProductReview
      if (created) {
        setReviews((prev) => [created, ...prev])
      }
      setShowAdd(false)
      setNewText('')
      setNewRating(5)
    } catch (e: any) {
      setSubmitError(e?.message ?? 'Failed to submit review')
    } finally {
      setSubmitLoading(false)
    }
  }

  if (loading) return <div className="muted">Loading...</div>
  if (error) return <div className="error">{error}</div>
  if (!product) return <div className="muted">Not found</div>

  return (
    <div className="productPage">
      <div className="backRow">
        <Link to="/" className="link">
          ← Back
        </Link>
      </div>

      <div className="productTop">
        <div>
          <div className="mediaHeader">
            {media.video ? (
              <div className="segmented">
                <button
                  className={mediaMode === 'video' ? 'segBtn segBtnActive' : 'segBtn'}
                  onClick={() => setMediaMode('video')}
                >
                  Video
                </button>
                <button
                  className={mediaMode === 'images' ? 'segBtn segBtnActive' : 'segBtn'}
                  onClick={() => setMediaMode('images')}
                >
                  Images
                </button>
              </div>
            ) : null}
          </div>

          {mediaMode === 'video' && media.video ? (
            <video className="video" controls src={media.video} />
          ) : (
            <Carousel images={media.images} />
          )}
        </div>

        <div className="productSummary">
          <div className="productHeading">
            <h1 className="h1">{product.title ?? 'Product'}</h1>
            <Stars value={product.rating ?? 0} />
          </div>

          <div className="priceBox">
            <div className="priceMain">Ksh {String(product.price ?? '-')}</div>
            {product.isNegotiable ? <div className="badge">Negotiable</div> : null}
          </div>

          <ul className="infoList">
            <li>
              <span className="muted">Stock:</span> {product.inStock ? 'In Stock' : '—'}
            </li>
            <li>
              <span className="muted">Shop:</span> {product.shop?.name ?? '—'}
            </li>
          </ul>

          <div className="tabs">
            <button
              className={tab === 'desc' ? 'tab tabActive' : 'tab'}
              onClick={() => setTab('desc')}
            >
              Description
            </button>
            <button
              className={tab === 'reviews' ? 'tab tabActive' : 'tab'}
              onClick={() => setTab('reviews')}
            >
              Reviews
            </button>
          </div>

          {tab === 'desc' ? (
            <div className="panel">
              <p className="paragraph">{product.description ?? 'No description available.'}</p>
            </div>
          ) : (
            <div className="panel">
              <div className="reviewsHeader">
                <div>
                  <div className="h2">Customer reviews</div>
                  <div className="muted small">Share your experience — it will be public.</div>
                </div>
                <button className="button buttonPrimary" onClick={() => setShowAdd(true)}>
                  Add Review
                </button>
              </div>

              {reviewsLoading && reviews.length === 0 ? <div className="muted">Loading…</div> : null}

              <div className="reviewsList">
                {reviews.map((r) => (
                  <div key={r.id ?? Math.random()} className="reviewCard">
                    <div className="reviewTop">
                      <div className="avatar">{(r.user?.name ?? r.user?.email ?? 'U')[0]?.toUpperCase()}</div>
                      <div>
                        <div className="reviewBy">
                          {r.user?.name ?? r.user?.email ?? 'Anonymous'}
                        </div>
                        <div className="muted small">
                          {r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}
                        </div>
                      </div>
                      <div className="reviewStars">
                        <Stars value={r.rating ?? 0} />
                      </div>
                    </div>
                    <div className="paragraph">{r.review}</div>
                  </div>
                ))}
              </div>

              {reviewsHasNext ? (
                <div className="footerActions">
                  <button
                    className="button buttonSecondary"
                    disabled={reviewsLoading}
                    onClick={() => loadReviews(reviewsCursor)}
                  >
                    {reviewsLoading ? 'Loading…' : 'Load more'}
                  </button>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {showAdd ? (
        <div className="modalOverlay" role="dialog" aria-modal="true" aria-label="Add review">
          <div className="modal">
            <div className="modalHeader">
              <div className="h2">Your review matters</div>
              <button className="iconBtn" onClick={() => setShowAdd(false)} aria-label="Close">
                ✕
              </button>
            </div>

            <div className="field">
              <span className="label">Rating</span>
              <div className="ratingRow">
                {Array.from({ length: 5 }).map((_, i) => {
                  const v = i + 1
                  return (
                    <button
                      key={v}
                      type="button"
                      className={v <= newRating ? 'rateStar rateStarActive' : 'rateStar'}
                      onClick={() => setNewRating(v)}
                      aria-label={`Set rating ${v}`}
                    >
                      ★
                    </button>
                  )
                })}
              </div>
            </div>

            <label className="field">
              <span className="label">Review</span>
              <textarea
                className="textarea"
                rows={5}
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="Share your experience…"
              />
            </label>

            {submitError ? <div className="error">{submitError}</div> : null}

            <div className="modalActions">
              <button className="button buttonSecondary" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <button
                className="button buttonPrimary"
                onClick={() => submitReview()}
                disabled={submitLoading || newText.trim().length < 3}
              >
                {submitLoading ? 'Submitting…' : 'Submit review'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
