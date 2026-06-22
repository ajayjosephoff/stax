import { supabase } from "@/configs/supabase";
import { registerForPushNotificationsAsync } from "@/utilities/registerForPushNotificationsAsync";

export async function setupPushNotifications(userId: string) {
  try {
    const expoToken = await registerForPushNotificationsAsync();

    // Save token to Supabase
    const { error } = await supabase
      .from("user_push_tokens")
      .upsert({
        user_id: userId,
        expo_push_token: expoToken,
        updated_at: new Date().toISOString(),
      });

    if (error) throw error;

    console.log("✅ Push token saved successfully:", expoToken);
  } catch (error) {
    console.error("❌ Failed to set up push notifications:", error);
  }
}
