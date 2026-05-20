# 🎬 MP4 MetaMaster Pro 4.0

**The Ultimate Web-Based MP4 Metadata Tagging Studio**

MP4 MetaMaster Pro is a fully client-side browser application for reading, editing, and injecting comprehensive metadata tags into MP4 video and audio files. It supports parsing metadata from **JSON** and **XML** sources, pulling **cover art images** from your working folder, and generating batch tagging scripts for multiple industry-standard command-line tools.

The app processes everything in your browser — **no files are uploaded to any server**.

---

## 📋 Features

### 🔖 Required Tags (Your Specification)
| Tag | iTunes Atom | Description |
|-----|------------|-------------|
| **YEAR** | `©day` | Year of release |
| **WWW** | `©url` | Website URL |
| **TITLE** | `©nam` | Title of content |
| **RELEASETIME** | Custom atom | Exact release timestamp |
| **PODCASTDESC** | `desc` | Podcast description |
| **GENRE** (Multi) | `©gen` | One or more genres |
| **DESCRIPTION** | `ldesc` | Long-form description |
| **DATE** | `©day` | Full release date |
| **COPYRIGHT** | `©cpy` | Copyright notice |
| **CONDUCTOR** | Custom atom | Conductor name |
| **COMPOSER** | `©wrt` | Composer/writer |
| **ARTIST** (Multi) | `©ART` | One or more artists |
| **ALBUM** | `©alb` | Album/collection name |

### ✨ Key Capabilities
- **Multiple Artists & Genres** — Add unlimited artists and genres per file
- **Front & Back Cover Art** — Bind two separate images as cover artwork
- **JSON & XML Parsing** — Auto-extract fields with intelligent fuzzy matching
- **Multi-Threaded Queue** — Process multiple files concurrently with progress tracking
- **Exhaustive Tag Forms** — Manual fill-in and correction for the widest choice of MP4 atoms
- **Multi-Tool Export** — Generate commands for AtomicParsley, FFmpeg, ExifTool, and MP4Box
- **Live Payload Inspector** — See exactly what atoms will be injected in real-time

---

## 🚀 Installation Methods

### Method 1: Docker (Recommended)

#### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) (v20.10+)
- [Docker Compose](https://docs.docker.com/compose/install/) (v2.0+)

#### Production Mode
```bash
# Clone the repository
git clone <repository-url>
cd mp4-meta-master

# Build and run with Docker Compose
docker compose up mp4-meta-prod -d

# Open in browser
open http://localhost:8080
```

#### Development Mode (with Hot Reload)
```bash
# Start the Vite dev server with live reload
docker compose up mp4-meta-dev

# Open in browser
open http://localhost:5173
```

#### Manual Docker Build (Production)
```bash
# Build the image
docker build -t mp4-meta-prod .

# Run the container
docker run -d -p 8080:80 --name mp4-meta mp4-meta-prod

# View logs
docker logs -f mp4-meta
```

#### Stop and Clean Up
```bash
# Stop containers
docker compose down

# Remove all related resources
docker compose down --rmi all --volumes
```

---

### Method 2: Node.js / npm Development Server

#### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- npm (included with Node.js)

#### Quick Start
```bash
# Clone the repository
git clone <repository-url>
cd mp4-meta-master

# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# Open in browser
open http://localhost:5173
```

#### Production Build
```bash
# Create production build
npm run build

# The output is a single self-contained HTML file:
# dist/index.html (includes all JS, CSS, and assets inlined)

# Preview the production build locally
npm run preview

# Open in browser
open http://localhost:4173
```

#### Deploy the Single-File Build
After running `npm run build`, the `dist/index.html` file can be deployed anywhere:
```bash
# Serve with any static file server
npx serve dist

# Or copy to any web server (Apache, Nginx, etc.)
cp dist/index.html /var/www/html/
```

---

### Method 3: GitHub Pages / Static Hosting (Zero Installation)

Since the app compiles into a single HTML file, it can be hosted on any static file hosting service with **zero server-side setup**.

#### Deploy to GitHub Pages

```bash
# Build the app
npm install
npm run build

# Copy the single file to a docs folder (or gh-pages branch)
mkdir -p docs
cp dist/index.html docs/index.html

# Push to GitHub, enable GitHub Pages in repo settings
# Source: docs/ folder (or gh-pages branch)
```

#### Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy the dist folder
vercel dist --prod
```

#### Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy the dist folder
netlify deploy --prod --dir dist
```

#### Deploy to Cloudflare Pages
```bash
# Build
npm run build

# Upload dist/ folder via the Cloudflare Pages dashboard
# Framework preset: None
# Build output directory: dist
```

#### Or Use Any Static Host
Upload the `dist/index.html` file to any static hosting:
- **Amazon S3** + CloudFront
- **Google Cloud Storage** + CDN
- **Azure Static Web Apps**
- **Surge.sh**: `surge dist/`
- **Any FTP server**: Upload `dist/index.html`

---

## 📖 Usage Guide

### Step 1: Add Your MP4 Files
1. Click **"Upload MP4s"** to add files from your computer
2. Or click **"Demo Setup"** to load example files with pre-populated tags
3. Select a file to begin editing its metadata

### Step 2: Parse Metadata from JSON or XML
1. **Upload a JSON/XML file** or **paste raw content** into the text area
2. Click **"Parse Fields"** to extract all keys and values
3. Click **"Auto Suggest Correlation"** to intelligently map fields to tag names
4. Manually adjust mappings using the dropdown selectors
5. Click **"Apply to Selected File"** or **"Batch Apply to All Files"**

**Example JSON:**
```json
{
  "metadata": {
    "TITLE": "Symphony No. 5",
    "ARTIST": ["Vienna Philharmonic", "Leonard Bernstein"],
    "ALBUM": "Classical Essentials",
    "GENRE": ["Classical", "Orchestral"],
    "COMPOSER": "Ludwig van Beethoven",
    "CONDUCTOR": "Leonard Bernstein",
    "YEAR": "2024",
    "DATE": "2024-04-01",
    "RELEASETIME": "2024-04-01T00:00:00Z",
    "WWW": "https://example.com",
    "DESCRIPTION": "A legendary performance.",
    "PODCASTDESC": "Experience classical music.",
    "COPYRIGHT": "© 2024 Label Inc.",
    "FRONT_COVER": "cover_front.jpg",
    "BACK_COVER": "cover_back.jpg"
  }
}
```

**Example XML:**
```xml
<media>
  <filename>Example.mp4</filename>
  <TITLE>My Podcast Episode</TITLE>
  <ARTIST>Host Name</ARTIST>
  <ARTIST>Guest Name</ARTIST>
  <GENRE>Podcast</GENRE>
  <GENRE>Educational</GENRE>
  <YEAR>2024</YEAR>
  <DESCRIPTION>Long description text here...</DESCRIPTION>
  <FRONT_COVER>podcast_front.png</FRONT_COVER>
  <BACK_COVER>podcast_back.png</BACK_COVER>
</media>
```

### Step 3: Add Cover Images
1. Click **"Add Cover Images"** to upload front and back cover artwork
2. Click **"Stock Posters"** to load example images
3. In the Tag Editor sidebar, select front and back covers from dropdowns
4. Preview thumbnails show which images are bound

### Step 4: Review and Correct Tags Manually
Navigate the **Exhaustive Tag Editor** tabs:
- **★ Required Tags** — Your specified 13 fields plus multiple ARTIST/GENRE support
- **Extended Tags** — Additional standard MP4 atoms
- **Advanced Tags** — Technical metadata flags
- **Custom Tags** — Add arbitrary key-value pairs

Toggle **"Batch Correction Mode"** to apply edits to all loaded files at once.

### Step 5: Process with the Multi-Threaded Queue
1. Click **"Add All to Queue"** to line up files for processing
2. Choose your **tool** (AtomicParsley, FFmpeg, ExifTool, MP4Box)
3. Set **thread count** (1-4) for parallel processing
4. Click **"Start Processing"** and watch real-time progress bars
5. Queue more files while others are being processed

### Step 6: Export Generated Scripts
1. Select your preferred **command-line tool**
2. Copy individual file commands or download full **batch scripts** (.bat or .sh)
3. Run the generated scripts on your actual MP4 files

---

## 🛠 Command-Line Tool Installation

The generated scripts require one of these tools to be installed:

### AtomicParsley (Best for iTunes metadata)
```bash
# macOS
brew install atomicparsley

# Ubuntu/Debian
sudo apt install atomicparsley

# Windows
# Download from: https://github.com/wez/atomicparsley/releases
```

### FFmpeg (Most versatile)
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt install ffmpeg

# Windows
# Download from: https://ffmpeg.org/download.html
```

### ExifTool (Best for forensic metadata)
```bash
# macOS
brew install exiftool

# Ubuntu/Debian
sudo apt install libimage-exiftool-perl

# Windows
# Download from: https://exiftool.org/
```

### MP4Box (GPAC, best for packaging)
```bash
# macOS
brew install gpac

# Ubuntu/Debian
sudo apt install gpac

# Windows
# Download from: https://gpac.wp.imt.fr/downloads/
```

---

## 🏗 Project Architecture

```
├── src/
│   ├── components/
│   │   ├── ExhaustiveTagEditor.tsx   # Full tag form with corrections
│   │   ├── FileWorkspace.tsx         # File/JSON/XML/Image dropzones
│   │   ├── MultiToolExporter.tsx     # Command generation for 4 tools
│   │   ├── ParserMapper.tsx          # JSON/XML field mapping engine
│   │   └── TagQueue.tsx              # Multi-threaded processing queue
│   ├── types/
│   │   └── tags.ts                   # TypeScript type definitions
│   ├── utils/
│   │   ├── tagOptions.ts             # Tag definitions and demo data
│   │   ├── parsers.ts                # JSON/XML parsing and field matching
│   │   └── toolGenerators.ts         # CLI script generation for all tools
│   ├── App.tsx                       # Main application orchestration
│   ├── main.tsx                      # Entry point
│   └── index.css                     # Styles
├── Dockerfile                        # Production Docker build
├── Dockerfile.dev                    # Development Docker build
├── docker-compose.yml                # Multi-service Docker orchestration
├── nginx.conf                        # Nginx configuration for production
├── .dockerignore                     # Docker build exclusions
├── vite.config.ts                    # Vite build configuration
├── package.json                      # Dependencies and scripts
├── tsconfig.json                     # TypeScript configuration
└── README.md                         # This documentation
```

---

## 🔧 Technical Details

### MP4/iTunes Atom Tags Supported
The application writes metadata using standard ISO/IEC 14496-12 MP4 atoms:

| Atom | Field | Type |
|------|-------|------|
| `©nam` | Title | UTF-8 String |
| `©ART` | Artist | UTF-8 String |
| `©alb` | Album | UTF-8 String |
| `©gen` | Genre | UTF-8 String |
| `©wrt` | Composer | UTF-8 String |
| `©day` | Year/Date | UTF-8 String |
| `©cpy` | Copyright | UTF-8 String |
| `©url` | Website | UTF-8 String |
| `©dir` | Directors | UTF-8 String |
| `©prd` | Producers | UTF-8 String |
| `©too` | Encoder | UTF-8 String |
| `©grp` | Grouping | UTF-8 String |
| `©cmt` | Comment | UTF-8 String |
| `ldesc` | Description | UTF-8 String |
| `desc` | PodcastDesc/Synopsis | UTF-8 String |
| `tvsh` | TV Show Name | UTF-8 String |
| `tven` | Episode Title | UTF-8 String |
| `tvsn` | Season Number | UTF-8 String |
| `tves` | Episode Number | UTF-8 String |
| `tvnn` | Network | UTF-8 String |
| `aART` | Album Artist | UTF-8 String |
| `trkn` | Track Number | Binary Data |
| `disk` | Disc Number | Binary Data |
| `sonm` | Sort Title | UTF-8 String |
| `soar` | Sort Artist | UTF-8 String |
| `soal` | Sort Album | UTF-8 String |
| `tmpo` | BPM | Integer |
| `rtng` | Rating | Integer (0-2) |
| `pcst` | Podcast Flag | Boolean |
| `purl` | Podcast URL | UTF-8 String |
| `hdvd` | HD Video | Integer (0-2) |
| `pgap` | Gapless | Boolean |
| `covr` | Cover Art | JPEG/PNG Data |
| `----` | Custom Atoms | Reverse-DNS |

### Browser Compatibility
- **Chrome/Edge** 90+
- **Firefox** 90+
- **Safari** 15+
- **Opera** 76+

### Technology Stack
- **React 19** with TypeScript
- **Vite 7** build tooling
- **Tailwind CSS 4** utility-first styling
- **Lucide React** icon library
- **vite-plugin-singlefile** for self-contained output

---

## 📝 License

MIT License — see LICENSE file for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📬 Support

- **Issues**: Use the GitHub issues tracker
- **Documentation**: Check the project Wiki
- **Discussions**: Join the GitHub Discussions community

---

*Built with ❤️ for content creators, media archivists, and metadata enthusiasts.*
