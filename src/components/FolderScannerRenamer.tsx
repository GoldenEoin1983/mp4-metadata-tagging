import React, { useState, useRef, useTransition } from 'react';
import { WorkingFolder, WorkingFile, WorkingImage, AuxiliaryFile, MP4Tags } from '../types/tags';
import { createEmptyMP4Tags, DEMO_IMAGES } from '../utils/tagOptions';
import { parseXMLToObject, flattenExtractedFields, autoSuggestMapping, applyMappedFieldsToTags } from '../utils/parsers';
import { applyRenamingTemplate, DEMO_RENAMING_TEMPLATES } from '../utils/renaming';
import { FolderGit2, FolderOpen, ArrowRight, Sparkles, Check, Download, Layers, RefreshCw, Film, FileCode, Image as ImageIcon, Code, ShieldAlert } from 'lucide-react';

interface FolderScannerRenamerProps {
  onPushToWorkspace: (files: WorkingFile[], images: WorkingImage[]) => void;
}

export const FolderScannerRenamer: React.FC<FolderScannerRenamerProps> = ({ onPushToWorkspace }) => {
  const [folders, setFolders] = useState<WorkingFolder[]>([]);
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState<number>(0);
  const [customFolderTemplate, setCustomFolderTemplate] = useState<string>('<metadata.TITLE> (<md.YEAR>)');
  const [customFileTemplate, setCustomFileTemplate] = useState<string>('<metadata.TITLE> (<md.YEAR>)');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [isScanning, startTransition] = useTransition();
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Character cap state variables
  const [folderCharCap, setFolderCharCap] = useState<number>(60);
  const [fileCharCap, setFileCharCap] = useState<number>(60);

  // Tag importance mapping (true = less important / drop if name won't fit, false = high importance / keep)
  const [tagImportance, setTagImportance] = useState<Record<string, boolean>>({
    genre: true,
    artist: true,
    album: true,
    releasetime: true,
    date: false,
    year: false,
    title: false
  });

  const dirInputRef = useRef<HTMLInputElement>(null);

  const handleTemplateSelect = (idx: number) => {
    setSelectedTemplateIndex(idx);
    setIsCustomMode(false);
    const tmpl = DEMO_RENAMING_TEMPLATES[idx];
    if (tmpl) {
      setCustomFolderTemplate(tmpl.folderTemplate);
      setCustomFileTemplate(tmpl.fileTemplate);
    }
  };

  const toggleTagImportance = (tagKey: string) => {
    setTagImportance(prev => ({
      ...prev,
      [tagKey]: !prev[tagKey]
    }));
  };

  // Compile list of low priority tag fields in priority order (first to drop if name exceeds limit)
  const getLowPriorityFields = (): string[] => {
    return Object.entries(tagImportance)
      .filter(([_, isLow]) => isLow)
      .map(([tagKey]) => tagKey);
  };

  const handleDirectoryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = e.target.files ? Array.from(e.target.files) : [];
    if (rawFiles.length === 0) return;

    startTransition(async () => {
      // Group files by relative directory path
      const folderGroups: Record<string, {
        mp4s: File[];
        metas: File[];
        imgs: File[];
        aux: File[];
      }> = {};

      for (const f of rawFiles) {
        // webkitRelativePath is e.g. "MyMovieFolder/movie.mp4"
        const pathParts = f.webkitRelativePath ? f.webkitRelativePath.split('/') : [f.name];
        const folderName = pathParts.length > 1 ? pathParts[0] : 'Root Folder';

        if (!folderGroups[folderName]) {
          folderGroups[folderName] = { mp4s: [], metas: [], imgs: [], aux: [] };
        }

        const ext = f.name.toLowerCase().slice((f.name.lastIndexOf('.') - 1 >>> 0) + 2);
        if (['mp4', 'm4v', 'm4a'].includes(ext)) {
          folderGroups[folderName].mp4s.push(f);
        } else if (['json', 'xml'].includes(ext)) {
          folderGroups[folderName].metas.push(f);
        } else if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
          folderGroups[folderName].imgs.push(f);
        } else {
          folderGroups[folderName].aux.push(f);
        }
      }

      // Process each folder group
      const newWorkingFolders: WorkingFolder[] = [];

      for (const [folderName, group] of Object.entries(folderGroups)) {
        const folderId = 'fld-' + Math.random().toString(36).substr(2, 6);
        let tags: MP4Tags = createEmptyMP4Tags();
        let parsedMetaRecord: Record<string, any> = {};

        // 1. If meta file exists, read and parse it
        if (group.metas.length > 0) {
          const metaF = group.metas[0];
          try {
            const text = await metaF.text();
            let rawParsed: any = null;
            if (metaF.name.toLowerCase().endsWith('.json')) {
              rawParsed = JSON.parse(text);
            } else {
              rawParsed = parseXMLToObject(text);
            }
            parsedMetaRecord = flattenExtractedFields(rawParsed);
            const suggestions = autoSuggestMapping(Object.keys(parsedMetaRecord));
            tags = applyMappedFieldsToTags(tags, parsedMetaRecord, suggestions.map(s => ({ sourceKey: s.sourceKey, targetTag: s.targetTag })));
          } catch (err) {
            console.error('Error parsing folder meta file', metaF.name, err);
          }
        }

        // 2. Process images & bind front/back cover
        const workingImages: WorkingImage[] = group.imgs.map(img => ({
          id: 'img-' + Math.random().toString(36).substr(2, 6),
          name: img.name,
          relativePath: img.webkitRelativePath || img.name,
          folderName,
          folderId,
          url: URL.createObjectURL(img),
          fileObj: img
        }));

        if (workingImages.length > 0) {
          const frontMatch = workingImages.find(i => /front|cover|poster/i.test(i.name));
          const backMatch = workingImages.find(i => /back/i.test(i.name));
          
          tags.frontCoverImage = frontMatch ? frontMatch.name : workingImages[0].name;
          if (backMatch) {
            tags.backCoverImage = backMatch.name;
          } else if (workingImages.length > 1 && !frontMatch) {
            tags.backCoverImage = workingImages[1].name;
          }
        }

        // 3. Process MP4
        let mp4WorkingFile: WorkingFile | undefined = undefined;
        if (group.mp4s.length > 0) {
          const m = group.mp4s[0];
          if (!tags.title) {
            tags.title = m.name.replace(/\.[^/.]+$/, '');
          }
          mp4WorkingFile = {
            id: 'file-' + Math.random().toString(36).substr(2, 6),
            name: m.name,
            relativePath: m.webkitRelativePath || m.name,
            folderName,
            folderId,
            size: m.size,
            type: m.type || 'video/mp4',
            fileObj: m,
            tags,
            status: 'idle',
            progress: 0
          };
        }

        const auxWorkingFiles: AuxiliaryFile[] = group.aux.map(a => ({
          id: 'aux-' + Math.random().toString(36).substr(2, 6),
          name: a.name,
          relativePath: a.webkitRelativePath || a.name,
          folderName,
          folderId,
          size: a.size,
          type: a.type || 'application/octet-stream',
          fileObj: a
        }));

        newWorkingFolders.push({
          id: folderId,
          originalFolderName: folderName,
          mp4File: mp4WorkingFile,
          metaFile: group.metas.length > 0 ? {
            id: 'meta-' + Math.random().toString(36).substr(2, 6),
            name: group.metas[0].name,
            relativePath: group.metas[0].webkitRelativePath || group.metas[0].name,
            folderName,
            folderId,
            size: group.metas[0].size,
            type: group.metas[0].type || 'application/json',
            fileObj: group.metas[0]
          } : undefined,
          images: workingImages,
          auxFiles: auxWorkingFiles,
          parsedMetadata: parsedMetaRecord,
          tags
        });
      }

      setFolders(prev => [...prev, ...newWorkingFolders]);
      setSuccessMsg(`Successfully scanned and auto-paired ${newWorkingFolders.length} movie/media folders!`);
      setTimeout(() => setSuccessMsg(''), 5000);
    });
  };

  const loadDemoScannedFolders = () => {
    const demoTags1 = createEmptyMP4Tags();
    demoTags1.title = 'Inception Remastered Cinematic Special Edition';
    demoTags1.year = '2010';
    demoTags1.date = '2010-07-16';
    demoTags1.artist = ['Christopher Nolan', 'Hans Zimmer', 'Warner Bros Ensemble Orchestral Team'];
    demoTags1.genre = ['Sci-Fi', 'Action', 'Thriller', 'Mind-Bending Dreamscape'];
    demoTags1.album = 'Warner Bros Collection';
    demoTags1.frontCoverImage = 'inception_front.jpg';
    demoTags1.backCoverImage = 'inception_back.jpg';

    const demoTags2 = createEmptyMP4Tags();
    demoTags2.title = 'Interstellar Experience Full Space IMAX Cut';
    demoTags2.year = '2014';
    demoTags2.date = '2014-11-07';
    demoTags2.artist = ['Matthew McConaughey', 'Anne Hathaway', 'Hans Zimmer Organ Organist Group'];
    demoTags2.genre = ['Sci-Fi', 'Drama', 'Adventure', 'Astrophysics Wormhole Cinematic'];
    demoTags2.album = 'Paramount Sci-Fi';
    demoTags2.frontCoverImage = 'interstellar_poster.jpg';

    const demoFolders: WorkingFolder[] = [
      {
        id: 'demo-fld-1',
        originalFolderName: 'inception_raw_movie_rip_2010_cinematic_extreme_long_folder_name',
        mp4File: {
          id: 'demo-mp4-101',
          name: 'inception_vid_raw_cinematic_master_long_name_uncut.mp4',
          folderName: 'inception_raw_movie_rip_2010_cinematic_extreme_long_folder_name',
          size: 104857600,
          type: 'video/mp4',
          tags: demoTags1,
          status: 'idle',
          progress: 0
        },
        metaFile: {
          id: 'demo-meta-101',
          name: 'movie_meta.json',
          folderName: 'inception_raw_movie_rip_2010_cinematic_extreme_long_folder_name',
          size: 1250,
          type: 'application/json'
        },
        images: [
          { id: 'img-101', name: 'inception_front.jpg', url: DEMO_IMAGES[0].url, folderName: 'inception_raw_movie_rip_2010_cinematic_extreme_long_folder_name' },
          { id: 'img-102', name: 'inception_back.jpg', url: DEMO_IMAGES[1].url, folderName: 'inception_raw_movie_rip_2010_cinematic_extreme_long_folder_name' }
        ],
        auxFiles: [
          { id: 'sub-101', name: 'subtitles_en.srt', size: 45000, type: 'text/plain', folderName: 'inception_raw_movie_rip_2010_cinematic_extreme_long_folder_name' }
        ],
        tags: demoTags1
      },
      {
        id: 'demo-fld-2',
        originalFolderName: 'Interstellar_2014_UNTAGGED_cinematic_imax_rip_space_expedition',
        mp4File: {
          id: 'demo-mp4-102',
          name: 'interstellar_imax_space_odyssey_science_visuals.m4v',
          folderName: 'Interstellar_2014_UNTAGGED_cinematic_imax_rip_space_expedition',
          size: 250485760,
          type: 'video/mp4',
          tags: demoTags2,
          status: 'idle',
          progress: 0
        },
        metaFile: {
          id: 'demo-meta-102',
          name: 'metadata.xml',
          folderName: 'Interstellar_2014_UNTAGGED_cinematic_imax_rip_space_expedition',
          size: 2100,
          type: 'text/xml'
        },
        images: [
          { id: 'img-103', name: 'interstellar_poster.jpg', url: DEMO_IMAGES[2].url, folderName: 'Interstellar_2014_UNTAGGED_cinematic_imax_rip_space_expedition' }
        ],
        auxFiles: [],
        tags: demoTags2
      }
    ];

    setFolders(demoFolders);
    setSuccessMsg('Loaded 2 comprehensive demo movie folders successfully! Observe the long names and try the character cap.');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  const pushAllScannedToWorkspace = () => {
    if (folders.length === 0) return;
    const filesToPush: WorkingFile[] = [];
    const imagesToPush: WorkingImage[] = [];

    folders.forEach(f => {
      if (f.mp4File) {
        filesToPush.push(f.mp4File);
      }
      if (f.images && f.images.length > 0) {
        imagesToPush.push(...f.images);
      }
    });

    onPushToWorkspace(filesToPush, imagesToPush);
    setSuccessMsg('Pushed all scanned files and images directly to Studio Workspace & Queue!');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  const exportRenamingScript = (format: 'bat' | 'sh') => {
    if (folders.length === 0) return;

    const lines: string[] = [
      format === 'sh' ? '#!/usr/bin/env bash' : '@echo off',
      '# MP4 MetaMaster Pro - Automated Folder & File Renaming Script',
      '# Generated: ' + new Date().toISOString(),
      format === 'sh' ? 'set -e\n' : ''
    ];

    const lowPriority = getLowPriorityFields();

    folders.forEach(f => {
      const newFldName = applyRenamingTemplate(
        customFolderTemplate, 
        f.tags, 
        f.originalFolderName, 
        undefined, 
        folderCharCap, 
        lowPriority
      );
      lines.push(`# Processing Folder: ${f.originalFolderName} -> ${newFldName}`);
      
      // Rename MP4 file first inside original folder
      if (f.mp4File) {
        const origMp4 = f.mp4File.name;
        const ext = origMp4.slice((origMp4.lastIndexOf('.') - 1 >>> 0) + 2);
        const newMp4 = applyRenamingTemplate(
          customFileTemplate, 
          f.tags, 
          origMp4, 
          ext ? `.${ext}` : undefined, 
          fileCharCap, 
          lowPriority
        );
        if (origMp4 !== newMp4) {
          if (format === 'sh') {
            lines.push(`mv "${f.originalFolderName}/${origMp4}" "${f.originalFolderName}/${newMp4}"`);
          } else {
            lines.push(`rename "${f.originalFolderName}\\${origMp4}" "${newMp4}"`);
          }
        }
      }

      // Rename folder itself
      if (f.originalFolderName !== newFldName) {
        if (format === 'sh') {
          lines.push(`mv "${f.originalFolderName}" "${newFldName}"`);
        } else {
          lines.push(`rename "${f.originalFolderName}" "${newFldName}"`);
        }
      }
      lines.push('');
    });

    lines.push('echo "Folder and file renaming finished successfully!"');

    const scriptContent = lines.join('\n');
    const blob = new Blob([scriptContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rename_folders_batch.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearFolders = () => {
    setFolders([]);
  };

  const lowPriority = getLowPriorityFields();

  return (
    <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-xl border border-slate-800 shadow-2xl p-6 mt-8 overflow-hidden">
      
      {/* Top Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-xs uppercase tracking-wider mb-1">
            <FolderGit2 className="w-4 h-4 animate-pulse" />
            <span>Smart Automation: Auto-Scanner &amp; Folder Renaming Engine</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Smart Folder Scanner &amp; Batch Renaming Studio</h2>
          <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
            Point at a folder containing your movies to automatically load the MP4, JSON/XML metadata, and cover pictures. 
            Once loaded and tagged, preview and rename both the parent folder and MP4 files using flexible template syntax like <code className="bg-slate-800 px-1 py-0.5 rounded text-emerald-300">&lt;metadata.TITLE&gt; (&lt;md.YEAR&gt;)</code> or <code className="bg-slate-800 px-1 py-0.5 rounded text-emerald-300">&lt;metadata.ARTIST[1-4]&gt;</code>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            type="file"
            ref={dirInputRef}
            onChange={handleDirectoryUpload}
            /* Add directory upload attributes */
            {...({ webkitdirectory: "true", directory: "true", multiple: true } as any)}
            className="hidden"
          />
          
          <button
            onClick={() => dirInputRef.current?.click()}
            disabled={isScanning}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-xs rounded-lg shadow-md transition-colors cursor-pointer"
          >
            <FolderOpen className="w-4 h-4" />
            <span>Scan Movie Folder(s)</span>
          </button>

          <button
            onClick={loadDemoScannedFolders}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs rounded-lg border border-slate-700 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Demo Scan</span>
          </button>

          {folders.length > 0 && (
            <button
              onClick={clearFolders}
              className="p-2.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800 transition-colors"
              title="Clear scanned folders"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="mt-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 px-4 py-3 rounded-lg text-xs flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Renaming Configuration Panel */}
      <div className="mt-6 bg-slate-950/80 rounded-xl border border-slate-800 p-5 space-y-4">
        
        {/* Presets and Mode Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800/80 gap-3">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-slate-300">
            <Code className="w-4 h-4 text-emerald-400" />
            <span>Configure Renaming Template Rules</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400">Presets:</span>
            {DEMO_RENAMING_TEMPLATES.map((tmpl, idx) => (
              <button
                key={idx}
                onClick={() => handleTemplateSelect(idx)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                  !isCustomMode && selectedTemplateIndex === idx
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {tmpl.label}
              </button>
            ))}
            <button
              onClick={() => setIsCustomMode(true)}
              className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                isCustomMode
                  ? 'bg-purple-500 text-white font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              Custom Syntax...
            </button>
          </div>
        </div>

        {/* Input Templates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-indigo-300 block">
              1. Parent Folder Renaming Template:
            </label>
            <input
              type="text"
              value={customFolderTemplate}
              onChange={(e) => {
                setCustomFolderTemplate(e.target.value);
                setIsCustomMode(true);
              }}
              placeholder="<metadata.TITLE> (<md.YEAR>)"
              className="w-full p-2.5 bg-black/60 border border-slate-700 rounded-lg text-xs font-mono text-emerald-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <span className="text-[10px] text-slate-500 block leading-snug">
              Placeholders: <code className="text-slate-400">&lt;metadata.TITLE&gt;</code>, <code className="text-slate-400">&lt;md.YEAR&gt;</code>, <code className="text-slate-400">&lt;metadata.ARTIST[1-4]&gt;</code>, <code className="text-slate-400">&lt;md.GENRE&gt;</code>, <code className="text-slate-400">&lt;md.DATE&gt;</code>, <code className="text-slate-400">&lt;md.ALBUM&gt;</code>
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-purple-300 block">
              2. MP4 Video Filename Renaming Template:
            </label>
            <input
              type="text"
              value={customFileTemplate}
              onChange={(e) => {
                setCustomFileTemplate(e.target.value);
                setIsCustomMode(true);
              }}
              placeholder="<metadata.TITLE>"
              className="w-full p-2.5 bg-black/60 border border-slate-700 rounded-lg text-xs font-mono text-purple-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <span className="text-[10px] text-slate-500 block leading-snug">
              Automatically maintains original file extension (.mp4 / .m4v / .m4a).
            </span>
          </div>
        </div>

        {/* Character Cap & Tag Importance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800/80">
          
          {/* Character Limits */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-300 block uppercase tracking-wider">
              📏 Character Cap Options:
            </span>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Max Folder Name Length:</span>
                <span className="font-mono text-emerald-400 font-bold bg-slate-900 px-2 py-0.5 rounded">{folderCharCap} chars</span>
              </div>
              <input
                type="range"
                min="10"
                max="200"
                value={folderCharCap}
                onChange={(e) => setFolderCharCap(parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Max MP4 Filename Length:</span>
                <span className="font-mono text-purple-400 font-bold bg-slate-900 px-2 py-0.5 rounded">{fileCharCap} chars</span>
              </div>
              <input
                type="range"
                min="10"
                max="200"
                value={fileCharCap}
                onChange={(e) => setFileCharCap(parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
            <span className="text-[10px] text-slate-500 block">
              Names longer than these caps will automatically drop selected less important tags. If still too long, a hard truncation is applied.
            </span>
          </div>

          {/* Tag Importance */}
          <div className="space-y-2.5">
            <span className="text-xs font-bold text-slate-300 block uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              <span>Flag Tag Importance (Drop order if they won't fit):</span>
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {Object.keys(tagImportance).map(tagKey => {
                const isLessImportant = tagImportance[tagKey];
                return (
                  <button
                    key={tagKey}
                    onClick={() => toggleTagImportance(tagKey)}
                    className={`p-2 rounded text-left transition-colors flex items-center gap-2 cursor-pointer border ${
                      isLessImportant
                        ? 'bg-amber-950/20 border-amber-500/30 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isLessImportant}
                      readOnly
                      className="rounded text-amber-600 focus:ring-amber-500 w-3.5 h-3.5 pointer-events-none"
                    />
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono block truncate font-bold uppercase">{tagKey}</span>
                      <span className="text-[9px] text-slate-500 block truncate">
                        {isLessImportant ? 'Drop first' : 'Keep'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <span className="text-[10px] text-slate-500 block leading-tight">
              <b>Checked fields</b> are dropped sequentially from templates if the name exceeds the character cap. <b>Unchecked fields</b> are preserved as highly important.
            </span>
          </div>

        </div>

      </div>

      {/* Scanned Folders & Live Preview Table */}
      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Scanned Folder Packages &amp; Renaming Map ({folders.length} items)</span>
          </h3>
          <span className="text-xs text-slate-400 italic">
            Live preview reflects parsed JSON/XML data &amp; current templates
          </span>
        </div>

        {folders.length === 0 ? (
          <div className="text-center py-16 bg-slate-950/40 border-2 border-dashed border-slate-800 rounded-xl">
            <FolderOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-400">No movie directories scanned yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Click "Scan Movie Folder(s)" or "Demo Scan" above to analyze directory trees, auto-pair metadata, and test dynamic batch renaming.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {folders.map((fld, idx) => {
              const newFolderName = applyRenamingTemplate(
                customFolderTemplate, 
                fld.tags, 
                fld.originalFolderName, 
                undefined, 
                folderCharCap, 
                lowPriority
              );
              const origMp4 = fld.mp4File?.name || '';
              const origExt = origMp4 ? origMp4.slice((origMp4.lastIndexOf('.') - 1 >>> 0) + 2) : '';
              const newMp4Name = fld.mp4File 
                ? applyRenamingTemplate(
                    customFileTemplate, 
                    fld.tags, 
                    origMp4, 
                    origExt ? `.${origExt}` : undefined, 
                    fileCharCap, 
                    lowPriority
                  ) 
                : '';

              const isFolderRenamed = fld.originalFolderName !== newFolderName;
              const isFileRenamed = fld.mp4File && origMp4 !== newMp4Name;

              return (
                <div key={fld.id} className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 hover:border-slate-700 transition-all">
                  {/* Folder Row Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800 font-mono text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-indigo-900/60 text-indigo-300 rounded font-bold text-[10px]">
                        FOLDER #{idx + 1}
                      </span>
                      <span className="text-slate-400 line-through truncate max-w-[150px] sm:max-w-xs block" title={fld.originalFolderName}>
                        {fld.originalFolderName}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className={`font-bold truncate max-w-[200px] sm:max-w-md block ${
                        isFolderRenamed 
                          ? 'text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-500/30 font-bold' 
                          : 'text-slate-200'
                      }`} title={newFolderName}>
                        📁 {newFolderName}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono shrink-0">({newFolderName.length} ch)</span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] font-sans text-slate-400">
                      <span>🏷️ Title Tag: <b className="text-white">{fld.tags.title || 'None'}</b></span>
                      <span>📅 Year: <b className="text-amber-400">{fld.tags.year || 'N/A'}</b></span>
                    </div>
                  </div>

                  {/* Folder Contents Breakdown */}
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    {/* MP4 Item */}
                    <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 flex items-start gap-2">
                      <Film className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1 font-mono text-[11px]">
                        <span className="text-slate-500 block text-[10px] uppercase font-sans font-bold">Auto-Loaded MP4:</span>
                        <span className="text-slate-400 truncate block animate-pulse" title={origMp4}>{origMp4 || 'No MP4 found'}</span>
                        {fld.mp4File && (
                          <div className="mt-1 pt-1 border-t border-slate-800 text-purple-300 flex items-center gap-1">
                            <span className="text-[10px] shrink-0">Rename →</span>
                            <span className={`font-bold truncate max-w-[150px] ${
                              isFileRenamed ? 'text-purple-400 bg-purple-950/30 px-1 rounded border border-purple-500/20' : 'text-slate-400'
                            }`} title={newMp4Name}>
                              {newMp4Name}
                            </span>
                            <span className="text-[9px] text-slate-500 shrink-0">({newMp4Name.length} ch)</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Metadata Source */}
                    <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 flex items-start gap-2">
                      <FileCode className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1 font-mono text-[11px]">
                        <span className="text-slate-500 block text-[10px] uppercase font-sans font-bold">Auto-Parsed JSON/XML:</span>
                        {fld.metaFile ? (
                          <>
                            <span className="text-emerald-400 truncate block" title={fld.metaFile.name}>✓ {fld.metaFile.name}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">
                              Extracted {Object.keys(fld.parsedMetadata || {}).length} tag attributes
                            </span>
                          </>
                        ) : (
                          <span className="text-slate-500 italic block">No JSON/XML in folder</span>
                        )}
                      </div>
                    </div>

                    {/* Auto-Paired Images */}
                    <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 flex items-start gap-2">
                      <ImageIcon className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="min-w-0 flex-1 font-mono text-[11px]">
                        <span className="text-slate-500 block text-[10px] uppercase font-sans font-bold">Auto-Paired Pictures ({fld.images.length}):</span>
                        {fld.images.length > 0 ? (
                          <div className="space-y-0.5">
                            <span className="text-amber-300 truncate block" title={fld.tags.frontCoverImage}>Front: {fld.tags.frontCoverImage || 'None'}</span>
                            {fld.tags.backCoverImage && (
                              <span className="text-purple-300 truncate block" title={fld.tags.backCoverImage}>Back: {fld.tags.backCoverImage}</span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic block">No pictures found</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Action Hub */}
      {folders.length > 0 && (
        <div className="mt-6 pt-5 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-400">
            <span>Ready to inject tags &amp; rename {folders.length} folder structures across your disk.</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
            <button
              onClick={pushAllScannedToWorkspace}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg shadow-md transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Push All to Studio Workspace &amp; Queue</span>
            </button>

            <button
              onClick={() => exportRenamingScript('bat')}
              className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-mono font-medium text-xs rounded-lg border border-indigo-500/30 transition-colors cursor-pointer flex items-center gap-1.5"
              title="Download Windows renaming batch script"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Renaming .bat</span>
            </button>

            <button
              onClick={() => exportRenamingScript('sh')}
              className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-emerald-300 font-mono font-medium text-xs rounded-lg border border-emerald-500/30 transition-colors cursor-pointer flex items-center gap-1.5"
              title="Download Linux/macOS renaming shell script"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Renaming .sh</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
