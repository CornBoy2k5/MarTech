const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
let authToken = localStorage.getItem("access_token") || "";
let refreshInFlight = null;

export function setAuthToken(token) {
  authToken = token || "";
  if (token) {
    localStorage.setItem("access_token", token);
  } else {
    localStorage.removeItem("access_token");
  }
}

export function getAuthToken() {
  return authToken;
}

async function rawRequest(path, options = {}) {
  return fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(options.headers || {}),
    },
    credentials: "include",
    ...options,
  });
}

async function refreshAccessToken() {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || data.success === false) {
          throw new Error(data.message || "Session expired");
        }
        setAuthToken(data.data.accessToken || data.data.token);
        return data;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }

  return refreshInFlight;
}

async function request(path, options = {}, shouldRetry = true) {
  const response = await rawRequest(path, options);

  if (response.status === 401 && shouldRetry && path !== "/auth/refresh" && path !== "/auth/login") {
    try {
      await refreshAccessToken();
      return request(path, options, false);
    } catch (_) {
      setAuthToken("");
      throw new Error("Session expired. Please login again.");
    }
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json() : { message: "Request failed" };

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

export async function register(payload) {
  const result = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return result.data;
}

export async function login(payload) {
  const result = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return result.data;
}

export async function me() {
  const result = await request("/auth/me");
  return result.data;
}

export async function logout() {
  await request("/auth/logout", { method: "POST" });
  setAuthToken("");
}

export async function getUsers(role) {
  const query = role ? `?role=${encodeURIComponent(role)}` : "";
  const result = await request(`/users${query}`);
  return result.data;
}

export async function getCampaigns(filters = {}) {
  const params = new URLSearchParams();
  if (filters.brandId) params.set("brandId", filters.brandId);
  if (filters.status) params.set("status", filters.status);

  const query = params.toString() ? `?${params.toString()}` : "";
  const result = await request(`/campaigns${query}`);
  return result.data;
}

export async function createCampaign(payload) {
  const result = await request("/campaigns", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return result.data;
}

export async function updateCampaignStatus(campaignId, payload) {
  const result = await request(`/campaigns/${campaignId}/status`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return result.data;
}

export async function getCampaignProgress(campaignId) {
  const result = await request(`/campaigns/${campaignId}/progress`);
  return result.data;
}

export async function upsertCreatorProgress(campaignId, creatorId, payload) {
  const result = await request(`/campaigns/${campaignId}/creators/${creatorId}/progress`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return result.data;
}

export async function getCampaignMessages(campaignId, limit = 50) {
  const result = await request(`/messages/campaign/${campaignId}?limit=${limit}`);
  return result.data;
}

export async function sendMessage(payload) {
  const result = await request("/messages", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return result.data;
}

export async function getNotifications(userId) {
  const result = await request(`/notifications/users/${userId}`);
  return result.data;
}

export async function markNotificationAsRead(notificationId) {
  const result = await request(`/notifications/${notificationId}/read`, {
    method: "PATCH",
  });
  return result.data;
}
