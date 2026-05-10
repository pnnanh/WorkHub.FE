import { HubConnection } from '@microsoft/signalr';
import { createHubConnection } from '@/core/api/signalr.config';
import { HubPaths } from '@/config/api.config';
import type { Notification } from '../types/notification.types';

export interface NotificationHubCallbacks {
  onReceiveNotification?: (notification: Notification) => void;
  onNotificationRead?: (notificationId: string) => void;
  onNotificationsCleared?: () => void;
}

class NotificationHub {
  private connection: HubConnection | null = null;
  private callbacks: NotificationHubCallbacks = {};

  async start(): Promise<void> {
    if (this.connection) {
      return;
    }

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

    await this.connection.start();
  }

  async stop(): Promise<void> {
    if (this.connection) {
      await this.connection.stop();
      this.connection = null;
    }
  }

  setCallbacks(callbacks: NotificationHubCallbacks): void {
    this.callbacks = callbacks;
  }
}

// Export singleton instance
export const notificationHub = new NotificationHub();
