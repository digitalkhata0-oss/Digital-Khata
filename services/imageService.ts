
import { compressImage } from '../utils/imageUtils';
// Firebase imports are commented out to switch to Imgbb
// import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
// import { storage } from './firebase';

// আপনার দেওয়া API Key টি এখানে সেট করা হলো
const IMGBB_API_KEY = '4c156036e9213c914a69af89fd037ffb'; 

export const ImageService = {
    /**
     * Uploads an image to Imgbb.
     */
    upload: async (file: File, path: string): Promise<string> => {
        try {
            // ১. ছবি কম্প্রেস করা (Fast loading এর জন্য)
            const compressedBlob = await compressImage(file, 800, 0.7);

            // ==========================================
            // OPTION: IMGBB (ACTIVE)
            // ==========================================
            
            const formData = new FormData();
            // Imgbb API তে 'image' নামে ফাইল পাঠাতে হয়
            // ফাইলের নাম হিসেবে 'image.jpg' বা অরিজিনাল নাম দেওয়া যেতে পারে
            formData.append('image', compressedBlob, file.name);
            
            // Imgbb তে রিকোয়েস্ট পাঠানো হচ্ছে
            const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
                method: 'POST',
                body: formData,
            });

            const data = await response.json();
            
            // যদি সফল হয়, তাহলে ছবির লিংক ফেরত দেবে
            if (data.success) {
                return data.data.url; 
            } else {
                console.error("Imgbb Error:", data);
                throw new Error('Imgbb Upload Failed: ' + (data.error?.message || 'Unknown error'));
            }

            // ==========================================
            // OPTION: FIREBASE STORAGE (DISABLED)
            // ==========================================
            /*
            const storageRef = ref(storage, `${path}_${Date.now()}`);
            await uploadBytes(storageRef, compressedBlob);
            const downloadURL = await getDownloadURL(storageRef);
            return downloadURL;
            */

        } catch (error) {
            console.error("Image Upload Error:", error);
            throw error;
        }
    }
};
