const r=(o,n)=>{const e=document.getElementById(o);if(!e)return;const i=e.innerHTML,t=window.open("","_blank");t&&(t.document.write(`
        <html>
            <head>
                <title>${n}</title>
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
            <body>${i}</body>
        </html>
    `),t.document.close(),t.focus(),setTimeout(()=>{t.print(),t.close()},500))};export{r as p};
