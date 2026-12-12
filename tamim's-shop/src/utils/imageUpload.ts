export interface ProcessImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  preserveTransparency?: boolean;
}

/**
 * Reads an image File selected by the user, resizes it cleanly on an HTML5 canvas
 * so it stays fast and lightweight for Firebase Realtime Database & localStorage,
 * and returns a base64 Data URL.
 */
export function processImageFile(
  file: File,
  options: ProcessImageOptions = {}
): Promise<string> {
  const {
    maxWidth = 1280,
    maxHeight = 960,
    quality = 0.86,
    preserveTransparency = false,
  } = options;

  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP, or SVG).'));
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      reject(new Error('Image file is too large (max 12 MB).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Failed to load image data.'));
        return;
      }

      // Small SVGs can be stored directly without rasterizing
      if (file.type === 'image/svg+xml' && dataUrl.length < 180_000) {
        resolve(dataUrl);
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Invalid or corrupted image file.'));
      img.onload = () => {
        const srcW = img.naturalWidth || maxWidth;
        const srcH = img.naturalHeight || maxHeight;
        const scale = Math.min(1, maxWidth / srcW, maxHeight / srcH);
        const targetW = Math.max(1, Math.round(srcW * scale));
        const targetH = Math.max(1, Math.round(srcH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        if (!preserveTransparency) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        } else {
          ctx.clearRect(0, 0, targetW, targetH);
        }

        ctx.drawImage(img, 0, 0, targetW, targetH);

        if (preserveTransparency || file.type === 'image/png') {
          resolve(canvas.toDataURL('image/png'));
          return;
        }

        const webpUrl = canvas.toDataURL('image/webp', quality);
        if (webpUrl.startsWith('data:image/webp')) {
          resolve(webpUrl);
          return;
        }
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };

    reader.readAsDataURL(file);
  });
}
