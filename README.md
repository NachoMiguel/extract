# Video Audio Extractor

A powerful command-line tool to extract audio from video files using FFmpeg. Supports multiple output formats with customizable quality settings.

## Features

- 🎵 Extract audio from any video format supported by FFmpeg
- 📁 Multiple output formats: MP3, WAV, AAC, M4A, OGG, FLAC
- ⚙️ Customizable quality and bitrate settings
- 📊 Progress tracking and file size comparison
- 🔍 Video file analysis and metadata display
- 🎨 Beautiful CLI interface with colored output
- ✅ Comprehensive error handling and validation

## Prerequisites

### FFmpeg Installation

This tool requires FFmpeg to be installed on your system:

#### Windows
1. Download FFmpeg from [https://ffmpeg.org/download.html](https://ffmpeg.org/download.html)
2. Extract to a folder (e.g., `C:\ffmpeg`)
3. Add the `bin` folder to your PATH environment variable
4. Restart your terminal

#### macOS
```bash
# Using Homebrew
brew install ffmpeg

# Using MacPorts
sudo port install ffmpeg
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install ffmpeg
```

#### Linux (CentOS/RHEL)
```bash
sudo yum install epel-release
sudo yum install ffmpeg
```

## Installation

1. Clone or download this repository
2. Install dependencies:
```bash
npm install
```

## Usage

### Basic Usage

Extract audio from a video file (defaults to MP3 format):
```bash
node index.js video.mp4
```

### Advanced Usage

#### Extract with custom output path and format:
```bash
node index.js video.mp4 -o audio.wav -f wav
```

#### Extract with high quality settings:
```bash
node index.js video.mp4 -f mp3 -q 9 -b 320k
```

#### Extract with verbose progress:
```bash
node index.js video.mp4 -v
```

#### Get video file information:
```bash
node index.js info video.mp4
```

### Command Options

| Option | Short | Description | Default |
|--------|-------|-------------|---------|
| `--output` | `-o` | Output file path | Auto-generated |
| `--format` | `-f` | Output format (mp3, wav, aac, m4a, ogg, flac) | mp3 |
| `--quality` | `-q` | Audio quality (0-9, higher is better) | 5 |
| `--bitrate` | `-b` | Audio bitrate (e.g., 128k, 320k) | Auto |
| `--verbose` | `-v` | Enable verbose output | false |

### Supported Formats

| Format | Extension | Codec | Best For |
|--------|-----------|-------|----------|
| MP3 | .mp3 | LAME | General use, compatibility |
| WAV | .wav | PCM | Uncompressed, editing |
| AAC | .aac | AAC | High quality, streaming |
| M4A | .m4a | AAC | iTunes compatibility |
| OGG | .ogg | Vorbis | Open source, web |
| FLAC | .flac | FLAC | Lossless compression |

## Examples

### Extract MP3 from YouTube download:
```bash
node index.js "My Video.mp4" -f mp3 -q 7 -b 192k
```

### Extract high-quality WAV for editing:
```bash
node index.js "Recording.mov" -f wav -o "clean_audio.wav"
```

### Extract AAC for mobile devices:
```bash
node index.js "Movie.mkv" -f aac -b 128k
```

### Get information about a video file:
```bash
node index.js info "sample_video.mp4"
```

## Output

The tool provides detailed feedback including:

- ✅ Input and output file paths
- 📊 Progress tracking (with verbose mode)
- 📈 File size comparison
- 🎯 Compression statistics
- ❌ Clear error messages

Example output:
```
🎵 Audio Extractor
──────────────────────────────────────────────────
Input:  video.mp4
Output: video_audio.mp3
Format: MP3
──────────────────────────────────────────────────
⠋ Extracting audio...
✅ Audio extraction completed!
──────────────────────────────────────────────────
✅ Success!
Original size: 45.2 MB
Audio size:   3.8 MB
Compression:  92% smaller
```

## Error Handling

The tool includes comprehensive error handling for:

- ❌ Missing input files
- ❌ Invalid output directories
- ❌ FFmpeg not installed
- ❌ Unsupported formats
- ❌ Insufficient disk space
- ❌ Permission issues

## Troubleshooting

### "FFmpeg is not installed" Error
1. Install FFmpeg following the prerequisites section
2. Ensure FFmpeg is in your system PATH
3. Restart your terminal/command prompt

### "Input file not found" Error
- Check the file path is correct
- Ensure the file exists and is accessible
- Use quotes around paths with spaces

### "Cannot create output directory" Error
- Check write permissions for the output directory
- Ensure sufficient disk space
- Try using an absolute path

### Poor Audio Quality
- Increase quality setting: `-q 9`
- Increase bitrate: `-b 320k`
- Use lossless formats like WAV or FLAC

### Large File Sizes
- Use compressed formats like MP3 or AAC
- Lower bitrate: `-b 128k`
- Lower quality setting: `-q 3`

## Development

### Project Structure
```
extract/
├── index.js          # Main CLI application
├── package.json      # Dependencies and scripts
└── README.md         # This documentation
```

### Dependencies
- `fluent-ffmpeg`: FFmpeg wrapper for Node.js
- `commander`: CLI argument parsing
- `chalk`: Terminal color output
- `ora`: Terminal spinners

### Running Tests
```bash
npm test
```

## License

MIT License - feel free to use this tool for any purpose.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

If you encounter issues:

1. Check the troubleshooting section
2. Ensure FFmpeg is properly installed
3. Verify input file format is supported
4. Check system permissions and disk space

For additional help, please open an issue with:
- Your operating system
- FFmpeg version (`ffmpeg -version`)
- Node.js version (`node --version`)
- Complete error message
- Steps to reproduce the issue

