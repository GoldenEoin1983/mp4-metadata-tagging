import React, { useRef } from 'react';
import { WorkingFile, WorkingImage } from '../types/tags';
import { DEMO_MP4_FILES, DEMO_IMAGES, DEMO_JSON_SOURCE, DEMO_XML_SOURCE, createEmptyMP4Tags } from '../utils/tagOptions';
import { Film, FileCode, Image as ImageIcon, Upload, Plus, Trash2, CheckCircle2, HelpCircle, Loader2, Clock, AlertCircle } from 'lucide-react';

interface FileWorkspaceProps {
  files: WorkingFile[];
  setFiles: React.Dispatch<React.SetStateAction<WorkingFile[]>>;
  selectedFileId: string;
  setSelectedFileId: (id: string) => void;
  images: WorkingImage[];
  setImages: React.Dispatch<React.SetStateAction<WorkingImage[]>>;
  rawMetaText: string;
  setRawMetaText: (text: string) => void;
  metaSourceType: 'JSON' | 'XML' | 'None';
  setMetaSourceType: (type: 'JSON' | 'XML' | 'None') => void;
  onTriggerAutoParse: (text: string, type: 'JSON' | 'XML') => void;
}

export const FileWorkspace: React.FC<FileWorkspaceProps> = ({
  files,
  setFiles,
  selectedFileId,
  setSelectedFileId,
  images,
  setImages,
  rawMetaText,
  setRawMetaText,
  metaSourceType,
  setMetaSourceType,
  onTriggerAutoParse
}) => {
  const mp4InputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const metaInputRef = useRef<HTMLInputElement>(null);

  const handleMP4Upload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const uploaded = Array.from(e.target.files);
      const newWorkingFiles: WorkingFile[] = uploaded.map(f => ({
        id: 'file-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
        name: f.name,
        size: f.size,
        type: f.type || 'video/mp4',
        fileObj: f,
        tags: {
          ...createEmptyMP4Tags(),
          title: f.name.replace(/\.[^/.]+$/, '')
        },
        status: 'idle' as const,
        progress: 0
      }));

      setFiles(prev => {
        const next = [...prev, ...newWorkingFiles];
        if (!selectedFileId && next.length > 0) {
          setSelectedFileId(next[0].id);
        }
        return next;
      });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const uploaded = Array.from(e.target.files);
      const newWorkingImages: WorkingImage[] = uploaded.map(f => ({
        id: 'img-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
        name: f.name,
        url: URL.createObjectURL(f),
        fileObj: f
      }));

      setImages(prev => [...prev, ...newWorkingImages]);
    }
  };

  const handleMetaFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string || '';
      setRawMetaText(text);

      let type: 'JSON' | 'XML' = 'JSON';
      if (text.trim().startsWith('<')) {
        type = 'XML';
      } else if (text.trim().startsWith('{') || text.trim().startsWith('[')) {
        type = 'JSON';
      } else if (file.name.endsWith('.xml')) {
        type = 'XML';
      }

      setMetaSourceType(type);
      onTriggerAutoParse(text, type);
    };
    reader.readAsText(file);
  };

  const loadDemoFiles = () => {
    setFiles(DEMO_MP4_FILES);
    if (DEMO_MP4_FILES.length > 0) {
      setSelectedFileId(DEMO_MP4_FILES[0].id);
    }
  };

  const loadDemoImages = () => {
    setImages(prev => {
      const existingIds = prev.map(i => i.id);
      const filteredDemo = DEMO_IMAGES.filter(di => !existingIds.includes(di.id));
      return [...prev, ...filteredDemo];
    });
  };

  const loadDemoJSON = () => {
    setRawMetaText(DEMO_JSON_SOURCE);
    setMetaSourceType('JSON');
    onTriggerAutoParse(DEMO_JSON_SOURCE, 'JSON');
  };

  const loadDemoXML = () => {
    setRawMetaText(DEMO_XML_SOURCE);
    setMetaSourceType('XML');
    onTriggerAutoParse(DEMO_XML_SOURCE, 'XML');
  };

  const removeFile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFiles(prev => prev.filter(f => f.id !== id));
    if (selectedFileId === id) {
      const remaining = files.filter(f => f.id !== id);
      setSelectedFileId(remaining.length > 0 ? remaining[0].id : '');
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => prev.filter(i => i.id !== id));
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusIcon = (status: WorkingFile['status']) => {
    switch (status) {
      case 'queued':
        return <Clock className="w-3.5 h-3.5 text-amber-500" />;
      case 'processing':
        return <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin" />;
      case 'complete':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />;
      case 'error':
        return <AlertCircle className="w-3.5 h-3.5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: WorkingFile['status']) => {
    const styles = {
      idle: 'bg-slate-100 text-slate-500',
      queued: 'bg-amber-100 text-amber-700',
      processing: 'bg-blue-100 text-blue-700',
      complete: 'bg-emerald-100 text-emerald-700',
      error: 'bg-red-100 text-red-700'
    };
    return styles[status] || styles.idle;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* COLUMN 1: MP4 FILES */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">1. MP4 Working Files</h3>
              <p className="text-xs text-slate-500">Target media files for tag injection</p>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">
            {files.length} loaded
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="file"
            ref={mp4InputRef}
            onChange={handleMP4Upload}
            multiple
            accept="video/mp4,video/m4v,audio/mp4,audio/m4a"
            className="hidden"
          />
          <button
            onClick={() => mp4InputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload MP4s
          </button>
          <button
            onClick={loadDemoFiles}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
            title="Load fully pre-populated example files"
          >
            <Plus className="w-3.5 h-3.5" />
            Demo Setup
          </button>
        </div>

        {/* File List */}
        <div className="flex-1 overflow-y-auto max-h-64 space-y-2 pr-1">
          {files.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center my-4">
              <Film className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-medium text-slate-600">No MP4 files added yet</p>
              <p className="text-xs text-slate-400 mt-1">Upload your files or click Demo Setup above.</p>
            </div>
          ) : (
            files.map(f => {
              const isSelected = f.id === selectedFileId;
              const titleTag = f.tags.title || 'Untitled';
              return (
                <div
                  key={f.id}
                  onClick={() => setSelectedFileId(f.id)}
                  className={`group p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/50 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-slate-800 truncate block">
                          {f.name}
                        </span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                        <span>{formatBytes(f.size)}</span>
                        <span>•</span>
                        <span className="text-indigo-600 font-medium truncate max-w-[100px]" title="Title Tag">
                          🏷️ {titleTag}
                        </span>
                      </div>
                      
                      {/* Status and Progress */}
                      {f.status !== 'idle' && (
                        <div className="mt-1.5">
                          <div className="flex items-center gap-1.5">
                            {getStatusIcon(f.status)}
                            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${getStatusBadge(f.status)}`}>
                              {f.status === 'processing' ? `Processing ${f.progress}%` : f.status}
                            </span>
                          </div>
                          {f.status === 'processing' && (
                            <div className="mt-1 h-1 bg-slate-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-blue-500 transition-all duration-300"
                                style={{ width: `${f.progress}%` }}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={(e) => removeFile(f.id, e)}
                      className="p-1 text-slate-400 hover:text-red-500 hover:bg-slate-100 rounded transition-colors"
                      title="Remove file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Select any file to view/edit its tags below.</span>
        </div>
      </div>

      {/* COLUMN 2: METADATA SOURCE (JSON / XML) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">2. Parse JSON/XML</h3>
              <p className="text-xs text-slate-500">Extracts fields for auto mapping</p>
            </div>
          </div>
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
            metaSourceType !== 'None' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
          }`}>
            {metaSourceType === 'None' ? 'No Source' : `${metaSourceType} Active`}
          </span>
        </div>

        {/* Upload & Demo trigger */}
        <div className="flex flex-wrap gap-2 mb-3">
          <input
            type="file"
            ref={metaInputRef}
            onChange={handleMetaFileUpload}
            accept=".json,.xml,application/json,text/xml"
            className="hidden"
          />
          <button
            onClick={() => metaInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload File
          </button>

          <button
            onClick={loadDemoJSON}
            className="inline-flex items-center justify-center px-2 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-[11px] font-medium rounded-lg transition-colors cursor-pointer"
            title="Load sample JSON template"
          >
            {`{}`} Demo JSON
          </button>

          <button
            onClick={loadDemoXML}
            className="inline-flex items-center justify-center px-2 py-2 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-[11px] font-medium rounded-lg transition-colors cursor-pointer"
            title="Load sample XML template"
          >
            {`</>`} Demo XML
          </button>
        </div>

        {/* Text Area Input */}
        <div className="flex-1 flex flex-col">
          <label className="text-[11px] font-medium text-slate-500 mb-1 block">
            Raw Content (Paste or load above):
          </label>
          <textarea
            value={rawMetaText}
            onChange={(e) => {
              const text = e.target.value;
              setRawMetaText(text);
              let type: 'JSON' | 'XML' = 'JSON';
              if (text.trim().startsWith('<')) type = 'XML';
              setMetaSourceType(text.trim() ? type : 'None');
            }}
            placeholder="Paste raw JSON or XML metadata here..."
            className="flex-1 w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white h-40"
          />
        </div>

        <div className="mt-3 pt-2 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            {rawMetaText.trim() ? `${rawMetaText.length} chars loaded` : 'Awaiting input'}
          </span>
          <button
            onClick={() => onTriggerAutoParse(rawMetaText, metaSourceType !== 'None' ? metaSourceType : 'JSON')}
            disabled={!rawMetaText.trim()}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
          >
            ⚡ Parse Fields
          </button>
        </div>
      </div>

      {/* COLUMN 3: WORKING FOLDER IMAGES */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">3. Folder Cover Art</h3>
              <p className="text-xs text-slate-500">Images from local working directory</p>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">
            {images.length} available
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 mb-3">
          <input
            type="file"
            ref={imageInputRef}
            onChange={handleImageUpload}
            multiple
            accept="image/*"
            className="hidden"
          />
          <button
            onClick={() => imageInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Add Cover Images
          </button>
          <button
            onClick={loadDemoImages}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Stock Posters
          </button>
        </div>

        {/* Image Grid */}
        <div className="flex-1 overflow-y-auto max-h-64 pr-1">
          {images.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-6 text-center my-4">
              <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-medium text-slate-600">No cover art imported</p>
              <p className="text-xs text-slate-400 mt-1">Upload files or click Stock Posters to test artwork embedding.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {images.map(img => (
                <div key={img.id} className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                  <img
                    src={img.url}
                    alt={img.name}
                    className="w-full h-24 object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-1.5 pt-4">
                    <p className="text-[10px] font-mono text-white truncate font-medium" title={img.name}>
                      {img.name}
                    </p>
                  </div>
                  <button
                    onClick={() => removeImage(img.id)}
                    className="absolute top-1 right-1 p-1 bg-black/60 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete image"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
          💡 Set the cover artwork inside the Tag Form below by matching filenames.
        </div>
      </div>
    </div>
  );
};
