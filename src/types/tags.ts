export interface MP4Tags {
  // Core Required Tags (User Specified)
  year: string;           // ©day - Year of release
  www: string;            // ©url - Website URL
  title: string;          // ©nam - Title of track/video
  releaseTime: string;    // ----:com.apple.iTunes:RELEASETIME
  podcastDesc: string;    // desc - Podcast description
  genre: string[];        // ©gen - Genre/style (MULTIPLE)
  description: string;    // ldesc - Long description
  date: string;           // ©day or custom date field
  copyright: string;      // ©cpy - Copyright notice
  conductor: string;      // ----:com.apple.iTunes:CONDUCTOR
  composer: string;       // ©wrt - Composer/writer
  artist: string[];       // ©ART - Artist/performer (MULTIPLE)
  album: string;          // ©alb - Album/collection name
  
  // Additional supporting tags
  albumArtist: string;    // aART
  trackNumber: string;    // trkn
  discNumber: string;     // disk
  comment: string;        // ©cmt
  showName: string;       // tvsh
  episodeTitle: string;   // tven
  seasonNumber: string;   // tvsn
  episodeNumber: string;  // tves
  network: string;        // tvnn
  synopsis: string;       // desc (short)
  sortTitle: string;      // sonm
  sortArtist: string;     // soar
  sortAlbum: string;      // soal
  cast: string;           // cast
  directors: string;      // ©dir
  producers: string;      // ©prd
  encoder: string;        // ©too
  grouping: string;       // ©grp
  bpm: string;            // tmpo
  rating: 'None' | 'Clean' | 'Explicit';
  podcast: boolean;       // pcst
  podcastUrl: string;     // purl
  hdVideo: '0' | '1' | '2';
  gapless: boolean;
  
  // Cover Art (Front and Back)
  frontCoverImage: string;
  backCoverImage: string;
  // Legacy support
  coverArtImage: string;
  
  // Custom Atoms
  customTags: Array<{ name: string; value: string }>;
}

export interface WorkingFile {
  id: string;
  name: string;
  relativePath?: string;
  folderName?: string;
  folderId?: string;
  size: number;
  type: string;
  fileObj?: File;
  tags: MP4Tags;
  status: 'idle' | 'queued' | 'processing' | 'complete' | 'error';
  progress: number;
}

export interface WorkingImage {
  id: string;
  name: string;
  relativePath?: string;
  folderName?: string;
  folderId?: string;
  url: string;
  width?: number;
  height?: number;
  fileObj?: File;
}

export interface AuxiliaryFile {
  id: string;
  name: string;
  relativePath?: string;
  folderName?: string;
  folderId?: string;
  size: number;
  type: string;
  fileObj?: File;
}

export interface WorkingFolder {
  id: string;
  originalFolderName: string;
  newFolderName?: string;
  mp4File?: WorkingFile;
  metaFile?: AuxiliaryFile;
  images: WorkingImage[];
  auxFiles: AuxiliaryFile[];
  parsedMetadata?: Record<string, any>;
  tags: MP4Tags;
}

export interface ParsedMetadata {
  sourceType: 'JSON' | 'XML' | 'None';
  rawContent: string;
  extractedFields: Record<string, any>;
}

export interface FieldMapping {
  jsonXmlKey: string;
  targetMP4Tag: keyof MP4Tags | string;
}

export interface TagQueueItem {
  fileId: string;
  fileName: string;
  status: 'pending' | 'processing' | 'complete' | 'error';
  progress: number;
  startTime?: number;
  endTime?: number;
  tool: string;
  error?: string;
}
