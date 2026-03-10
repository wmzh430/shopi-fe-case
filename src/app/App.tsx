import { ApolloProvider } from '@apollo/client'
import { RouterProvider } from '@tanstack/react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { apolloClient } from './apollo/apolloClient'
import { router } from './router'

function AppInner() {
  const auth = useAuth()
  return <RouterProvider router={router} context={{ auth }} />
}

export function App() {
  return (
    <AuthProvider>
      <ApolloProvider client={apolloClient}>
        <AppInner />
      </ApolloProvider>
    </AuthProvider>
  )
}
