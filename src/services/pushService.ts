export interface PushPayload {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export class PushService {
  public static async sendPush(payload: PushPayload): Promise<{ success: boolean; messageId: string }> {
    // Simulazione di invio Push (Web Push / FCM)
    return {
      success: true,
      messageId: `push_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    };
  }
}
