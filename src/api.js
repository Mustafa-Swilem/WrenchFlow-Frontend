// كل الاتصال بالـ API بيعدّي من هنا
const KEY = 'wf_token';
export const getToken = () => localStorage.getItem(KEY);
export const setToken = (t) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY));

const errText = (d) =>
  d?.message || d?.detail || (d?.errors && Object.values(d.errors).flat()[0]) || d?.title;

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const res = await fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && token) { setToken(null); location.href = '/login'; }
  if (res.status === 403) throw new Error('مفيش صلاحية للعملية دي');
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(errText(data) || 'حصل خطأ، حاول تاني');
  return data;
}
