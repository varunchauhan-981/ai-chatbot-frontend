const API_URL =
  import.meta.env.VITE_API_URL || "https://ai-chatbot-backend-uteq.onrender.com";

export function getToken() {
  return localStorage.getItem("token");
}

export function setAuthSession(token, user) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function updateStoredUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export const authAPI = {
  signup: (payload) =>
    request("/api/auth/signup", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    request("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/api/auth/me"),
  updateProfile: (payload) =>
    request("/api/auth/profile", { method: "PATCH", body: JSON.stringify(payload) }),
  changePassword: (payload) =>
    request("/api/auth/password", { method: "PATCH", body: JSON.stringify(payload) })
};

export const chatAPI = {
  getBots: () => request("/api/chat/bots"),
  createConversation: (payload) =>
    request("/api/chat/conversations", { method: "POST", body: JSON.stringify(payload) }),
  getConversations: (botId = "") =>
    request(`/api/chat/conversations${botId ? `?botId=${encodeURIComponent(botId)}` : ""}`),
  togglePin: (conversationId) =>
    request(`/api/chat/conversations/${conversationId}/pin`, { method: "PATCH" }),
  deleteConversation: (conversationId) =>
    request(`/api/chat/conversations/${conversationId}`, { method: "DELETE" }),
  getMessages: (conversationId) =>
    request(`/api/chat/conversations/${conversationId}/messages`),
  streamMessage: async (conversationId, prompt, { onToken, onDone, onError }) => {
    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/api/chat/conversations/${conversationId}/stream`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ prompt })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to start stream");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const eventBlock of events) {
          const lines = eventBlock.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const jsonStr = line.slice(6).trim();
              if (!jsonStr) continue;
              const payload = JSON.parse(jsonStr);
              if (payload.token && onToken) onToken(payload.token);
              if (payload.done && onDone) onDone(payload);
              if (payload.error && onError) onError(new Error(payload.error));
            }
          }
        }
      }
    } catch (err) {
      if (onError) onError(err);
    }
  }
};