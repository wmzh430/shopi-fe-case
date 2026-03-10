import { gql } from '@apollo/client'

// NOTE:
// The API is self-documented (GraphQL). Field/argument names can vary.
// We include a few reasonable variants and pick the first one that works.

export const LANDING_PRODUCTS_V1 = gql`
  query LandingProductsV1($cursor: String) {
    getLandingProducts(cursor: $cursor) {
      products {
        id
        title
        slug
        price
        rating
        images
        image
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`

export const LANDING_PRODUCTS_V2 = gql`
  query LandingProductsV2($cursor: String) {
    getLandingProducts(cursor: $cursor) {
      edges {
        node {
          id
          title
          slug
          price
          rating
          images
          image
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`

export const SEARCH_PRODUCTS_V1 = gql`
  query SearchHomeProductsV1($keyword: String!, $cursor: String) {
    searchHomeProducts(keyword: $keyword, cursor: $cursor) {
      products {
        id
        title
        slug
        price
        rating
        images
        image
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`

export const SEARCH_PRODUCTS_V2 = gql`
  query SearchHomeProductsV2($query: String!, $cursor: String) {
    searchHomeProducts(query: $query, cursor: $cursor) {
      products {
        id
        title
        slug
        price
        rating
        images
        image
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`

export const PRODUCT_BY_SLUG_V1 = gql`
  query ProductBySlugV1($slug: String!) {
    getProductBySlug(slug: $slug) {
      id
      slug
      title
      price
      rating
      description
      images
      image
      video
      videoUrl
      inStock
      isNegotiable
      shop {
        name
      }
    }
  }
`

export const PRODUCT_BY_SLUG_V2 = gql`
  query ProductBySlugV2($slug: String!) {
    getProductBySlug(slug: $slug) {
      product {
        id
        slug
        title
        price
        rating
        description
        images
        image
        video
        videoUrl
        inStock
        isNegotiable
        shop {
          name
        }
      }
    }
  }
`

export const PRODUCT_REVIEWS_V1 = gql`
  query ProductReviewsV1($slug: String!, $cursor: String) {
    getProductReviews(slug: $slug, cursor: $cursor) {
      reviews {
        id
        review
        rating
        createdAt
        user {
          id
          email
          name
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`

export const PRODUCT_REVIEWS_V2 = gql`
  query ProductReviewsV2($slug: String!, $cursor: String) {
    getProductReviews(slug: $slug, cursor: $cursor) {
      edges {
        node {
          id
          review
          rating
          createdAt
          user {
            id
            email
            name
          }
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`
