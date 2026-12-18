export type ServiceHealth = {
  status: 'UP';
  service: string;
  version: string;
  timestamp: string;
};

const businessBase = import.meta.env.VITE_BUSINESS_API_BASE ?? '/api';
const aiBase = import.meta.env.VITE_AI_API_BASE ?? '/ai-api';

async function fetchJson<T>(input: RequestInfo | URL): Promise<T> {
  const response = await fetch(input, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return (await response.json()) as T;
}

export const businessHealthUrl = `${businessBase}/v1/health`;
export const aiHealthUrl = `${aiBase}/api/v1/health`;

export const fetchBusinessHealth = () => fetchJson<ServiceHealth>(businessHealthUrl);
export const fetchAiHealth = () => fetchJson<ServiceHealth>(aiHealthUrl);
