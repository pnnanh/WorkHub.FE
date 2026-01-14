import * as signalR from '@microsoft/signalr';
import { API_CONFIG } from '../../config/api.config';
import { APP_CONFIG } from '../../config/app.config';
import { storage } from '../utils/storage.utils';

/**
 * Build a SignalR hub connection with JWT and auto-reconnect
 */
export const createHubConnection = (hubPath: string): signalR.HubConnection => {
  const hubUrl = hubPath.startsWith('http') ? hubPath : `${API_CONFIG.BASE_URL}${hubPath}`;

  const connection = new signalR.HubConnectionBuilder()
    .withUrl(hubUrl, {
      accessTokenFactory: () => storage.local.get<string>(APP_CONFIG.TOKEN_STORAGE_KEY) || '',
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();

  return connection;
};

export const HubPaths = {
  chat: API_CONFIG.CHAT_HUB_URL,
  notifications: API_CONFIG.NOTIFICATION_HUB_URL,
};
