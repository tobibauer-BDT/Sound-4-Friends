import React from 'react';
import { Search } from 'lucide-react';

interface GoogleSnippetPreviewProps {
  title: string;
  description: string;
  url: string;
}

export const GoogleSnippetPreview: React.FC<GoogleSnippetPreviewProps> = ({ title, description, url }) => {
  // Simulate truncation logic
  const displayTitle = title.length > 60 ? title.substring(0, 57) + '...' : title;
  const displayDesc = description.length > 160 ? description.substring(0, 157) + '...' : description;
  
  // Extract domain for display
  let displayUrl = url;
  try {
      const urlObj = new URL(url);
      displayUrl = `${urlObj.origin} › ${urlObj.pathname.replace(/^\//, '').replace(/\//g, ' › ')}`;
  } catch (e) {
      // Fallback if URL is invalid (e.g. while typing)
      displayUrl = url;
  }

  return (
    <div className="bg-card border border-gray-800 rounded-xl overflow-hidden">
        <div className="bg-[#1a1a1a] px-4 py-2 border-b border-gray-800 flex items-center gap-2 text-xs text-gray-400 font-medium">
            <Search size={12} />
            Google Suchergebnis Vorschau
        </div>
        <div className="p-5 bg-white font-sans text-left">
             <div className="flex items-center gap-2 mb-1">
                 <div className="bg-gray-200 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold text-gray-600">
                    S
                 </div>
                 <div className="flex flex-col">
                     <span className="text-[#202124] text-sm leading-tight">Sound 4 Friends</span>
                     <span className="text-[#4d5156] text-xs leading-tight truncate max-w-[300px]">{url}</span>
                 </div>
             </div>
             <h3 className="text-[#1a0dab] text-xl cursor-pointer hover:underline mb-1 leading-snug">
                 {displayTitle || "Seitentitel hier"}
             </h3>
             <p className="text-[#4d5156] text-sm leading-normal">
                 {displayDesc || "Hier steht die Meta-Beschreibung der Seite. Sie sollte den Inhalt kurz zusammenfassen und zum Klicken anregen."}
             </p>
        </div>
    </div>
  );
};