
/**
 * Compresses an image file on the client side using Canvas.
 * @param file The original image File.
 * @param maxWidth The maximum width for the compressed image.
 * @param quality Quality from 0 to 1.
 * @returns A Promise that resolves to a compressed Blob.
 */
export const compressImage = async (file: File, maxWidth: number = 800, quality: number = 0.8): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Calculate aspect ratio and resizing
                if (width > maxWidth) {
                    height = (maxWidth / width) * height;
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    reject(new Error('Canvas context not available'));
                    return;
                }

                // Determine output format
                // Check filename OR mime type for PNG
                const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
                const outputType = isPng ? 'image/png' : 'image/jpeg';

                if (isPng) {
                    // For PNG: Clear canvas to transparent
                    ctx.clearRect(0, 0, width, height);
                } else {
                    // For JPEG (or others): Fill with WHITE to prevent black background on transparent images
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, width, height);
                }

                // Draw image on canvas
                ctx.drawImage(img, 0, 0, width, height);
                
                // Convert canvas to blob
                canvas.toBlob((blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Image compression failed'));
                    }
                }, outputType, quality);
            };
            img.onerror = (error) => reject(error);
        };
        reader.onerror = (error) => reject(error);
    });
};
