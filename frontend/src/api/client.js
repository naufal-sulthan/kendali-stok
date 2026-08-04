const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api'

/**
 * Error dari API dibungkus kelas sendiri supaya komponen bisa membedakan
 * error validasi per-field dari error umum.
 */
export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('Tidak bisa terhubung ke server. Pastikan API sedang berjalan.', 0)
  }

  // 204 No Content tidak punya body, jadi jangan dipaksa di-parse.
  if (response.status === 204) return null

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `Permintaan gagal (${response.status})`,
      response.status,
      payload?.fieldErrors ?? {}
    )
  }

  return payload
}

export const api = {
  listProducts: ({ q = '', page = 0, size = 8, signal } = {}) => {
    const params = new URLSearchParams({ page, size })
    if (q) params.set('q', q)
    return request(`/products?${params}`, { signal })
  },
  getProduct: (id, { signal } = {}) => request(`/products/${id}`, { signal }),
  createProduct: (data) => request('/products', { method: 'POST', body: data }),
  updateProduct: (id, data) => request(`/products/${id}`, { method: 'PUT', body: data }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),

  listMovements: (productId, { page = 0, size = 20, signal } = {}) =>
    request(`/products/${productId}/movements?page=${page}&size=${size}`, { signal }),
  recordMovement: (productId, data) =>
    request(`/products/${productId}/movements`, { method: 'POST', body: data }),
}
