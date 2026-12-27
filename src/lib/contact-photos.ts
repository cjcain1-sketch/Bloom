import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { createId, isSafePhotoName } from './contacts';

/** True where Bloom can keep contact photos. */
export const photosSupported = true;

const photoFolder = () => new Directory(Paths.document, 'contact-photos');

/** The full address of a saved photo, or undefined if there is none or the name is not one of ours. */
export function photoUri(name: string | undefined): string | undefined {
  if (!isSafePhotoName(name)) return undefined;
  return new File(photoFolder(), name).uri;
}

/**
 * Lets the person choose a picture from their photo library, crops it to a square, and keeps a
 * copy inside Bloom so it still works if the original is deleted. Returns the saved file name,
 * or null if they backed out.
 *
 * The system photo picker is used, so Bloom never asks for access to the whole photo library.
 */
export async function pickContactPhoto(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const folder = photoFolder();
  if (!folder.exists) folder.create({ intermediates: true });

  const name = `${createId()}.jpg`;
  await new File(result.assets[0].uri).copy(new File(folder, name));
  return name;
}

/** Removes a saved photo. Safe to call if it is already gone. */
export function deleteContactPhoto(name: string | undefined) {
  if (!isSafePhotoName(name)) return;
  try {
    const file = new File(photoFolder(), name);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn('Could not delete a contact photo:', error);
  }
}
