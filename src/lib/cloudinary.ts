// Addresses of photos and videos on Cloudinary. No secrets here: the browser uses this file too.

const HOST = 'https://res.cloudinary.com/';
// Each new width counts towards the free plan, so only these are ever asked for.
const WIDTHS = [160, 320, 640, 1080, 1600];

export const isCloudinary = (src: string) => src.startsWith(HOST);

const change = (src: string, how: string) => src.replace('/image/upload/', `/image/upload/${how}/`);

/** The photo at a width that fits, in the best format the phone can open. */
export function photoUrl(src: string, width: number): string {
  return change(src, `c_limit,f_auto,q_auto,w_${WIDTHS.find((item) => item >= width) ?? WIDTHS.at(-1)}`);
}

/** The picture a shared link shows. */
export function shareUrl(src: string): string {
  return isCloudinary(src) ? change(src, 'c_fill,f_jpg,g_auto,h_630,q_auto,w_1200') : src;
}

/** A frame of the video itself. Cloudinary makes one when the address ends in .jpg. */
export const videoCover = (src: string) => src.replace(/\.mp4$/, '.jpg');

const path = String.raw`[\w./-]+`;
const ours = (url: string, cloud: string | undefined, kind: 'image' | 'video', ending: string) =>
  Boolean(cloud) && url.startsWith(`${HOST}${cloud}/${kind}/upload/`)
  && new RegExp(`^https://${path}${ending}$`).test(url) && !url.includes('..');

/** Only photos from her own account, or the ones that come with the site, may be saved. */
export function isOurPhoto(url: string, cloud: string | undefined): boolean {
  return (new RegExp(`^/photos/${path}$`).test(url) && !url.includes('..')) || ours(url, cloud, 'image', '');
}

export const isOurVideo = (url: string, cloud: string | undefined) => ours(url, cloud, 'video', String.raw`\.mp4`);
