/**
 * Convert local file URI to Base64 (modern, no deprecated methods)
 */
export const uriToBase64 = async (uri: string): Promise<string> => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Failed to convert image to Base64:', error);
    throw error;
  }
};

/**
 * Convert multiple URIs to Base64
 */
export const urisToBase64 = async (uris: string[]): Promise<string[]> => {
  return Promise.all(uris.map(uri => uriToBase64(uri)));
};
