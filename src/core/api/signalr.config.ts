import * as signalR from '@microsoft/signalr';
import { API_CONFIG } from '../../config/api.config';
import { tokenStore } from '../auth/token.store';

/**
 * Build a SignalR hub connection with JWT and auto-reconnect.
 * The access token is read from the in-memory store so it is never exposed
 * via localStorage (XSS mitigation).
 */
export const createHubConnection = (hubPath: string): signalR.HubConnection => {
  const hubUrl = hubPath.startsWith('http') ? hubPath : `${API_CONFIG.BASE_URL}${hubPath}`;

  const connection = new signalR.HubConnectionBuilder()
    .withUrl(hubUrl, {
      accessTokenFactory: () => tokenStore.getAccessToken() ?? '',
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
