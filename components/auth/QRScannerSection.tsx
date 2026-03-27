import React, { useState, useRef, useEffect } from 'react';

interface QRScannerSectionProps {
    onScan: (code: string) => void;
    onError: (msg: string) => void;
    onStartScan?: () => void;
    onStopScan?: () => void;
}

export const QRScannerSection: React.FC<QRScannerSectionProps> = ({ onScan, onError, onStartScan, onStopScan }) => {
    const [isScanning, setIsScanning] = useState(false);
    const scannerRef = useRef<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        let html5QrCode: any;

        const initScanner = async () => {
            if (isScanning) {
                try {
                    const { Html5Qrcode } = await import('html5-qrcode');
                    if (!document.getElementById("reader")) return;
                    
                    html5QrCode = new Html5Qrcode("reader");
                    scannerRef.current = html5QrCode;

                    const config = { fps: 10, qrbox: { width: 200, height: 200 } };
                    
                    await html5QrCode.start(
                        { facingMode: "environment" }, 
                        config, 
                        (decodedText: string) => {
                            html5QrCode.stop().then(() => {
                                html5QrCode.clear();
                                setIsScanning(false);
                                if(onStopScan) onStopScan();
                                onScan(decodedText);
                            }).catch((err: any) => console.error("Failed to stop", err));
                        },
                        (errorMessage: string) => {}
                    );
                } catch (err: any) {
                    console.error("Error starting scanner", err);
                    setIsScanning(false);
                    if(onStopScan) onStopScan();
                    onError('ক্যামেরা চালু করা যায়নি। পারমিশন চেক করুন।');
                }
            } else {
                if (scannerRef.current) {
                    try {
                        const ref = scannerRef.current;
                        if (ref.isScanning) ref.stop().then(() => ref.clear()).catch(() => {});
                        else ref.clear().catch(() => {});
                    } catch (e) {}
                    scannerRef.current = null;
                }
            }
        };

        initScanner();

        return () => {
            if (scannerRef.current) {
                try {
                    const ref = scannerRef.current;
                    if (ref.isScanning) ref.stop().then(() => ref.clear()).catch(() => {});
                    else ref.clear().catch(() => {});
                } catch (e) {}
            }
        };
    }, [isScanning, onScan, onError, onStopScan]);

    const startCamera = () => {
        if(onStartScan) onStartScan();
        setIsScanning(true);
    };

    const stopCamera = () => {
        setIsScanning(false);
        if(onStopScan) onStopScan();
    };

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if(onStartScan) onStartScan();
        
        let html5QrCode: any = null;
        try {
            const { Html5Qrcode } = await import('html5-qrcode');
            html5QrCode = new Html5Qrcode("reader-file"); 
            const decodedText = await html5QrCode.scanFile(file, true);
            onScan(decodedText);
        } catch (err: any) {
            console.log("QR File Scan Error:", err);
            onError('QR কোড পড়া যায়নি। পরিষ্কার ছবি ব্যবহার করুন।');
        } finally {
             if (html5QrCode) try { html5QrCode.clear(); } catch(e) {}
             if(fileInputRef.current) fileInputRef.current.value = '';
             if(onStopScan) onStopScan();
        }
    };

    if (isScanning) {
        return (
            <div className="w-full relative animate-fadeIn flex flex-col items-center">
                <div className="relative w-64 h-64 overflow-hidden rounded-3xl border-4 border-slate-900 bg-black shadow-2xl">
                    <div id="reader" className="w-full h-full object-cover"></div>
                    
                    {/* Viewfinder Overlay */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <div className="w-48 h-48 border-2 border-white/50 rounded-xl relative">
                            <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-blue-500 rounded-tl-lg -mt-1 -ml-1"></div>
                            <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-blue-500 rounded-tr-lg -mt-1 -mr-1"></div>
                            <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-blue-500 rounded-bl-lg -mb-1 -ml-1"></div>
                            <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-blue-500 rounded-br-lg -mb-1 -mr-1"></div>
                        </div>
                    </div>
                </div>
                
                <button 
                    onClick={stopCamera}
                    type="button"
                    className="mt-6 px-6 py-2 bg-red-50 text-red-600 font-bold rounded-full text-xs hover:bg-red-100 transition-colors uppercase tracking-widest border border-red-100"
                >
                    ক্যামেরা বন্ধ করুন
                </button>
            </div>
        );
    }

    return (
        <div className="w-full grid grid-cols-2 gap-4">
            <button 
                onClick={startCamera}
                type="button"
                className="flex flex-col items-center justify-center p-5 bg-indigo-50 dark:bg-indigo-900/10 border-2 border-dashed border-indigo-200 dark:border-indigo-800 rounded-3xl hover:bg-indigo-100 dark:hover:bg-indigo-900/30 hover:border-indigo-300 transition-all duration-300 group"
            >
                <div className="w-12 h-12 bg-white dark:bg-slate-800 text-indigo-500 rounded-2xl flex items-center justify-center mb-3 shadow-md group-hover:scale-110 transition-transform">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </div>
                <span className="font-bold text-indigo-900 dark:text-indigo-300 text-xs uppercase tracking-wide">ক্যামেরা স্ক্যান</span>
            </button>

            <div className="relative h-full">
                <input 
                    type="file" 
                    accept="image/*" 
                    ref={fileInputRef}
                    onChange={handleFile}
                    className="hidden" 
                />
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    type="button"
                    className="w-full h-full flex flex-col items-center justify-center p-5 bg-purple-50 dark:bg-purple-900/10 border-2 border-dashed border-purple-200 dark:border-purple-800 rounded-3xl hover:bg-purple-100 dark:hover:bg-purple-900/30 hover:border-purple-300 transition-all duration-300 group"
                >
                    <div className="w-12 h-12 bg-white dark:bg-slate-800 text-purple-500 rounded-2xl flex items-center justify-center mb-3 shadow-md group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <span className="font-bold text-purple-900 dark:text-purple-300 text-xs uppercase tracking-wide">গ্যালারি থেকে</span>
                </button>
            </div>
            {/* Hidden element for file scanning context */}
            <div id="reader-file" className="hidden"></div>
        </div>
    );
};