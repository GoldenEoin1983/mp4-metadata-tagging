import { useState, useEffect, useTransition } from 'react';
import { WorkingFile, WorkingImage } from './types/tags';
import { DEMO_MP4_FILES, DEMO_IMAGES, DEMO_JSON_SOURCE } from './utils/tagOptions';
import { flattenExtractedFields, parseXMLToObject } from './utils/parsers';
import { FileWorkspace } from './components/FileWorkspace';
import { ParserMapper } from './components/ParserMapper';
import { ExhaustiveTagEditor } from './components/ExhaustiveTagEditor';
import { FolderScannerRenamer } from './components/FolderScannerRenamer';
import { TagQueue } from './components/TagQueue';
import { MultiToolExporter } from './components/MultiToolExporter';
import { Film, Sparkles, Sliders, ShieldAlert, Zap, FolderOpen, Layers } from 'lucide-react';

export default function App() {
  // Application master states
  const [files, setFiles] = useState<WorkingFile[]>(DEMO_MP4_FILES);
  const [selectedFileId, setSelectedFileId] = useState<string>(DEMO_MP4_FILES[0]?.id || '');
  const [images, setImages] = useState<WorkingImage[]>(DEMO_IMAGES);
  const [studioMode, setStudioMode] = useState<'folders' | 'files'>('folders');
  
  // Metadata source state
  const [rawMetaText, setRawMetaText] = useState<string>(DEMO_JSON_SOURCE);
  const [metaSourceType, setMetaSourceType] = useState<'JSON' | 'XML' | 'None'>('JSON');
  const [extractedFields, setExtractedFields] = useState<Record<string, any>>({});
  const [parseError, setParseError] = useState<string>('');
  const [isPending, startTransition] = useTransition();

  // Trigger auto parse on initial mount for demo text
  useEffect(() => {
    handleTriggerAutoParse(DEMO_JSON_SOURCE, 'JSON');
  }, []);

  // Ensure selectedFileId is always valid if files change
  useEffect(() => {
    if (files.length > 0 && !files.some(f => f.id === selectedFileId)) {
      setSelectedFileId(files[0].id);
    }
  }, [files, selectedFileId]);

  const handleTriggerAutoParse = (text: string, type: 'JSON' | 'XML') => {
    if (!text.trim()) {
      setExtractedFields({});
      setParseError('');
      return;
    }

    startTransition(() => {
      try {
        setParseError('');
        let parsedObj: any = null;

        if (type === 'JSON') {
          parsedObj = JSON.parse(text.trim());
        } else {
          parsedObj = parseXMLToObject(text);
        }

        const flattened = flattenExtractedFields(parsedObj);
        setExtractedFields(flattened);
      } catch (err: any) {
        setParseError(`Failed to parse ${type}: ${err.message || String(err)}`);
        setExtractedFields({});
      }
    });
  };

  const handlePushFromFolders = (newFiles: WorkingFile[], newImages: WorkingImage[]) => {
    setFiles(prev => {
      const existingIds = prev.map(f => f.id);
      const uniqueFiles = newFiles.filter(f => !existingIds.includes(f.id));
      const next = [...prev, ...uniqueFiles];
      if (!selectedFileId && next.length > 0) {
        setSelectedFileId(next[0].id);
      }
      return next;
    });

    setImages(prev => {
      const existingUrls = prev.map(i => i.url);
      const uniqueImages = newImages.filter(i => !existingUrls.includes(i.url));
      return [...prev, ...uniqueImages];
    });

    // Switch to files studio mode to inspect pushed files
    setStudioMode('files');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-16">
      
      {/* Top Header Navigation bar */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-indigo-500 to-emerald-400 p-2 rounded-xl text-white shadow-inner">
              <Film className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight flex items-center gap-2">
                <span>MP4 MetaMaster Pro</span>
                <span className="bg-indigo-500/30 text-indigo-300 text-[10px] font-mono px-2 py-0.5 rounded-full border border-indigo-500/40">
                  v4.5 Smart Studio
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Smart Folder Scanner • Template Renaming • Dual Covers • Multi-Thread Queue
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <div className="hidden lg:flex items-center gap-4 text-slate-400 mr-2 text-[11px]">
              <span><b>Files:</b> {files.length}</span>
              <span><b>Posters:</b> {images.length}</span>
              <span><b>Source:</b> {metaSourceType}</span>
            </div>

            <a
              href="#tag-queue"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-xs"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Queue</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        
        {/* APP REQUIREMENT INTRODUCTORY BANNER */}
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Smart Movie Hierarchy Automation</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Point at Movie Folders to Auto-Load MP4/JSON/XML/Pictures &amp; Batch Rename
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed max-w-4xl">
              Each movie can be uploaded inside its own folder. The app automatically scans the directory, loads the MP4, parses any JSON or XML metadata file found, and assigns picture files as Front and Back covers. Once tagged, you can apply custom renaming templates like <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-mono">&lt;metadata.TITLE&gt; (&lt;md.YEAR&gt;)</code> to both folder structures and files on disk!
            </p>
          </div>

          <div className="bg-amber-50 p-3.5 rounded-lg border border-amber-200 shrink-0 text-left w-full md:w-auto">
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-1">
              ★ 13 Core Required Tags Focus
            </span>
            <div className="text-[10px] text-amber-900 font-mono grid grid-cols-2 gap-x-3 gap-y-0.5">
              <div>YEAR → ©day</div>
              <div>WWW → ©url</div>
              <div>TITLE → ©nam</div>
              <div>RELEASETIME → Custom</div>
              <div>PODCASTDESC → desc</div>
              <div>GENRE → ©gen (Multi)</div>
              <div>DESCRIPTION → ldesc</div>
              <div>DATE → ©day</div>
              <div>COPYRIGHT → ©cpy</div>
              <div>CONDUCTOR → Custom</div>
              <div>COMPOSER → ©wrt</div>
              <div>ARTIST → ©ART (Multi)</div>
              <div>ALBUM → ©alb</div>
            </div>
          </div>
        </div>

        {/* WORKFLOW MODE TOGGLE BAR */}
        <div className="flex items-center justify-center">
          <div className="bg-slate-200 p-1.5 rounded-xl flex items-center gap-2 shadow-inner">
            <button
              onClick={() => setStudioMode('folders')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                studioMode === 'folders'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              <span>1. Smart Folder Scanner &amp; Batch Renamer</span>
            </button>

            <button
              onClick={() => setStudioMode('files')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                studioMode === 'files'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>2. Detailed File Studio Workspace &amp; Queue</span>
            </button>
          </div>
        </div>

        {/* MODE 1: SMART FOLDERS SCANNER */}
        <div className={studioMode !== 'folders' ? 'hidden' : 'block animate-fade-in'}>
          <FolderScannerRenamer onPushToWorkspace={handlePushFromFolders} />
        </div>

        {/* MODE 2: DETAILED FILES STUDIO WORKSPACE */}
        <div className={studioMode !== 'files' ? 'hidden' : 'block space-y-8 animate-fade-in'}>
          {/* STEP 1: FILE WORKSPACE & DIRECTORY DROPZONES */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sliders className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Studio Workspace Assets Dropzone &amp; Parsers
              </h2>
            </div>

            <FileWorkspace
              files={files}
              setFiles={setFiles}
              selectedFileId={selectedFileId}
              setSelectedFileId={setSelectedFileId}
              images={images}
              setImages={setImages}
              rawMetaText={rawMetaText}
              setRawMetaText={setRawMetaText}
              metaSourceType={metaSourceType}
              setMetaSourceType={setMetaSourceType}
              onTriggerAutoParse={handleTriggerAutoParse}
            />
          </div>

          {/* PARSING ERROR BANNER */}
          {parseError && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl shadow-xs flex items-center gap-3 text-red-800 animate-fade-in">
              <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
              <div className="text-xs">
                <span className="font-bold block">Source Content Analysis Malformed</span>
                <span className="font-mono">{parseError}</span>
              </div>
            </div>
          )}

          {/* STEP 2: AUTO-PARSER & FIELD MAPPING ENGINE */}
          {isPending ? (
            <div className="bg-slate-900 text-slate-400 p-8 rounded-xl text-center text-xs animate-pulse">
              ⚡ Analyzing metadata payload schema...
            </div>
          ) : (
            <ParserMapper
              extractedFields={extractedFields}
              files={files}
              setFiles={setFiles}
              selectedFileId={selectedFileId}
            />
          )}

          {/* STEP 3: EXHAUSTIVE TAG CORRECTION INTERFACE */}
          <div>
            <div className="flex items-center justify-between mb-3 mt-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                  Exhaustive Tag Form &amp; Corrections
                </h2>
              </div>
              <span className="text-xs text-slate-500 italic hidden sm:block">
                "Fill in fields myself - or make corrections"
              </span>
            </div>

            <ExhaustiveTagEditor
              files={files}
              setFiles={setFiles}
              selectedFileId={selectedFileId}
              images={images}
            />
          </div>
        </div>

        {/* STEP 4: MULTI-THREADED TAG QUEUE (ALWAYS VISIBLE SO USER CAN MONITOR PROGRESS) */}
        <div id="tag-queue">
          <div className="flex items-center justify-between mb-3 mt-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Multi-Threaded Processing Queue
              </h2>
            </div>
            <span className="text-xs text-slate-500 italic hidden sm:block">
              "Progress bar for tagging • Queue next while processing"
            </span>
          </div>

          <TagQueue
            files={files}
            setFiles={setFiles}
          />
        </div>

        {/* STEP 5: MULTI-TOOL EXPORT & TAG EXECUTION HUB */}
        <div id="multi-tool-hub">
          <div className="flex items-center justify-between mb-3 mt-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-600" />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                Multi-Tool Command Generation
              </h2>
            </div>
            <span className="text-xs text-slate-500 italic hidden sm:block">
              "Use more than one tool for the tagging if necessary"
            </span>
          </div>

          <MultiToolExporter
            files={files}
            selectedFileId={selectedFileId}
          />
        </div>

        {/* FOOTER */}
        <footer className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs text-center space-y-3">
          <p className="text-xs font-semibold text-slate-700">
            MP4 MetaMaster Pro • Client-Side Processing Utility
          </p>
          <div className="max-w-3xl mx-auto text-[11px] text-slate-500 leading-relaxed space-y-1">
            <p>
              All uploaded MP4 files, scanned folders, parsed JSON/XML data, and loaded pictures remain securely processed in your local memory sandbox.
            </p>
            <p>
              Generated batch scripts work with AtomicParsley, FFmpeg, ExifTool, and MP4Box when installed in your path.
            </p>
          </div>
          <div className="pt-2 text-[10px] text-slate-400 font-mono">
            Tags: YEAR ©day • WWW ©url • TITLE ©nam • RELEASETIME • PODCASTDESC • GENRE ©gen • DESCRIPTION ldesc • DATE ©day • COPYRIGHT ©cpy • CONDUCTOR • COMPOSER ©wrt • ARTIST ©ART • ALBUM ©alb
          </div>
        </footer>

      </main>
    </div>
  );
}
