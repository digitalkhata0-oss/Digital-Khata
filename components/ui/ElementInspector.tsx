
import React, { useState } from 'react';

interface ElementInspectorProps {
    children: React.ReactNode;
}

export const ElementInspector: React.FC<ElementInspectorProps> = ({ children }) => {
    const [show, setShow] = useState(false);
    const [meta, setMeta] = useState('');

    const handleMouseEnter = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const tag = target.tagName.toLowerCase();
        // Try to get value for inputs, otherwise text content
        const val = (target as HTMLInputElement).value || target.innerText || '';
        const displayVal = val.length > 20 ? val.substring(0, 20) + '...' : val;
        
        setMeta(`<${tag}> ${displayVal}`);
        setShow(true);
    };

    return (
        <div className="relative inline-block" onMouseEnter={handleMouseEnter} onMouseLeave={() => setShow(false)}>
            {children}
            {show && (
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded shadow-lg z-50 whitespace-nowrap font-mono pointer-events-none border border-gray-700">
                    {meta}
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
                </div>
            )}
        </div>
    );
};
