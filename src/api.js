const API_BASE = "/api/v1";

export async function api(path, options = {}) {
  const hasBody = options.body !== undefined;

  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method || (hasBody ? "POST" : "GET"),
      headers: {
        ...(hasBody && { "Content-Type": "application/json" }),
        ...options.headers,
      },
      body: hasBody ? JSON.stringify(options.body) : undefined,
      credentials: "same-origin",
    });
  } catch {
    throw new Error(
      "Cannot connect to the backend. Check whether the backend is running.",
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(
      data?.error ||
        data?.message ||
        `Request failed with status ${response.status}`,
    );

    error.status = response.status;
    error.data = data;

    throw error;
  }

  if (!data) {
    throw new Error("Invalid server response. Check the backend API.");
  }

  return data;
}
