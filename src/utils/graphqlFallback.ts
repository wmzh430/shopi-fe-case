import type { ApolloClient, DocumentNode, NormalizedCacheObject } from '@apollo/client'

export type FallbackQuery<TData> = {
  key: string
  document: DocumentNode
  pick: (data: any) => TData
}

export async function runFirstSuccessful<TData>(
  client: ApolloClient<NormalizedCacheObject>,
  queries: Array<FallbackQuery<TData>>,
  variables: Record<string, any>,
) {
  const errors: Array<{ key: string; message: string }> = []

  for (const q of queries) {
    try {
      const res = await client.query({
        query: q.document,
        variables,
        fetchPolicy: 'network-only',
      })

      const picked = q.pick(res.data)
      return { data: picked, used: q.key, errors }
    } catch (e: any) {
      errors.push({ key: q.key, message: e?.message ?? String(e) })
    }
  }

  const err = new Error(
    `All GraphQL fallbacks failed. Tried: ${queries.map((q) => q.key).join(', ')}.`,
  )
  ;(err as any).details = errors
  throw err
}
