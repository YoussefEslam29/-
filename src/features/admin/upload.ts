// Runs in the browser. The photo goes straight from the phone to Cloudinary; our server only signs the request.
import { signUpload } from './menu-actions';
import type { NoticeKey } from './result';

const LONGEST = 1600;

/** Draws the photo again, smaller. That also drops what the phone writes into it, such as the place it was taken. */
async function shrink(file: File): Promise<Blob> {
  const photo = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, LONGEST / Math.max(photo.width, photo.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#fff'; // a see-through picture would turn black as a jpeg
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();
  return new Promise((done, failed) => canvas.toBlob((blob) => (blob ? done(blob) : failed(new Error('No picture'))), 'image/jpeg', 0.85));
}

export type Upload = { url: string } | { problem: NoticeKey };

export async function uploadPhoto(file: File): Promise<Upload> {
  try {
    const photo = await shrink(file);
    const pass = await signUpload();
    if (!pass.success || !pass.data) return { problem: pass.message };

    const body = new FormData();
    for (const [name, value] of Object.entries(pass.data.fields)) body.append(name, value);
    body.append('file', photo, 'photo.jpg');
    const response = await fetch(pass.data.url, { method: 'POST', body });
    const { secure_url: url } = (await response.json()) as { secure_url?: string };
    return response.ok && url ? { url } : { problem: 'failed' };
  } catch {
    return { problem: 'failed' };
  }
}
