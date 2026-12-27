/**
 * An SVG drawing as a PNG picture, made by the browser's own canvas. PowerPoint gets a real
 * picture because pptxgenjs adds a mislabelled backup copy to SVG files (found 26 Dec 2026).
 * Self-contained on purpose: standalone/build.mjs runs this same function inside Chrome.
 */
export async function svgToPng(svg: string, width: number, height: number): Promise<string> {
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("drawing could not be read"));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("no canvas");
  pen.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}
