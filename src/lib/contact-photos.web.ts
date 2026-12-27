/** The web preview does not keep contact photos; the phone app does. */
export const photosSupported = false;

export function photoUri(_name: string | undefined): string | undefined {
  return undefined;
}

export async function pickContactPhoto(): Promise<string | null> {
  return null;
}

export function deleteContactPhoto(_name: string | undefined) {}
