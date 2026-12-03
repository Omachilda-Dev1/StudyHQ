/** Browser helpers for calling our API routes with consistent error messages. */

export class FetchError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message)
  }
}

async function handle<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message =
      (data as { error?: string }).error ??
      (res.status === 401
        ? 'Your session has expired. Please sign in again.'
        : 'Something went wrong. Please try again.')
    throw new FetchError(message, res.status, (data as { code?: string }).code)
  }
  return data as T
}

export async function getJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, { ...init, cache: 'no-store' })
  } catch {
    throw new FetchError('You appear to be offline. Check your connection and try again.', 0)
  }
  return handle<T>(res)
}

export async function postJson<T = unknown>(url: string, body?: unknown, method = 'POST'): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new FetchError('You appear to be offline. Check your connection and try again.', 0)
  }
  return handle<T>(res)
}
