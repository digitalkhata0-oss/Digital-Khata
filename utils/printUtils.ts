
export const printElement = (elementId: string, title: string) => {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const printContent = element.innerHTML;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
        <html>
            <head>
                <title>${title}</title>
                 <link rel="preconnect" href="https://fonts.googleapis.com">
                 <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                 <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700;900&display=swap" rel="stylesheet">
                <style>
                    body { font-family: 'Hind Siliguri', sans-serif; margin: 0; color: #000; -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
                    
                    /* Reset styles for printing */
                    * { box-sizing: border-box; }
                    
                    @page {
                        margin: 0;
                        size: auto;
                    }

                    /* Ensure background colors and gradients print correctly */
                    .memo-header { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    
                    table { border-collapse: collapse; width: 100%; }
                    th, td { border: 1px solid #e2e8f0; }

                    /* Fix for potential blank pages */
                    html, body { height: 100%; }
                </style>
            </head>
            <body>${printContent}</body>
        </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    
    // Delay slightly to ensure images/fonts load in the new window
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
};
