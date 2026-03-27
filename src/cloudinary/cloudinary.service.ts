import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import * as streamifier from 'streamifier';


@Injectable()
export class CloudinaryService {
  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadImage(file: Express.Multer.File): Promise<string> {
    try {
      const result = await new Promise<any>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { 
            resource_type: 'image', 
            folder: 'image' 
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        streamifier.createReadStream(file.buffer).pipe(uploadStream);
      });
      
      return result.secure_url; // URL qaytaramiz
    } catch (error) {
      throw new Error('Rasm yuklashda xatolik: ' + error.message);
    }
  }

  async uploadVideo(file: Express.Multer.File): Promise<string> {
    try {
      const result = await new Promise<any>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { 
            resource_type: 'video', 
            folder: 'videos',
            chunk_size: 6000000
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        streamifier.createReadStream(file.buffer).pipe(uploadStream);
      });
      
      return result.secure_url; // URL qaytaramiz
    } catch (error) {
      throw new Error('Video yuklashda xatolik: ' + error.message);
    }
  }



async uploadFile(file: Express.Multer.File): Promise<string> {
  try {
    const result = await new Promise<any>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { 
          resource_type: 'auto', // Cloudinary o'zi aniqlaydi
          folder: 'lesson_materials',
          use_filename: true,        // Fayl nomidan foydalanish
          unique_filename: true,     // Takrorlanmaslik uchun ID qo'shish
          filename_override: file.originalname, // Original nomni saqlab qolish
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      streamifier.createReadStream(file.buffer).pipe(uploadStream);
    });
    
    // MUHIM: Ba'zida Cloudinary .zip kengaytmasini secure_url'ga qo'shmaydi.
    // Agar format mavjud bo'lsa va URL-da kengaytma bo'lmasa, uni o'zimiz qo'shib qo'yamiz.
    let finalUrl = result.secure_url;
    if (result.format && !finalUrl.endsWith(`.${result.format}`)) {
      finalUrl = `${finalUrl}.${result.format}`;
    }
    
    return finalUrl;
  } catch (error) {
    throw new Error('Fayl yuklashda xatolik: ' + error.message);
  }
}

  async deleteVideo(publicId: string): Promise<any> {
    try {
      // Video va uning thumbnail'larini o'chirish
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: 'video'
      });
      
      if (result.result === 'ok') {
        console.log(`✅ Video o'chirildi: ${publicId}`);
      } else {
        console.log(`⚠️ Video o'chirilmadi: ${publicId} - ${result.result}`);
      }
      
      return result;
    } catch (error) {
      console.error(`Cloudinary video o'chirish xatoligi ${publicId}:`, error);
      throw error;
    }
  }

  async deleteImage(publicId: string): Promise<any> {
    try {
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: 'image'
      });
      
      if (result.result === 'ok') {
        console.log(`✅ Rasm o'chirildi: ${publicId}`);
      }
      
      return result;
    } catch (error) {
      console.error(`Cloudinary rasm o'chirish xatoligi ${publicId}:`, error);
      throw error;
    }
  }

  async deleteFolder(folderPath: string): Promise<any> {
    try {
      // Folderdagi barcha fayllarni o'chirish
      const result = await cloudinary.api.delete_resources_by_prefix(folderPath);
      // Folderni o'chirish
      await cloudinary.api.delete_folder(folderPath);
      
      return result;
    } catch (error) {
      console.error(`Cloudinary folder o'chirish xatoligi ${folderPath}:`, error);
      throw error;
    }
  }

  async deleteFile(publicId: string, resourceType: 'image' | 'video' | 'raw' = 'raw'): Promise<any> {
    try {
      // resourceType: 'raw' (PDF, ZIP, DOCX uchun)
      // resourceType: 'image' (JPG, PNG uchun)
      // resourceType: 'video' (MP4, MOV uchun)
      
      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });

      if (result.result === 'ok') {
        console.log(`✅ Fayl o'chirildi: ${publicId} (${resourceType})`);
      } else {
        console.log(`⚠️ Fayl topilmadi yoki o'chirilmadi: ${publicId}`);
      }

      return result;
    } catch (error) {
      console.error(`Cloudinary o'chirish xatoligi:`, error);
      throw new Error(`Faylni o'chirishda xatolik: ${error.message}`);
    }
  }
}