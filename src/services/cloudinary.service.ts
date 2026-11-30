import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImage(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise<string>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "usa_court/lapangan" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result!.secure_url);
      },
    );

    uploadStream.end(buffer);
  });
}

export async function deleteImage(imageUrl: string) {
  if (!imageUrl || !imageUrl.includes('res.cloudinary.com')) return;

  try {
    const splitUrl = imageUrl.split('/');
    const filenameWithExtension = splitUrl.pop();
    const folder = splitUrl.pop();

    if (!filenameWithExtension || !folder) return;

    const filename = filenameWithExtension.split('.')[0];
    const publicId = `${folder}/${filename}`;

    await cloudinary.uploader.destroy(publicId);
    console.log(`Berhasil menghapus gambar ${publicId} dari Cloudinary`);
  } catch (error) {
    console.error("Gagal menghapus gambar dari Cloudinary:", error);
  }
}