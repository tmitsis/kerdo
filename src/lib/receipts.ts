import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

/** Opens the camera. Returns the photo, null if you cancel, or 'denied' if there's no permission. */
export async function takePhoto(): Promise<string | null | 'denied'> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return 'denied';
  const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.6 });
  return res.canceled ? null : res.assets[0].uri;
}

/** Picks a photo from the gallery. */
export async function pickPhoto(): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
  return res.canceled ? null : res.assets[0].uri;
}

/** The camera keeps photos in a temporary folder that the phone may empty.
 *  So we copy the photo into the app's own folder. */
export async function keepPhoto(tempUri: string): Promise<string> {
  const dir = new Directory(Paths.document, 'receipts');
  if (!dir.exists) dir.create({ intermediates: true });
  const dest = new File(dir, `${Date.now()}.jpg`);
  await new File(tempUri).copy(dest);
  return dest.uri;
}