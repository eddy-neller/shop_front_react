// Dimensions d'une image choisie par l'utilisateur, ou `null` si le
// navigateur ne sait pas la décoder.
export const readImageSize = async (
  file: Blob
): Promise<{ width: number; height: number } | null> => {
  try {
    const bitmap = await createImageBitmap(file);
    const size = { width: bitmap.width, height: bitmap.height };
    bitmap.close();

    return size;
  } catch {
    return null;
  }
};
