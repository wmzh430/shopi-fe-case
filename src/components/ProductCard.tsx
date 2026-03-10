import { Link } from '@tanstack/react-router'
import { Stars } from './Stars'

export type ProductCardModel = {
  id?: string
  slug?: string
  title?: string
  price?: number | string
  rating?: number | null
  images?: Array<string> | string | null
  image?: string | null
}

function getCover(p: ProductCardModel) {
  const imgs = Array.isArray(p.images) ? p.images : p.images ? [p.images] : []
  return imgs[0] ?? p.image ?? ''
}

export function ProductCard({ product }: { product: ProductCardModel }) {
  const cover = getCover(product)
  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug ?? '' }}
      className="productCard"
    >
      <div className="productImageWrap">
        {cover ? (
          <img src={cover} alt={product.title ?? 'Product'} className="productImage" />
        ) : (
          <div className="imagePlaceholder" aria-hidden="true" />
        )}
      </div>

      <div className="productMeta">
        <div className="productTitle" title={product.title ?? ''}>
          {product.title ?? 'Untitled'}
        </div>
        <div className="productPriceRow">
          <div className="productPrice">Ksh. {String(product.price ?? '-')}</div>
          <Stars value={product.rating ?? 0} />
        </div>
      </div>
    </Link>
  )
}
