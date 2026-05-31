import { useEffect, useRef, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';
import { createHubConnection } from '../api/signalr.config';
import { trackError } from '../utils/telemetry';

interface UseSignalROptions {
  hubUrl: string;
  enabled?: boolean;
  onReconnecting?: () => void;
  onReconnected?: () => void;
  onClose?: (error?: Error) => void;
}

/**
 * Generic hook for managing SignalR hub connections with automatic lifecycle cleanup.
 * Handles connect/disconnect on mount/unmount and re-creation when enabled changes.
 */
export const useSignalR = ({ hubUrl, enabled = true, onReconnecting, onReconnected, onClose }: UseSignalROptions) => {
  const connectionRef = useRef<signalR.HubConnection | null>(null);
  // Guards invoke/on from creating a new connection during or after teardown.
  const isTearingDownRef = useRef(false);

  const getConnection = useCallback(() => {
    if (!connectionRef.current) {
      connectionRef.current = createHubConnection(hubUrl);
    }
    return connectionRef.current;
  }, [hubUrl]);

  useEffect(() => {
    if (!enabled) return;

    isTearingDownRef.current = false;
    const connection = getConnection();

    if (onReconnecting) {
      connection.onreconnecting(onReconnecting);
    }
    if (onReconnected) {
      connection.onreconnected(onReconnected);
    }
    if (onClose) {
      connection.onclose(onClose);
    }

    if (connection.state === signalR.HubConnectionState.Disconnected) {
      connection.start().catch((err: Error) => {
        if (import.meta.env.DEV) console.error('[SignalR] Connection failed:', err);
        trackError(err, 'SignalR.connect');
        onClose?.(err);
      });
    }

    return () => {
      isTearingDownRef.current = true;
      if (connection.state !== signalR.HubConnectionState.Disconnected) {
        connection.stop();
      }
      connectionRef.current = null;
    };
  }, [enabled, getConnection, onReconnecting, onReconnected, onClose]);

  const invoke = useCallback(async <T = void>(method: string, ...args: unknown[]): Promise<T> => {
    if (isTearingDownRef.current) {
      throw new Error('SignalR connection is closing');
    }
    const connection = getConnection();
    if (connection.state !== signalR.HubConnectionState.Connected) {
      throw new Error('SignalR not connected');
    }
    return connection.invoke<T>(method, ...args);
  }, [getConnection]);

  const on = useCallback((event: string, callback: (...args: unknown[]) => void) => {
    if (isTearingDownRef.current) {
      return () => {};
    }
    const connection = getConnection();
    connection.on(event, callback);
    return () => connection.off(event, callback);
  }, [getConnection]);

  return { invoke, on, connection: connectionRef };
};
