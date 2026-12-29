import React, { useState, useRef } from 'react';
import { usePodcast } from '../../contexts/PodcastContext';
import { UploadCloud, FileAudio, Trash2, AlertTriangle, Clock, HardDrive, CheckCircle } from 'lucide-react';

export const AudioUploads: React.FC = () => {
    const { audioLibrary, addAudioFile, deleteAudioFile } = usePodcast();
    const [isDragging, setIsDragging] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const formatBytes = (bytes: number, decimals = 2) => {
        if (!+bytes) return '0 Bytes';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    };

    const formatDuration = (seconds: number) => {
        const min = Math.floor(seconds / 60);
        const sec = Math.floor(seconds % 60);
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    };

    const handleFileProcess = async (file: File) => {
        setUploadError(null);

        // 1. Check Format
        if (!file.type.includes('audio/mpeg') && !file.name.endsWith('.mp3')) {
            setUploadError('Bitte nur MP3-Dateien hochladen.');
            return;
        }

        // 2. Check Duplicate Name
        const isDuplicate = audioLibrary.some(f => f.name === file.name);
        if (isDuplicate) {
            setUploadError(`Die Datei "${file.name}" existiert bereits in der Mediathek.`);
            return;
        }

        setIsProcessing(true);

        try {
            // 3. Get Duration via temporary Audio Element
            const objectUrl = URL.createObjectURL(file);
            const audio = new Audio(objectUrl);
            
            await new Promise((resolve, reject) => {
                audio.onloadedmetadata = () => {
                    resolve(true);
                };
                audio.onerror = () => {
                    reject('Fehler beim Laden der Audiodatei.');
                };
            });

            const durationStr = formatDuration(audio.duration);

            // 4. Create Entry
            addAudioFile({
                id: `audio-${Date.now()}`,
                name: file.name,
                path: `upload/audio/${file.name}`,
                size: file.size,
                duration: durationStr,
                uploadDate: new Date().toISOString(),
                url: objectUrl // Keep blob URL for preview in this session
            });

        } catch (err) {
            setUploadError('Fehler beim Verarbeiten der Datei.');
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileProcess(e.dataTransfer.files[0]);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileProcess(e.target.files[0]);
        }
        // Reset input value to allow selecting same file again if needed (after delete)
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="max-w-5xl mx-auto pb-12">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Mediathek</h1>
                <p className="text-gray-400">Verwalte deine Audio-Dateien im Verzeichnis <code className="text-accent bg-gray-900 px-1 rounded-sm">upload/audio/</code></p>
            </div>

            {/* Upload Area */}
            <div 
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`
                    border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 mb-8
                    ${isDragging 
                        ? 'border-accent bg-accent/10 scale-[1.01]' 
                        : 'border-gray-700 bg-card hover:border-gray-600 hover:bg-gray-800'
                    }
                `}
            >
                <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept=".mp3,audio/mpeg"
                    className="hidden" 
                />
                
                {isProcessing ? (
                    <div className="animate-spin w-10 h-10 border-4 border-accent border-t-transparent rounded-full mb-4"></div>
                ) : (
                    <div className="p-4 bg-gray-900 rounded-full text-accent mb-4">
                        <UploadCloud size={32} />
                    </div>
                )}
                
                <h3 className="text-xl font-bold text-white mb-2">MP3 Datei hier ablegen</h3>
                <p className="text-gray-400 text-sm">oder klicken, um Datei auszuwählen</p>
            </div>

            {/* Alert Messages */}
            {uploadError && (
                <div className="bg-red-900/20 border border-red-900/50 text-red-200 p-4 rounded-lg flex items-center gap-3 mb-8 animate-in fade-in slide-in-from-top-2">
                    <AlertTriangle size={20} className="text-red-500" />
                    {uploadError}
                </div>
            )}

            {/* File List */}
            <div className="bg-card border border-gray-800 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-800 bg-[#151515] flex justify-between items-center">
                    <h3 className="font-bold text-white">Vorhandene Dateien</h3>
                    <span className="text-xs bg-gray-800 text-gray-400 px-2 py-1 rounded-sm">
                        {audioLibrary.length} Dateien
                    </span>
                </div>
                
                <div className="divide-y divide-gray-800">
                    {audioLibrary.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            Keine Audio-Dateien gefunden.
                        </div>
                    ) : (
                        audioLibrary.map((file) => (
                            <div key={file.id} className="p-4 flex items-center justify-between group hover:bg-[#1a1a1a] transition-colors">
                                <div className="flex items-center gap-4 overflow-hidden">
                                    <div className="w-10 h-10 bg-gray-800 rounded-sm flex items-center justify-center text-gray-400 shrink-0">
                                        <FileAudio size={20} />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-white font-medium truncate flex items-center gap-2">
                                            {file.name}
                                            <span className="text-[10px] bg-green-900/50 text-green-400 px-1.5 rounded-sm border border-green-900 flex items-center gap-1">
                                                <CheckCircle size={8} /> MP3
                                            </span>
                                        </div>
                                        <div className="text-xs text-gray-500 flex items-center gap-3 mt-0.5 font-mono">
                                            <span className="flex items-center gap-1"><HardDrive size={10}/> {formatBytes(file.size)}</span>
                                            <span className="w-px h-3 bg-gray-700"></span>
                                            <span className="flex items-center gap-1"><Clock size={10}/> {file.duration}</span>
                                            <span className="w-px h-3 bg-gray-700"></span>
                                            <span className="text-gray-600 truncate max-w-[150px]">{file.path}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button 
                                        onClick={() => {
                                            if(window.confirm(`Datei "${file.name}" wirklich löschen?`)) {
                                                deleteAudioFile(file.id);
                                            }
                                        }}
                                        className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-900/10 rounded-lg transition"
                                        title="Löschen"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};