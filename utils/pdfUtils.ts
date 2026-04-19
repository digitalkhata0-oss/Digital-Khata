
import { Employee, WorkRecord, UserData } from '../types';

/**
 * Helper to ensure all images in a container are loaded with a timeout
 */
const waitForImages = (element: HTMLElement): Promise<void> => {
    const images = element.getElementsByTagName('img');
    const promises: Promise<void>[] = [];

    for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (img.complete && img.naturalHeight !== 0) {
            continue; 
        }
        promises.push(new Promise((resolve) => {
            img.onload = () => resolve();
            img.onerror = () => resolve(); 
            // Fallback timeout
            setTimeout(() => resolve(), 2500); 
        }));
    }
    return Promise.all(promises).then(() => {});
};

interface PdfOptions {
    orientation: 'p' | 'l';
    format: string | number[]; // 'a4', 'a5', or [width, height] in mm
    forceSinglePage?: boolean;
    compress?: boolean;
}

/**
 * Robust helper to generate PDF from a DOM element.
 * Supports both single-page fitting and multi-page reports.
 */
export const generatePdfFromElement = async (elementId: string, filename: string, options: PdfOptions) => {
    const element = document.getElementById(elementId);
    
    if (!element) {
        throw new Error(`PDF Error: Target element #${elementId} not found.`);
    }

    // Dynamic import for heavy libraries
    const { jsPDF } = await import('jspdf');
    const html2canvas = (await import('html2canvas')).default;

    // Save original styles to restore later
    const originalStyle = {
        position: element.style.position,
        left: element.style.left,
        top: element.style.top,
        zIndex: element.style.zIndex,
        display: element.style.display,
        width: element.style.width,
        height: element.style.height,
        visibility: element.style.visibility,
        opacity: element.style.opacity,
        background: element.style.background,
        transform: element.style.transform,
        margin: element.style.margin
    };

    try {
        // 1. Prepare Element for Capture
        // Force the container to be visible and fixed position to ensure capture works even if scrolled or hidden
        element.style.position = 'fixed';
        element.style.left = '0px';
        element.style.top = '0px';
        element.style.zIndex = '-9999'; // Keep it behind z-index but technically visible
        element.style.visibility = 'visible';
        element.style.display = 'block';
        element.style.opacity = '1';
        element.style.margin = '0';
        element.style.transform = 'none';
        
        // Wait for images and fonts
        await waitForImages(element);
        await document.fonts.ready;
        // Small delay to let layout settle
        await new Promise(resolve => setTimeout(resolve, 100));

        // 2. Initialize jsPDF
        const doc = new jsPDF({
            orientation: options.orientation,
            unit: 'mm',
            format: options.format,
            compress: options.compress !== false
        });

        const pdfPageWidth = doc.internal.pageSize.getWidth();
        // pdfPageHeight is not used currently, but kept for future reference if needed
        // const pdfPageHeight = doc.internal.pageSize.getHeight();

        // 3. Detect Pages
        // If the report generator created specific page DIVs, we use those.
        // Otherwise, we treat the whole element as one block.
        const children = Array.from(element.children) as HTMLElement[];
        const hasExplicitPages = children.length > 0 && children.every(c => c.tagName === 'DIV');
        
        const targets = (hasExplicitPages && !options.forceSinglePage) ? children : [element];

        for (let i = 0; i < targets.length; i++) {
            const target = targets[i];
            
            // Add new page if it's not the first one
            if (i > 0) doc.addPage();

            const canvas = await html2canvas(target, { 
                scale: 2, // Optimized scale (2 is sufficient for print, 3 can crash memory)
                useCORS: true, 
                logging: false,
                backgroundColor: '#ffffff',
                allowTaint: true,
                // Explicitly set dimensions to match the target's render size
                width: target.offsetWidth,
                height: target.offsetHeight,
                windowWidth: target.scrollWidth,
                windowHeight: target.scrollHeight,
                x: 0,
                y: 0,
                scrollX: 0,
                scrollY: 0
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            const imgProps = doc.getImageProperties(imgData);
            const imgRatio = imgProps.width / imgProps.height;
            
            // Calculate dimensions to fit PDF page width
            const finalWidth = pdfPageWidth;
            const finalHeight = finalWidth / imgRatio;

            // If single page mode forced and it's too long, we might need auto-paging (legacy logic)
            if (options.forceSinglePage && !hasExplicitPages) {
                 // For simple single pages like memo, just fit it
                 doc.addImage(imgData, 'JPEG', 0, 0, finalWidth, finalHeight, undefined, 'FAST');
            } else {
                // For report pages, they are pre-sized A4 divs usually, so just place them
                doc.addImage(imgData, 'JPEG', 0, 0, finalWidth, finalHeight, undefined, 'FAST');
            }
        }
        
        doc.save(filename);

    } catch (e: unknown) {
        console.error("PDF generation failed:", e);
        const errorMessage = e instanceof Error ? e.message : "PDF Generation Failed";
        throw new Error(errorMessage);
    } finally {
        // Restore styles strictly
        element.style.position = originalStyle.position;
        element.style.left = originalStyle.left;
        element.style.top = originalStyle.top;
        element.style.zIndex = originalStyle.zIndex;
        element.style.display = originalStyle.display;
        element.style.width = originalStyle.width;
        element.style.height = originalStyle.height;
        element.style.visibility = originalStyle.visibility;
        element.style.opacity = originalStyle.opacity;
        element.style.background = originalStyle.background;
        element.style.transform = originalStyle.transform;
        element.style.margin = originalStyle.margin;
    }
};

export const generateEmployeeReportPDF = async (emp: Employee) => {
    try {
        await generatePdfFromElement('pdf-content-template', `${emp.name}_Report.pdf`, {
            orientation: 'p',
            format: 'a4',
            forceSinglePage: false // Explicitly false to handle the multi-div structure
        });
    } catch (e) {
        console.error(e);
        alert("রিপোর্ট জেনারেট করা সম্ভব হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
    }
};

export const generateWorkReportPDF = async (filenameSuffix: string) => {
    try {
        await generatePdfFromElement('pdf-content-template', `Work_Report_${filenameSuffix}.pdf`, {
            orientation: 'p',
            format: 'a4',
            forceSinglePage: false
        });
    } catch (e) {
        alert("রিপোর্ট জেনারেট করা সম্ভব হয়নি।");
    }
};

export const generateMemoPDF = async (memoNo: number | string) => {
    try {
        await generatePdfFromElement('memo-preview-container', `Memo_${memoNo}.pdf`, { 
            orientation: 'p', 
            format: 'a4', 
            forceSinglePage: true
        });
    } catch (e) {
        alert("মেমো ডাউনলোড করা সম্ভব হয়নি।");
    }
};

export const generateDailyReportPDF = async (startDate: string, endDate: string) => {
    try {
        const filename = startDate === endDate ? `report_${startDate}.pdf` : `report_${startDate}_to_${endDate}.pdf`;
        await generatePdfFromElement('daily-report-preview-container', filename, {
            orientation: 'p',
            format: 'a4',
            forceSinglePage: true
        });
    } catch (e) {
        alert("দৈনিক রিপোর্ট ডাউনলোড ব্যর্থ হয়েছে।");
    }
};
