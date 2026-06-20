export function useApi() {
  const config = useRuntimeConfig();
  const baseURL = config.public.apiBase;

  async function get<T>(url: string, params?: Record<string, any>): Promise<T> {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    const res = await fetch(`${baseURL}${url}${query}`);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  }

  async function post<T>(url: string, body: any): Promise<T> {
    const res = await fetch(`${baseURL}${url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  }

  async function put<T>(url: string, body: any): Promise<T> {
    const res = await fetch(`${baseURL}${url}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    return res.json();
  }

  async function del(url: string): Promise<void> {
    const res = await fetch(`${baseURL}${url}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(`API error: ${res.status}`);
  }

  return { get, post, put, del };
}
