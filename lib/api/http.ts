const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"

export class ApiError extends Error {
  status: number
  details: unknown

  constructor(message: string, status: number, details: unknown) {
    super(message)
    this.status = status
    this.details = details
    this.name = "ApiError"
  }
}

export interface ApiRequestOptions extends RequestInit {
  json?: Record<string, unknown> | Array<unknown>
}

export async function apiFetch<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const url = path.startsWith("http") ? path : `${API_BASE.replace(/\/$/, "")}/${path.replace(/^\//, "")}`
  const { json, headers, ...rest } = options

  const finalHeaders = new Headers(headers)
  let body = rest.body ?? null

  if (json !== undefined) {
    finalHeaders.set("Content-Type", "application/json")
    body = JSON.stringify(json)
  }

  const response = await fetch(url, {
    ...rest,
    headers: finalHeaders,
    body,
  })

  const contentType = response.headers.get("Content-Type") || ""
  const isJson = contentType.includes("application/json")
  const payload = isJson ? await response.json().catch(() => null) : await response.text()

  if (!response.ok) {
    throw new ApiError(`Request failed with status ${response.status}`, response.status, payload)
  }

  return payload as T
}
