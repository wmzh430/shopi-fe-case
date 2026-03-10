import * as React from 'react'
import {
  Outlet,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import type { AuthState } from './routerTypes'
import { Layout } from '@/components/Layout'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { ProductPage } from '@/pages/ProductPage'

export type RouterContext = { auth: AuthState }

const RootRoute = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <React.Fragment>
      <Layout>
        <Outlet />
      </Layout>
      <TanStackRouterDevtools position="bottom-right" />
    </React.Fragment>
  ),
})

const IndexRoute = createRoute({
  getParentRoute: () => RootRoute,
  path: '/',
  component: HomePage,
})

const LoginRoute = createRoute({
  getParentRoute: () => RootRoute,
  path: '/login',
  component: LoginPage,
})

const ProductRoute = createRoute({
  getParentRoute: () => RootRoute,
  path: '/product/$slug',
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthed) {
      throw redirect({
        to: '/login',
        search: { redirect: location.href },
      })
    }
  },
  component: ProductPage,
})

const routeTree = RootRoute.addChildren([IndexRoute, LoginRoute, ProductRoute])

export const router = createRouter({
  routeTree,
  context: {
    // Will be replaced in <RouterProvider context={{ auth }} />
    auth: undefined as unknown as AuthState,
  },
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
