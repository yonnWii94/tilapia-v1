/** Center-crops an image file to a square and compresses it to a small JPEG data URL. */
export async function cropAndCompressAvatar(file: File, size = 256, quality = 0.82): Promise<string> {
  const dataUrl: string = await new Promise((res, rej) => {
    const rd = new FileReader();
    rd.onload = () => res(rd.result as string);
    rd.onerror = () => rej(new Error("read-failed"));
    rd.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("decode-failed"));
    i.src = dataUrl;
  });

  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  return canvas.toDataURL("image/jpeg", quality);
}
