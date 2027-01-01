const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// one place for every server call: adds the token and reads errors
export async function api(path, method = 'GET', body) {
  const token = localStorage.getItem('token');
  const res = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error('Cannot reach the server');
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    localStorage.removeItem('token');
    location.reload();
  }
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
