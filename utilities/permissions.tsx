import CustomAlert from "@/components/alert/customAlert";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";
import React, { useCallback, useState } from "react";
import { Linking, Platform } from "react-native";

type UsePermissionsAlertReturn = {
  ensureMediaLibraryAccess: () => Promise<boolean>;
  ensureCameraAccess: () => Promise<boolean>;
  PermissionAlert: JSX.Element | null;
};

export default function usePermissionsAlert(): UsePermissionsAlertReturn {
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const openSettings = useCallback(() => {
    setAlertVisible(false);
    Linking.openSettings();
  }, []);

  const showDeniedAlert = useCallback((message: string) => {
    setAlertMessage(message);
    setAlertVisible(true);
  }, []);

  const ensureMediaLibraryAccess = useCallback(async () => {
    try {
      // On Android 13+ we need READ_MEDIA_IMAGES; on older versions, legacy storage perms
      const requestResult = await MediaLibrary.requestPermissionsAsync(true);
      if (requestResult.status !== "granted") {
        showDeniedAlert(
          Platform.select({
            ios:
              "Please allow Photos access for Stax in Settings to select images.",
            android:
              "Please allow Photos/Media access for Stax in Settings to select images.",
            default: "Permission required to access your photos.",
          }) as string
        );
        return false;
      }
      return true;
    } catch (error) {
      showDeniedAlert("We could not request photo permissions. Open Settings to enable.");
      return false;
    }
  }, [showDeniedAlert]);

  const ensureCameraAccess = useCallback(async () => {
    try {
      const cameraResult = await ImagePicker.requestCameraPermissionsAsync();
      if (cameraResult.status !== "granted") {
        showDeniedAlert(
          Platform.select({
            ios:
              "Please allow Camera access for Stax in Settings to take photos.",
            android:
              "Please allow Camera access for Stax in Settings to take photos.",
            default: "Permission required to use your camera.",
          }) as string
        );
        return false;
      }
      return true;
    } catch (error) {
      showDeniedAlert("We could not request camera permissions. Open Settings to enable.");
      return false;
    }
  }, [showDeniedAlert]);

  const PermissionAlert = alertVisible ? (
    <CustomAlert
      visible={alertVisible}
      icon={"warning"}
      title={"Permission Required"}
      message={alertMessage}
      confirmText={"Open Settings"}
      cancelText={"Not now"}
      onConfirm={openSettings}
      onCancel={() => setAlertVisible(false)}
    />
  ) : null;

  return { ensureMediaLibraryAccess, ensureCameraAccess, PermissionAlert };
}



