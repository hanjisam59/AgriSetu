// Minimal axios-like wrapper using fetch, consistent with AppContext's pattern.
// The full axios library is NOT installed; this stub provides .get() and .post()
// with the same response shape so components can use api.get('/path', { params }).

const API_BASE_URL = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('token') || '';
}

function buildUrl(path, params) {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, v);
      }
    });
  }
  return url.toString();
}

async function request(method, path, { params, data, headers = {} } = {}) {
  const token = getToken();
  const url = buildUrl(path, params);

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const res = await fetch(url, options);
  const responseData = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(responseData.message || `HTTP ${res.status}`);
    err.response = { status: res.status, data: responseData };
    throw err;
  }

  // Return axios-compatible shape: { data: responseData }
  return { data: responseData, status: res.status };
}

const api = {
  get: (path, config = {}) => request('GET', path, config),
  post: (path, data, config = {}) => request('POST', path, { ...config, data }),
  put: (path, data, config = {}) => request('PUT', path, { ...config, data }),
  patch: (path, data, config = {}) => request('PATCH', path, { ...config, data }),
  delete: (path, config = {}) => request('DELETE', path, config),
};

export default api;
