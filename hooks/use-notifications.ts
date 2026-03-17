import { useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import { useAuth } from "./use-auth";

/**
 * Hook para gerenciar notificações push
 */
export function useNotifications() {
  const { user } = useAuth();
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);

  useEffect(() => {
    // Configurar handler de notificações recebidas
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      console.log("Notification received:", response);
      setNotification(response.notification);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    // Registrar para notificações push
    registerForPushNotificationsAsync().then((token) => {
      if (token) {
        setPushToken(token);
        // TODO: Enviar token para o servidor
      }
    });
  }, []);

  return {
    pushToken,
    notification,
  };
}

/**
 * Registrar para notificações push
 */
async function registerForPushNotificationsAsync(): Promise<string | null> {
  try {
    // Solicitar permissão
    const { status } = await Notifications.requestPermissionsAsync();

    if (status !== "granted") {
      console.log("Notification permissions not granted");
      return null;
    }

    // Obter token
    const token = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PROJECT_ID,
    });

    console.log("Push token:", token.data);
    return token.data;
  } catch (error) {
    console.error("Error registering for push notifications:", error);
    return null;
  }
}

/**
 * Enviar notificação local (para testes)
 */
export async function sendLocalNotification(
  title: string,
  body: string,
  data?: Record<string, string>
) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: data || {},
    },
    trigger: null,
  });
}
