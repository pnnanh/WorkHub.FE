import { HubConnection } from '@microsoft/signalr';
import * as signalR from '@microsoft/signalr';
import { createHubConnection } from '@/core/api/signalr.config';
import { HubPaths } from '@/config/api.config';
import type { Notification } from '../types/notification.types';

export interface NotificationHubCallbacks {
  onReceiveNotification?: (notification: Notification) => void;
  onNotificationRead?: (notificationId: string) => void;
  onNotificationsCleared?: () => void;
  onDisconnected?: (error?: Error) => void;
}

class NotificationHub {
  private connection: HubConnection | null = null;
  private callbacks: NotificationHubCallbacks = {};
  private currentUserId: string | null = null;

  async start(userId: string): Promise<void> {
    this.currentUserId = userId;

    if (this.connection && this.connection.state !== signalR.HubConnectionState.Disconnected) {
      return;
    }

    if (!this.connection) {
      this.connection = createHubConnection(HubPaths.NOTIFICATIONS);

      // Register event handlers
      const handleNotificationReceived = (notification: Notification) => {
        this.callbacks.onReceiveNotification?.(notification);
      };

      this.connection.on('NotificationReceived', handleNotificationReceived);
      this.connection.on('ReceiveNotification', handleNotificationReceived);

      this.connection.on('NotificationRead', (notificationId: string) => {
        this.callbacks.onNotificationRead?.(notificationId);
      });

      this.connection.on('NotificationsCleared', () => {
        this.callbacks.onNotificationsCleared?.();
      });

      // Re-join user group after automatic reconnect
      this.connection.onreconnected(async () => {
        if (this.currentUserId) {
          try {
            await this.connection!.invoke('JoinUserGroup', this.currentUserId);
          } catch {
            // Re-join failed silently — will retry on next reconnect
          }
        }
      });

      // Expose permanent disconnection state to UI
      this.connection.onclose((error) => {
        this.callbacks.onDisconnected?.(error ?? undefined);
      });
    }

    await this.connection.start();

    // Join the user-specific group so the BE can target this connection
    try {
      await this.connection.invoke('JoinUserGroup', userId);
    } catch {
      // JoinUserGroup failed silently
    }
  }

  async stop(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
      this.currentUserId = null;
    }
  }

  setCallbacks(callbacks: NotificationHubCallbacks): void {
    this.callbacks = callbacks;
  }
}

// Export singleton instance
export const notificationHub = new NotificationHub();
