const ENV_API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const LOCAL_SPRING_FALLBACK = "http://127.0.0.1:8080";

async function postJsonWithFallback(path, payload) {
  const urls = ENV_API_BASE
    ? [`${ENV_API_BASE}${path}`]
    : [path, `${LOCAL_SPRING_FALLBACK}${path}`];

  let lastError;
  for (let i = 0; i < urls.length; i += 1) {
    const url = urls[i];
    const hasFallback = i + 1 < urls.length;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      window.clearTimeout(timeoutId);

      const rawText = await response.text();
      let parsedBody = null;
      if (rawText) {
        try {
          parsedBody = JSON.parse(rawText);
        } catch {
          parsedBody = null;
        }
      }

      if (parsedBody === null) {
        if (hasFallback) {
          continue;
        }
        throw new Error(
          `Backend API returned non-JSON response (HTTP ${response.status}). Make sure Spring Boot is running on port 8080.`
        );
      }

      if (!response.ok) {
        const messages = Object.values(parsedBody).flat();
        const message = messages.find((value) => typeof value === "string");
        throw new Error(message || parsedBody.error || `Server error (HTTP ${response.status}).`);
      }

      return parsedBody;
    } catch (error) {
      window.clearTimeout(timeoutId);
      const isAbort = error instanceof DOMException && error.name === "AbortError";
      const normalizedError = isAbort
        ? new Error("Request timed out waiting for the Spring Boot backend on port 8080.")
        : error instanceof TypeError || (error instanceof Error && /failed to fetch|networkerror/i.test(error.message))
          ? new Error("Cannot reach the Spring Boot backend on http://127.0.0.1:8080. Please ensure it is running.")
          : error;
      lastError = normalizedError;
      if (!hasFallback) {
        throw normalizedError;
      }
    }
  }

  throw lastError || new Error("Unable to reach the Spring Boot backend on port 8080.");
}

export async function submitQuote(payload) {
  return postJsonWithFallback("/api/quotes/", payload);
}

export async function fetchMyArtworks() {
  const response = await fetch(`${ENV_API_BASE}/api/my-artworks/`);
  if (!response.ok) {
    throw new Error("Unable to fetch saved artworks.");
  }
  return response.json();
}

export async function saveMyArtwork(payload) {
  return postJsonWithFallback("/api/my-artworks/", payload);
}

export async function deleteMyArtwork(id) {
  const response = await fetch(`${ENV_API_BASE}/api/my-artworks/${encodeURIComponent(id)}/`, {
    method: "DELETE"
  });
  if (!response.ok && response.status !== 404) {
    throw new Error("Unable to remove artwork.");
  }
}
