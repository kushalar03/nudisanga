import {
  cacheDirectory,
  deleteAsync,
  readDirectoryAsync,
} from "expo-file-system/legacy";
import { Platform } from "react-native";

const prefix = "nudisanga-rehearsal-";
const cacheFolder = cacheDirectory
  ? cacheDirectory + (Platform.OS === "android" ? "Audio/" : "ExpoAudio/")
  : null;

let sequence = 0;

export function newRehearsalRecording(extension: string) {
  const name = `${prefix}${Date.now()}-${sequence++}`;
  return { name, uri: cacheFolder ? cacheFolder + name + extension : null };
}

export async function deleteRehearsalRecording(uri: string | null) {
  if (!uri) return;
  try {
    await deleteAsync(uri, { idempotent: true });
  } catch {
    // Locked cache files can be retried on the next launch.
  }
}

export async function clearOldRehearsalRecordings() {
  if (Platform.OS === "web" || !cacheFolder) return;
  try {
    const files = await readDirectoryAsync(cacheFolder);
    await Promise.all(
      files
        .filter((name) =>
          /^(nudisanga-rehearsal-\d+-\d+|recording-[\da-f-]{36})\.m4a$/i.test(
            name,
          ),
        )
        .map((name) => deleteRehearsalRecording(cacheFolder + name)),
    );
  } catch {
    // The cache directory does not exist until the first recording.
  }
}
