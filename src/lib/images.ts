// Embed compressed pictures in the shared configuration; the existing storage bucket accepts audio only.
export async function importQuestionImage(file: File): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
    throw Error("Wybierz PNG, JPG lub WebP.");
  if (file.size > 10 * 1024 * 1024)
    throw Error("Maksymalny rozmiar obrazu to 10 MB.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Nie można przetworzyć obrazu.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const data = canvas.toDataURL("image/webp", 0.82);
  if (data.length > 900000)
    throw Error("Obraz jest zbyt szczegółowy. Wybierz mniejszy plik.");
  return data;
}
