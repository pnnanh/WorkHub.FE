/**
 * Lightweight telemetry utility
 * Uses optional VITE_TELEMETRY_URL if provided
 */

type TelemetryPayload = {
  type: 'error' | 'metric';
  name: string;
  message?: string;
  stack?: string;
  value?: number;
  rating?: string;
  timestamp: number;
  url?: string;
};

const getEndpoint = () => import.meta.env.VITE_TELEMETRY_URL as string | undefined;

const sendTelemetry = (payload: TelemetryPayload) => {
  const endpoint = getEndpoint();
  if (!endpoint || typeof window === 'undefined') {
    return;
  }

  const body = JSON.stringify(payload);

  if (navigator.sendBeacon) {
    navigator.sendBeacon(endpoint, body);
    return;
  }

  fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {
    // Swallow telemetry errors
  });
};

export const trackError = (error: unknown, context?: string) => {
  const payload: TelemetryPayload = {
    type: 'error',
    name: context || 'unknown',
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    timestamp: Date.now(),
    url: typeof window !== 'undefined' ? window.location.href : undefined,
  };
  sendTelemetry(payload);
};

export const trackMetric = (name: string, value: number, rating: string) => {
  const payload: TelemetryPayload = {
    type: 'metric',
    name,
    value,
    rating,
    timestamp: Date.now(),
    url: typeof window !== 'undefined' ? window.location.href : undefined,
  };
  sendTelemetry(payload);
};

export default {
  trackError,
  trackMetric,
};
