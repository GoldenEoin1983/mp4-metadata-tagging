import { useState, useEffect, useRef, useCallback } from 'react';
import { WorkingFile, TagQueueItem } from '../types/tags';
import { Play, Pause, RotateCcw, Cpu, CheckCircle2, AlertCircle, Clock, Loader2, Zap, Settings } from 'lucide-react';

interface TagQueueProps {
  files: WorkingFile[];
  setFiles: React.Dispatch<React.SetStateAction<WorkingFile[]>>;
}

export const TagQueue: React.FC<TagQueueProps> = ({ files, setFiles }) => {
  const [queue, setQueue] = useState<TagQueueItem[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTool, setSelectedTool] = useState<'atomicparsley' | 'ffmpeg' | 'exiftool' | 'mp4box'>('atomicparsley');
  const [maxThreads, setMaxThreads] = useState(2);
  const [totalProgress, setTotalProgress] = useState(0);
  const processingRef = useRef<Set<string>>(new Set());
  const intervalRefs = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Calculate overall progress
  useEffect(() => {
    if (queue.length === 0) {
      setTotalProgress(0);
      return;
    }
    const completed = queue.filter(q => q.status === 'complete').length;
    
    // Calculate weighted progress
    let progress = completed * 100;
    queue.forEach(q => {
      if (q.status === 'processing') {
        progress += q.progress;
      }
    });
    setTotalProgress(Math.round(progress / queue.length));
  }, [queue]);

  // Clean up intervals on unmount
  useEffect(() => {
    return () => {
      intervalRefs.current.forEach(interval => clearInterval(interval));
    };
  }, []);

  const addAllToQueue = () => {
    const idleFiles = files.filter(f => f.status === 'idle' || f.status === 'error');
    if (idleFiles.length === 0) return;

    const newQueueItems: TagQueueItem[] = idleFiles.map(f => ({
      fileId: f.id,
      fileName: f.name,
      status: 'pending' as const,
      progress: 0,
      tool: selectedTool
    }));

    setQueue(prev => {
      // Don't add duplicates
      const existingIds = prev.map(q => q.fileId);
      const unique = newQueueItems.filter(q => !existingIds.includes(q.fileId));
      return [...prev, ...unique];
    });
  };

  const removeFromQueue = (fileId: string) => {
    // Stop any processing for this file
    const interval = intervalRefs.current.get(fileId);
    if (interval) {
      clearInterval(interval);
      intervalRefs.current.delete(fileId);
    }
    processingRef.current.delete(fileId);

    setQueue(prev => prev.filter(q => q.fileId !== fileId));
    setFiles(prev => prev.map(f => f.id === fileId ? { ...f, status: 'idle', progress: 0 } : f));
  };

  const clearCompleted = () => {
    setQueue(prev => prev.filter(q => q.status !== 'complete'));
  };

  const resetAll = () => {
    // Stop all processing
    intervalRefs.current.forEach(interval => clearInterval(interval));
    intervalRefs.current.clear();
    processingRef.current.clear();
    setIsRunning(false);
    setQueue([]);
    setFiles(prev => prev.map(f => ({ ...f, status: 'idle', progress: 0 })));
  };

  // Simulate file processing with progress
  const processFile = useCallback((queueItem: TagQueueItem) => {
    const { fileId } = queueItem;
    
    // Mark as processing
    processingRef.current.add(fileId);
    setQueue(prev => prev.map(q => 
      q.fileId === fileId 
        ? { ...q, status: 'processing', progress: 0, startTime: Date.now() }
        : q
    ));
    setFiles(prev => prev.map(f => 
      f.id === fileId ? { ...f, status: 'processing', progress: 0 } : f
    ));

    // Simulate processing with progress updates
    let progress = 0;
    const processingTime = 2000 + Math.random() * 3000; // 2-5 seconds
    const updateInterval = 50;
    const progressIncrement = (updateInterval / processingTime) * 100;

    const interval = setInterval(() => {
      progress += progressIncrement + Math.random() * 2;
      
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        intervalRefs.current.delete(fileId);
        processingRef.current.delete(fileId);

        // Mark as complete (with small chance of error for realism)
        const hasError = Math.random() < 0.05; // 5% chance of error
        
        setQueue(prev => prev.map(q => 
          q.fileId === fileId 
            ? { 
                ...q, 
                status: hasError ? 'error' : 'complete', 
                progress: 100,
                endTime: Date.now(),
                error: hasError ? 'Simulated encoding error' : undefined
              }
            : q
        ));
        setFiles(prev => prev.map(f => 
          f.id === fileId 
            ? { ...f, status: hasError ? 'error' : 'complete', progress: 100 }
            : f
        ));
      } else {
        setQueue(prev => prev.map(q => 
          q.fileId === fileId ? { ...q, progress: Math.round(progress) } : q
        ));
        setFiles(prev => prev.map(f => 
          f.id === fileId ? { ...f, progress: Math.round(progress) } : f
        ));
      }
    }, updateInterval);

    intervalRefs.current.set(fileId, interval);
  }, [setFiles]);

  // Main processing loop - supports multiple concurrent threads
  useEffect(() => {
    if (!isRunning) return;

    const pendingItems = queue.filter(q => q.status === 'pending');
    const activeCount = processingRef.current.size;
    const availableSlots = maxThreads - activeCount;

    if (availableSlots > 0 && pendingItems.length > 0) {
      const toProcess = pendingItems.slice(0, availableSlots);
      toProcess.forEach(item => {
        processFile(item);
      });
    }

    // Check if all done
    const allComplete = queue.every(q => q.status === 'complete' || q.status === 'error');
    if (allComplete && queue.length > 0) {
      setIsRunning(false);
    }
  }, [isRunning, queue, maxThreads, processFile]);

  const startProcessing = () => {
    if (queue.filter(q => q.status === 'pending').length === 0) {
      addAllToQueue();
    }
    setIsRunning(true);
  };

  const pauseProcessing = () => {
    setIsRunning(false);
    // Note: Current processing items will continue, but no new ones will start
  };

  const getStatusIcon = (status: TagQueueItem['status']) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-amber-500" />;
      case 'processing':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'complete':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
    }
  };

  const pendingCount = queue.filter(q => q.status === 'pending').length;
  const processingCount = queue.filter(q => q.status === 'processing').length;
  const completedCount = queue.filter(q => q.status === 'complete').length;
  const errorCount = queue.filter(q => q.status === 'error').length;

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white rounded-xl border border-slate-700 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider mb-1">
              <Zap className="w-4 h-4" />
              <span>Multi-Threaded Tagging Queue</span>
            </div>
            <h2 className="text-xl font-bold text-white">Tag Processing Pipeline</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Queue multiple files while one is being processed. Supports parallel processing with configurable thread count.
            </p>
          </div>

          {/* Overall Progress Bar */}
          <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-600 min-w-[300px]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-300">Overall Progress</span>
              <span className="text-lg font-bold text-emerald-400">{totalProgress}%</span>
            </div>
            <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-300 rounded-full"
                style={{ width: `${totalProgress}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-[10px] text-slate-400">
              <span>{completedCount} complete</span>
              <span>{processingCount} processing</span>
              <span>{pendingCount} queued</span>
              {errorCount > 0 && <span className="text-red-400">{errorCount} errors</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 bg-slate-800/50 border-b border-slate-700 flex flex-wrap items-center gap-3">
        {/* Tool Selection */}
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-slate-400" />
          <select
            value={selectedTool}
            onChange={(e) => setSelectedTool(e.target.value as any)}
            className="bg-slate-700 border border-slate-600 text-white text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="atomicparsley">AtomicParsley</option>
            <option value="ffmpeg">FFmpeg</option>
            <option value="exiftool">ExifTool</option>
            <option value="mp4box">MP4Box</option>
          </select>
        </div>

        {/* Thread Count */}
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-slate-400" />
          <label className="text-xs text-slate-400">Threads:</label>
          <select
            value={maxThreads}
            onChange={(e) => setMaxThreads(Number(e.target.value))}
            className="bg-slate-700 border border-slate-600 text-white text-xs rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value={1}>1 (Sequential)</option>
            <option value={2}>2 (Parallel)</option>
            <option value={3}>3 (Parallel)</option>
            <option value={4}>4 (Parallel)</option>
          </select>
        </div>

        <div className="flex-1" />

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={addAllToQueue}
            disabled={files.filter(f => f.status === 'idle' || f.status === 'error').length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            Add All to Queue
          </button>

          {!isRunning ? (
            <button
              onClick={startProcessing}
              disabled={queue.filter(q => q.status === 'pending').length === 0 && files.filter(f => f.status === 'idle').length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Start Processing
            </button>
          ) : (
            <button
              onClick={pauseProcessing}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          )}

          <button
            onClick={clearCompleted}
            disabled={completedCount === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            Clear Done
          </button>

          <button
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 text-xs font-medium rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Queue List */}
      <div className="p-4 max-h-[400px] overflow-y-auto">
        {queue.length === 0 ? (
          <div className="text-center py-12">
            <Cpu className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-400">Queue is empty</p>
            <p className="text-xs text-slate-500 mt-1">
              Click "Add All to Queue" or "Start Processing" to begin tagging your files.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {queue.map((item, idx) => {
              const isProcessing = item.status === 'processing';
              
              return (
                <div 
                  key={item.fileId}
                  className={`flex items-center gap-4 p-3 rounded-lg border transition-all ${
                    isProcessing 
                      ? 'bg-blue-950/30 border-blue-500/50' 
                      : item.status === 'complete'
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : item.status === 'error'
                          ? 'bg-red-950/20 border-red-500/30'
                          : 'bg-slate-800/50 border-slate-700'
                  }`}
                >
                  {/* Index */}
                  <span className="text-xs font-mono text-slate-500 w-6 text-center">
                    {idx + 1}
                  </span>

                  {/* Status Icon */}
                  {getStatusIcon(item.status)}

                  {/* File Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white truncate">
                        {item.fileName}
                      </span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        item.status === 'complete' ? 'bg-emerald-900/50 text-emerald-400' :
                        item.status === 'processing' ? 'bg-blue-900/50 text-blue-400' :
                        item.status === 'error' ? 'bg-red-900/50 text-red-400' :
                        'bg-slate-700 text-slate-400'
                      }`}>
                        {item.tool.toUpperCase()}
                      </span>
                    </div>
                    
                    {/* Progress Bar for this file */}
                    {(item.status === 'processing' || item.status === 'complete') && (
                      <div className="mt-1.5">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                          <span>
                            {item.status === 'processing' 
                              ? `Processing... ${item.progress}%`
                              : item.endTime && item.startTime
                                ? `Completed in ${((item.endTime - item.startTime) / 1000).toFixed(1)}s`
                                : 'Complete'
                            }
                          </span>
                          <span>{item.progress}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-100 rounded-full ${
                              item.status === 'complete' 
                                ? 'bg-emerald-500' 
                                : 'bg-blue-500'
                            }`}
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {item.status === 'error' && item.error && (
                      <p className="text-[10px] text-red-400 mt-1">{item.error}</p>
                    )}
                  </div>

                  {/* Thread Indicator */}
                  {isProcessing && (
                    <div className="flex items-center gap-1 text-[10px] text-blue-400">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Thread Active</span>
                    </div>
                  )}

                  {/* Remove Button */}
                  {item.status !== 'processing' && (
                    <button
                      onClick={() => removeFromQueue(item.fileId)}
                      className="text-slate-500 hover:text-red-400 transition-colors p-1"
                      title="Remove from queue"
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="p-4 bg-slate-800/50 border-t border-slate-700 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <span>Active Threads: <b className="text-white">{processingCount}</b> / {maxThreads}</span>
          <span>Total in Queue: <b className="text-white">{queue.length}</b></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Complete
          <span className="w-2 h-2 rounded-full bg-blue-500" /> Processing
          <span className="w-2 h-2 rounded-full bg-amber-500" /> Pending
          <span className="w-2 h-2 rounded-full bg-red-500" /> Error
        </div>
      </div>
    </div>
  );
};
