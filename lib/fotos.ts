/**
 * Reduce una foto antes de subirla (máximo 1600 px de lado, JPEG).
 * Así ocupan unos 300-500 KB en vez de varios MB y el plan gratis de Supabase (1 GB) dura mucho más.
 */
export async function reducirFoto(archivo: File, lado = 1600, calidad = 0.82): Promise<Blob> {
  const img = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, lado / Math.max(img.width, img.height));
  const w = Math.round(img.width * escala), h = Math.round(img.height * escala);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
  img.close();
  return new Promise((ok, mal) =>
    canvas.toBlob((b) => (b ? ok(b) : mal(new Error("No se pudo preparar la foto"))), "image/jpeg", calidad));
}
