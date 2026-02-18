import fs from "fs/promises";
import path from "path";

export const deleteFileIfExists = async (filePathOrUrl) => {
  try {
    if (!filePathOrUrl) return;

    // Se salviamo nel DB una URL tipo "/uploads/posts/xxx.jpg"
    // la trasformiamo nel path reale sul disco
    const clean = filePathOrUrl.startsWith("/uploads/")
      ? path.join(process.cwd(), filePathOrUrl)
      : filePathOrUrl;

    await fs.unlink(clean);
  } catch (err) {
    // se non esiste, ignoriamo
    if (err.code !== "ENOENT") throw err;
  }
};
