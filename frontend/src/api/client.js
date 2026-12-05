export async function apiRequest(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const fetchHeaders = { ...headers };
  let fetchBody = body;

  if (body !== undefined && typeof body === 'object' && !(body instanceof FormData)) {
    fetchHeaders['Content-Type'] = fetchHeaders['Content-Type'] || 'application/json';
    fetchBody = JSON.stringify(body);
  }

  const res = await fetch(path, {
    credentials: 'include',
    headers: fetchHeaders,
    body: fetchBody,
    ...rest,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
};

export default api;
