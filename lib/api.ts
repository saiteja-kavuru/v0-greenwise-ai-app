function normalizeApiUrl(value: string) {
  const trimmed = value.trim().replace(/\/$/, "")
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

const API_URL = normalizeApiUrl(
  process.env.NEXT_PUBLIC_BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "eco-track-ai.onrender.com",
)

if (!process.env.NEXT_PUBLIC_BACKEND_URL && !process.env.NEXT_PUBLIC_API_URL) {
  console.warn("[v0] No public backend URL is configured; using the EcoTrack production API")
}

export function apiUrl(path: string) {
  if (!API_URL) return path
  return `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`
}

async function getApiError(response: Response, fallback: string) {
  const contentType = response.headers.get("content-type") ?? ""
  const body = await response.text()

  if (contentType.includes("application/json")) {
    try {
      const payload = JSON.parse(body) as { detail?: string; message?: string; error?: string }
      return payload.detail ?? payload.message ?? payload.error ?? fallback
    } catch {
      return fallback
    }
  }

  return body.trim().startsWith("<") ? fallback : body.trim() || fallback
}

function getStoredAuthToken() {
  if (typeof window === "undefined") return null

  const rawToken =
    window.localStorage.getItem("auth_token") ||
    window.sessionStorage.getItem("auth_token") ||
    window.sessionStorage.getItem("eco_track_access_token")

  const token = rawToken?.trim().replace(/^Bearer\s+/i, "")
  if (token && !window.localStorage.getItem("auth_token")) {
    window.localStorage.setItem("auth_token", token)
  }
  return token || null
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredAuthToken()
  const isPublicAuthRoute = path === "/api/auth/register"
  if (!token && !isPublicAuthRoute) {
    throw new Error("Login required. Please sign in before continuing.")
  }

  const headers = new Headers(options.headers)
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json")
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`)
  }

  const response = await fetch(apiUrl(path), {
    ...options,
    headers,
  })

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("auth_token")
      }
      throw new Error("Login required. Please sign in again.")
    }
    throw new Error(await getApiError(response, `Request failed with status ${response.status}`))
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export async function login(email: string, password: string) {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("auth_token")
  }

  // FastAPI's OAuth2PasswordRequestForm reads the credential from `username`.
  // Send the email as username while retaining email for backends that accept it.
  const body = new URLSearchParams({ username: email, email, password })
  const response = await fetch(apiUrl("/api/auth/token"), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })

  if (!response.ok) {
    throw new Error(await getApiError(response, `Login failed with status ${response.status}`))
  }

  const data = (await response.json()) as { access_token?: string; token?: string }
  const token = (data.access_token ?? data.token)?.trim().replace(/^Bearer\s+/i, "")
  if (!token) throw new Error("The backend did not return an access token")
  window.localStorage.setItem("auth_token", token)
  window.sessionStorage.setItem("auth_token", token)
  return data
}

export async function register(input: { email: string; username: string; full_name: string; password: string }) {
  return apiFetch("/api/auth/register", { method: "POST", body: JSON.stringify(input) })
}

export function logout() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("auth_token")
    window.location.assign("/login")
  }
}

export async function getDashboard() {
  const payload = await apiFetch<{
    user?: { name?: string; full_name?: string | null; username?: string; email: string; points?: number }
    stats?: {
      carbonSaved?: number
      carbon_saved?: number
      itemsClassified?: number
      items_classified?: number
      weeklyGoal?: number
      weekly_goal?: number
      weeklyProgress?: number
      weekly_progress?: number
      level?: string
      streak?: number
      streak_days?: number
      total_points?: number
    }
    recentActivity?: Array<{ activity: string; time: string; points: number }>
    recent_activities?: Array<{
      description: string
      activity_type: string
      points_earned: number
      timestamp?: string
    }>
  }>("/api/user/dashboard")

  const user = payload.user ?? { email: "", username: "" }
  const stats = payload.stats ?? {}
  const activities = payload.recent_activities ?? []

  return {
    user: {
      name: user.full_name?.trim() || user.name?.trim() || user.username?.trim() || user.email,
      email: user.email,
      points: stats.total_points ?? user.points ?? 0,
      level: stats.level ?? "Eco Beginner",
      streak: stats.streak_days ?? stats.streak ?? 0,
    },
    stats: {
      carbonSaved: stats.carbon_saved ?? stats.carbonSaved ?? 0,
      itemsClassified: stats.items_classified ?? stats.itemsClassified ?? 0,
      weeklyGoal: stats.weekly_goal ?? stats.weeklyGoal ?? 100,
      weeklyProgress: stats.weekly_progress ?? stats.weeklyProgress ?? 0,
    },
    recentActivity:
      payload.recentActivity ??
      activities.map((activity) => ({
        activity: activity.description || activity.activity_type,
        time: activity.timestamp ? new Date(activity.timestamp).toLocaleDateString() : "Recently",
        points: activity.points_earned,
      })),
  }
}

export async function getTracking() {
  const [history, monthly, transportation, energy, foodWaste, goals, insights] = await Promise.all([
    apiFetch<unknown>("/api/tracking/history"),
    apiFetch<unknown>("/api/carbon/monthly"),
    apiFetch<unknown>("/api/carbon/transportation"),
    apiFetch<unknown>("/api/carbon/energy"),
    apiFetch<unknown>("/api/carbon/food-waste"),
    apiFetch<unknown>("/api/user/goals"),
    apiFetch<unknown>("/api/user/insights"),
  ])

  const readNumber = (value: unknown, keys: string[]) => {
    if (typeof value === "number") return value
    if (!value || typeof value !== "object") return 0
    const record = value as Record<string, unknown>
    for (const key of keys) if (typeof record[key] === "number") return record[key] as number
    return 0
  }
  const historyItems = Array.isArray(history)
    ? history
    : ((history as Record<string, unknown>)?.activities ?? (history as Record<string, unknown>)?.items ?? [])

  return {
    carbonData: {
      totalFootprint: readNumber(monthly, ["total", "total_carbon", "carbon_kg", "value"]),
      monthlyGoal: readNumber(goals, ["target_carbon_kg", "monthly_goal", "target"]) || 0,
      weeklyFootprint: readNumber(monthly, ["weekly", "weekly_carbon"]),
      categories: {
        transportation: readNumber(transportation, ["carbon", "carbon_kg", "total", "value"]),
        energy: readNumber(energy, ["carbon", "carbon_kg", "total", "value"]),
        food: readNumber(foodWaste, ["food", "food_carbon", "carbon_food"]),
        waste: readNumber(foodWaste, ["waste", "waste_carbon", "carbon_waste"]),
      },
    },
    activities: (Array.isArray(historyItems) ? historyItems : []).map((item, index) => {
      const row = (item ?? {}) as Record<string, unknown>
      return {
        id: String(row.id ?? row._id ?? index),
        type: String(row.activity_type ?? row.type ?? "general"),
        activity: String(row.description ?? row.activity ?? row.sub_type ?? "Activity"),
        impact: Number(row.carbon_impact ?? row.impact ?? row.carbon_saved ?? 0),
        date: String(row.timestamp ?? row.date ?? ""),
        points: Number(row.points_earned ?? row.points ?? 0),
      }
    }),
    goals,
    insights,
  }
}

export async function logTrackingActivity(input: Record<string, unknown>) {
  return apiFetch("/api/tracking/log", { method: "POST", body: JSON.stringify(input) })
}

export async function createGoal(input: { goal_type: "weekly" | "monthly"; target_carbon_kg: number; deadline?: string }) {
  return apiFetch("/api/user/goals", { method: "POST", body: JSON.stringify(input) })
}

export async function chatWithEcoAssistant(message: string) {
  const data = await apiFetch<{ response?: string; message?: string; answer?: string }>("/api/chat", {
    method: "POST",
    body: JSON.stringify({ message }),
  })
  const response = data.response ?? data.message ?? data.answer
  if (!response) throw new Error("The AI service returned an empty response")
  return response
}

export async function classifyWaste(image: File) {
  const formData = new FormData()
  formData.append("file", image)
  return apiFetch<{
    category: string
    confidence: number
    disposal: string
    tips: string[]
    environmental_impact: string
    points_earned: number
  }>("/api/classify", { method: "POST", body: formData })
}
