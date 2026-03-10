# Shopi FE Case Study (TanStack Router + Apollo)

Implements the required frontend features from the case study:

- Product listing page (grid)
- Search bar (debounced)
- Product detail page (protected route)
- Two tabs on product page: Description + Reviews
- Add Review (only when authenticated; product route is protected)
- Token-based auth with React Context + localStorage

## Tech

- React + TypeScript + Vite
- TanStack Router
- Apollo Client

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

The GraphQL endpoint defaults to `https://api-dev.shopi.co.ke/graphql`.

## Notes on GraphQL fields

The API is self-documented and can differ in exact field/argument names.
To keep this project resilient, the app tries **multiple query variants** for:

- `getLandingProducts`
- `searchHomeProducts`
- `getProductBySlug`
- `getProductReviews`

Those variants live in:

- `src/graphql/queries.ts`
- `src/graphql/mutations.ts`

If your schema uses different names (for example `name` instead of `title`, or `media` instead of `images`), adjust those files.

## Auth behavior

- Product detail route `/product/:slug` is protected.
- If unauthenticated, user is redirected to `/login`.
- Token is stored in `localStorage` as `auth_token` and sent as `authorization` header.

