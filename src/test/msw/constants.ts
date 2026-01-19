const DEFAULT_API_BASE_URL = 'http://localhost:5188';

const sanitizedBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL).replace(/\/$/, '');

export const API_BASE_URL = sanitizedBaseUrl;
export const API_PREFIX = `${sanitizedBaseUrl}/api/v1`;

export function getPaginationParams(url: URL) {
  const page = parseInt(url.searchParams.get('pageNumber') ?? url.searchParams.get('page') ?? '1', 10);
  const pageSize = parseInt(url.searchParams.get('pageSize') ?? '10', 10);

  return {
    page: Number.isNaN(page) ? 1 : Math.max(page, 1),
    pageSize: Number.isNaN(pageSize) ? 10 : Math.max(pageSize, 1),
  } as const;
}
