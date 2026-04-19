
import React, { useEffect, useState } from 'react';
import QRious from 'qrious';

interface IdCardQrProps {
    value: string;
    size?: number;
}

export const IdCardQr: React.FC<IdCardQrProps> = ({ value, size = 65 }) => {
    const [imgSrc, setImgSrc] = useState<string>('');

    useEffect(() => {
        if (value) {
            try {
                const canvas = document.createElement('canvas');
                new QRious({
                    element: canvas,
                    value: value,
                    // Multiply size by 10 for ultra-high internal resolution (Retina quality)
                    size: size * 10, 
                    background: 'white',
                    foreground: 'black',
                    level: 'H',
                });
                setTimeout(() => setImgSrc(canvas.toDataURL('image/png')), 0);
            } catch (error) {
                console.error("QR Generation Error:", error);
            }
        }
    }, [value, size]);

    if (!imgSrc) return <div style={{ width: size, height: size, background: '#f0f0f0' }} />;

    return (
        <img 
            src={imgSrc} 
            alt="QR"
            style={{ 
                width: `${size}px`, 
                height: `${size}px`, 
                display: 'block',
                objectFit: 'contain',
                // Ensures edges remain crisp
                imageRendering: 'pixelated' 
            }}
        />
    );
};
