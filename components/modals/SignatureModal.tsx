import React, { useRef, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface SignatureModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (blob: Blob) => void;
    isSaving: boolean;
}

export const SignatureModal: React.FC<SignatureModalProps> = ({ isOpen, onClose, onSave, isSaving }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setTimeout(() => setMounted(true), 0);
        return () => setMounted(false);
    }, []);

    const initializeCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const parent = canvas.parentElement;
        if (parent) {
            // High DPI Scaling
            const dpr = window.devicePixelRatio || 1;
            const rect = parent.getBoundingClientRect();

            // Set actual size in memory (scaled to account for extra pixel density)
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;

            // Set visible style size
            canvas.style.width = `${rect.width}px`;
            canvas.style.height = `${rect.height}px`;

            const ctx = canvas.getContext('2d');
            if (ctx) {
                // Normalize coordinate system to use css pixels
                ctx.scale(dpr, dpr);
                
                // Styling
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = '#0f172a'; // Slate-900
            }
        }
    };

    // Initialize Canvas Logic
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            
            // Delay initialization slightly to ensure modal animation is complete and DOM is ready
            setTimeout(initializeCanvas, 50);
            window.addEventListener('resize', initializeCanvas);
        } else {
            document.body.style.overflow = '';
            setTimeout(() => setHasSignature(false), 0);
        }
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('resize', initializeCanvas);
        };
    }, [isOpen]);

    const getCoordinates = (event: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();
        let clientX, clientY;

        if ('touches' in event) {
            clientX = event.touches[0].clientX;
            clientY = event.touches[0].clientY;
        } else {
            clientX = (event as React.MouseEvent).clientX;
            clientY = (event as React.MouseEvent).clientY;
        }

        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault(); // Prevent scrolling on touch devices
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        const { x, y } = getCoordinates(e);
        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault(); 
        if (!isDrawing) return;
        
        const ctx = canvasRef.current?.getContext('2d');
        if (!ctx) return;

        const { x, y } = getCoordinates(e);
        ctx.lineTo(x, y);
        ctx.stroke();
        
        if (!hasSignature) setHasSignature(true);
    };

    const stopDrawing = () => {
        if (isDrawing) {
            const ctx = canvasRef.current?.getContext('2d');
            ctx?.closePath();
            setIsDrawing(false);
        }
    };

    const clearSignature = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        // When clearing, we must clear the full scaled resolution
        const ctx = canvas.getContext('2d');
        if (ctx) {
            // Use setTransform to reset scale, clear, then restore scale
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.restore();
        }
        setHasSignature(false);
    };

    const handleSave = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        if (!hasSignature) {
            alert("অনুগ্রহ করে স্বাক্ষর করুন।");
            return;
        }

        canvas.toBlob((blob) => {
            if (blob) {
                onSave(blob);
            }
        }, 'image/png');
    };

    if (!isOpen || !mounted) return null;

    const modalRoot = document.getElementById('modal-root') || document.body;

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn" style={{ touchAction: 'none' }}>
            <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden relative border border-gray-100 dark:border-gray-700">
                <div className="p-6 border-b border-gray-50 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
                    <div>
                        <h3 className="font-black text-slate-800 dark:text-white uppercase tracking-tight">ডিজিটাল স্বাক্ষর</h3>
                        <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mt-1">এখানে স্বাক্ষর করুন</p>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors bg-gray-100 dark:bg-gray-700 rounded-full">
                        ✕
                    </button>
                </div>
                
                <div className="p-6 flex flex-col items-center">
                    <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-3xl overflow-hidden cursor-crosshair relative bg-white w-full h-56 shadow-inner">
                        {/* Background Guide */}
                        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center opacity-10">
                            <span className="text-4xl font-black text-slate-400 uppercase transform -rotate-12">Sign Here</span>
                        </div>
                        <div className="absolute bottom-10 left-8 right-8 border-b-2 border-slate-100 pointer-events-none"></div>

                        <canvas
                            ref={canvasRef}
                            className="block touch-none w-full h-full relative z-10"
                            onMouseDown={startDrawing}
                            onMouseMove={draw}
                            onMouseUp={stopDrawing}
                            onMouseLeave={stopDrawing}
                            onTouchStart={startDrawing}
                            onTouchMove={draw}
                            onTouchEnd={stopDrawing}
                        />
                    </div>
                    
                    <div className="flex gap-3 mt-6 w-full">
                        <button 
                            onClick={clearSignature} 
                            disabled={isSaving}
                            className="flex-1 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-600 transition-all disabled:opacity-50"
                        >
                            মুছুন
                        </button>
                        <button 
                            onClick={handleSave} 
                            disabled={isSaving || !hasSignature}
                            className="flex-[2] py-3 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isSaving ? (
                                <>
                                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    সেভ হচ্ছে...
                                </>
                            ) : 'নিশ্চিত করুন'}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        modalRoot
    );
};