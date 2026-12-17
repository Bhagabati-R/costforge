// API client for backend communication

const API_BASE = import.meta.env.VITE_API_URL || '';

export async function api<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    return await res.json();
  } catch (error) {
    return { success: false, error: 'Network error' };
  }
}

export const workloadApi = {
  calculate: (workloads: any[]) =>
    api('/workloads/calculate', { method: 'POST', body: JSON.stringify({ workloads }) }),
};

export const reportApi = {
  get: (id: string) => api(`/reports/${id}`),
  create: (data: any) => api('/reports', { method: 'POST', body: JSON.stringify(data) }),
};

export const leadApi = {
  create: (lead: { email: string; companyName?: string; role?: string }) =>
    api('/leads', { method: 'POST', body: JSON.stringify(lead) }),
};

export const extractApi = {
  extract: (text: string) =>
    api('/extract', { method: 'POST', body: JSON.stringify({ text }) }),
};
