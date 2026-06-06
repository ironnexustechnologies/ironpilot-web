import { isNativePlatform } from "./utils";

/**
 * Native plugin wrappers. Each helper falls back to a web API when not running
 * in Capacitor, so the same code works in `npm run dev` and in the APK.
 */

export async function pickFile(accept = ".txt,.csv,.log"): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.style.display = "none";
    input.onchange = () => {
      const file = input.files?.[0] || null;
      document.body.removeChild(input);
      resolve(file);
    };
    input.oncancel = () => {
      document.body.removeChild(input);
      resolve(null);
    };
    document.body.appendChild(input);
    input.click();
  });
}

export async function takePhoto(): Promise<File | null> {
  if (isNativePlatform()) {
    try {
      const { Camera, CameraResultType, CameraSource } = await import(
        "@capacitor/camera"
      );
      const photo = await Camera.getPhoto({
        quality: 85,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Prompt,
      });

      if (!photo.webPath) return null;
      const response = await fetch(photo.webPath);
      const blob = await response.blob();
      return new File([blob], `photo-${Date.now()}.${photo.format}`, {
        type: blob.type,
      });
    } catch (err) {
      console.error("[takePhoto]", err);
      return null;
    }
  }

  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.style.display = "none";
    input.onchange = () => {
      const file = input.files?.[0] || null;
      document.body.removeChild(input);
      resolve(file);
    };
    input.oncancel = () => {
      document.body.removeChild(input);
      resolve(null);
    };
    document.body.appendChild(input);
    input.click();
  });
}

export async function shareContent(opts: {
  title?: string;
  text?: string;
  url?: string;
  files?: File[];
}): Promise<boolean> {
  if (isNativePlatform()) {
    try {
      const { Share } = await import("@capacitor/share");
      await Share.share({
        title: opts.title,
        text: opts.text,
        url: opts.url,
        dialogTitle: opts.title,
      });
      return true;
    } catch (err) {
      console.error("[shareContent]", err);
      return false;
    }
  }

  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await navigator.share({
        title: opts.title,
        text: opts.text,
        url: opts.url,
        files: opts.files,
      });
      return true;
    } catch {
      return false;
    }
  }

  if (opts.url && typeof navigator !== "undefined") {
    const nav = navigator as Navigator;
    if (nav.clipboard) {
      try {
        await nav.clipboard.writeText(opts.url);
        return true;
      } catch {
        return false;
      }
    }
  }

  return false;
}

export async function getCurrentLocation(): Promise<{
  lat: number;
  lng: number;
} | null> {
  if (isNativePlatform()) {
    try {
      const { Geolocation } = await import("@capacitor/geolocation");
      const perm = await Geolocation.requestPermissions();
      if (perm.location === "denied") return null;
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
      });
      return { lat: pos.coords.latitude, lng: pos.coords.longitude };
    } catch (err) {
      console.error("[getCurrentLocation native]", err);
      return null;
    }
  }

  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
    );
  });
}

export const storage = {
  async get(key: string): Promise<string | null> {
    if (isNativePlatform()) {
      try {
        const { Preferences } = await import("@capacitor/preferences");
        const { value } = await Preferences.get({ key });
        return value;
      } catch {
        return null;
      }
    }
    return localStorage.getItem(key);
  },
  async set(key: string, value: string): Promise<void> {
    if (isNativePlatform()) {
      try {
        const { Preferences } = await import("@capacitor/preferences");
        await Preferences.set({ key, value });
        return;
      } catch {
        return;
      }
    }
    localStorage.setItem(key, value);
  },
  async remove(key: string): Promise<void> {
    if (isNativePlatform()) {
      try {
        const { Preferences } = await import("@capacitor/preferences");
        await Preferences.remove({ key });
        return;
      } catch {
        return;
      }
    }
    localStorage.removeItem(key);
  },
};
