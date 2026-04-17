import multer from "multer";
import { Request } from "express";
import { uploadImage } from "../config/cloudinary";
import { AppError } from "./errorHandler";

// Almacenamiento en memoria (el archivo se sube a Cloudinary)
const storage = multer.memoryStorage();

// Filtro para aceptar solo imágenes
function fileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError("Formato de imagen no soportado. Use JPEG, PNG, WebP o GIF.", 400));
  }
}

/**
 * Middleware de Multer para subir una sola imagen
 */
export const uploadSingle = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
}).single("image");

/**
 * Middleware de Multer para subir múltiples imágenes (max 10)
 */
export const uploadMultiple = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB por archivo
    files: 10,
  },
}).array("images", 10);

/**
 * Sube un archivo a Cloudinary y retorna la URL
 */
export async function uploadToCloudinary(
  file: Express.Multer.File,
  folder: string = "ecommerce"
): Promise<{ url: string; publicId: string }> {
  if (!file.buffer) {
    throw new AppError("No se proporcionó archivo", 400);
  }
  return uploadImage(file.buffer, folder);
}

/**
 * Sube múltiples archivos a Cloudinary y retorna las URLs
 */
export async function uploadMultipleToCloudinary(
  files: Express.Multer.File[],
  folder: string = "ecommerce"
): Promise<Array<{ url: string; publicId: string }>> {
  const results = await Promise.all(
    files.map((file) => uploadToCloudinary(file, folder))
  );
  return results;
}
