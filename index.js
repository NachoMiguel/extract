#!/usr/bin/env node

import { Command } from 'commander';
import ffmpeg from 'fluent-ffmpeg';
import chalk from 'chalk';
import ora from 'ora';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Audio Extractor CLI Tool
 * Extracts audio from video files using FFmpeg
 */
class AudioExtractor {
  constructor() {
    this.program = new Command();
    this.setupCommands();
  }

  /**
   * Setup CLI commands and options
   */
  setupCommands() {
    this.program
      .name('extract-audio')
      .description('Extract audio from video files')
      .version('1.0.0')
      .argument('<input>', 'Input video file path')
      .option('-o, --output <path>', 'Output audio file path (optional)')
      .option('-f, --format <format>', 'Output audio format (mp3, wav, aac, m4a)', 'mp3')
      .option('-q, --quality <quality>', 'Audio quality (0-9, higher is better)', '5')
      .option('-b, --bitrate <bitrate>', 'Audio bitrate (e.g., 128k, 320k)')
      .option('-v, --verbose', 'Enable verbose output')
      .action(async (input, options) => {
        await this.extractAudio(input, options);
      });

    this.program
      .command('info')
      .description('Get information about a video file')
      .argument('<input>', 'Input video file path')
      .action(async (input) => {
        await this.getVideoInfo(input);
      });
  }

  /**
   * Extract audio from video file
   * @param {string} inputPath - Path to input video file
   * @param {Object} options - Command line options
   */
  async extractAudio(inputPath, options) {
    try {
      // Validate input file
      await this.validateInputFile(inputPath);

      // Generate output path if not provided
      const outputPath = options.output || this.generateOutputPath(inputPath, options.format);

      // Validate output directory
      await this.validateOutputDirectory(outputPath);

      console.log(chalk.blue('🎵 Audio Extractor'));
      console.log(chalk.gray('─'.repeat(50)));
      console.log(chalk.cyan(`Input:  ${inputPath}`));
      console.log(chalk.cyan(`Output: ${outputPath}`));
      console.log(chalk.cyan(`Format: ${options.format.toUpperCase()}`));
      console.log(chalk.gray('─'.repeat(50)));

      const spinner = ora('Extracting audio...').start();

      // Build FFmpeg command
      const command = ffmpeg(inputPath)
        .audioCodec(this.getAudioCodec(options.format))
        .audioQuality(options.quality);

      // Set bitrate if specified
      if (options.bitrate) {
        command.audioBitrate(options.bitrate);
      }

      // Add format-specific options
      this.addFormatOptions(command, options.format);

      // Execute conversion
      await new Promise((resolve, reject) => {
        command
          .on('progress', (progress) => {
            if (options.verbose) {
              spinner.text = `Processing: ${Math.round(progress.percent)}%`;
            }
          })
          .on('end', () => {
            spinner.succeed(chalk.green('Audio extraction completed!'));
            resolve();
          })
          .on('error', (err) => {
            spinner.fail(chalk.red('Audio extraction failed!'));
            reject(err);
          })
          .save(outputPath);
      });

      // Get file size information
      const inputStats = await fs.stat(inputPath);
      const outputStats = await fs.stat(outputPath);
      
      console.log(chalk.gray('─'.repeat(50)));
      console.log(chalk.green('✅ Success!'));
      console.log(chalk.gray(`Original size: ${this.formatFileSize(inputStats.size)}`));
      console.log(chalk.gray(`Audio size:   ${this.formatFileSize(outputStats.size)}`));
      console.log(chalk.gray(`Compression:  ${Math.round((1 - outputStats.size / inputStats.size) * 100)}% smaller`));

    } catch (error) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  }

  /**
   * Get video file information
   * @param {string} inputPath - Path to input video file
   */
  async getVideoInfo(inputPath) {
    try {
      await this.validateInputFile(inputPath);

      const spinner = ora('Analyzing video file...').start();

      await new Promise((resolve, reject) => {
        ffmpeg.ffprobe(inputPath, (err, metadata) => {
          if (err) {
            spinner.fail(chalk.red('Failed to analyze video file!'));
            reject(err);
            return;
          }

          spinner.succeed(chalk.green('Video analysis completed!'));

          const videoStream = metadata.streams.find(stream => stream.codec_type === 'video');
          const audioStream = metadata.streams.find(stream => stream.codec_type === 'audio');

          console.log(chalk.blue('\n📹 Video Information'));
          console.log(chalk.gray('─'.repeat(50)));
          console.log(chalk.cyan(`File: ${inputPath}`));
          console.log(chalk.cyan(`Duration: ${this.formatDuration(metadata.format.duration)}`));
          console.log(chalk.cyan(`Size: ${this.formatFileSize(metadata.format.size)}`));
          
          if (videoStream) {
            console.log(chalk.yellow('\n🎬 Video Stream:'));
            console.log(chalk.gray(`  Codec: ${videoStream.codec_name}`));
            console.log(chalk.gray(`  Resolution: ${videoStream.width}x${videoStream.height}`));
            console.log(chalk.gray(`  Frame Rate: ${videoStream.r_frame_rate}`));
          }

          if (audioStream) {
            console.log(chalk.yellow('\n🎵 Audio Stream:'));
            console.log(chalk.gray(`  Codec: ${audioStream.codec_name}`));
            console.log(chalk.gray(`  Sample Rate: ${audioStream.sample_rate} Hz`));
            console.log(chalk.gray(`  Channels: ${audioStream.channels}`));
            console.log(chalk.gray(`  Bitrate: ${audioStream.bit_rate ? Math.round(audioStream.bit_rate / 1000) + ' kbps' : 'Unknown'}`));
          }

          resolve();
        });
      });

    } catch (error) {
      console.error(chalk.red('❌ Error:'), error.message);
      process.exit(1);
    }
  }

  /**
   * Validate input file exists and is accessible
   * @param {string} inputPath - Path to input file
   */
  async validateInputFile(inputPath) {
    try {
      await fs.access(inputPath);
    } catch (error) {
      throw new Error(`Input file not found or not accessible: ${inputPath}`);
    }
  }

  /**
   * Validate output directory exists and is writable
   * @param {string} outputPath - Path to output file
   */
  async validateOutputDirectory(outputPath) {
    const outputDir = path.dirname(outputPath);
    
    try {
      await fs.access(outputDir);
    } catch (error) {
      // Try to create directory if it doesn't exist
      try {
        await fs.mkdir(outputDir, { recursive: true });
      } catch (mkdirError) {
        throw new Error(`Cannot create output directory: ${outputDir}`);
      }
    }
  }

  /**
   * Generate output file path if not provided
   * @param {string} inputPath - Input file path
   * @param {string} format - Output format
   * @returns {string} Output file path
   */
  generateOutputPath(inputPath, format) {
    const inputDir = path.dirname(inputPath);
    const inputName = path.basename(inputPath, path.extname(inputPath));
    return path.join(inputDir, `${inputName}_audio.${format}`);
  }

  /**
   * Get appropriate audio codec for the output format
   * @param {string} format - Output format
   * @returns {string} Audio codec
   */
  getAudioCodec(format) {
    const codecs = {
      'mp3': 'libmp3lame',
      'wav': 'pcm_s16le',
      'aac': 'aac',
      'm4a': 'aac',
      'ogg': 'libvorbis',
      'flac': 'flac'
    };
    return codecs[format.toLowerCase()] || 'libmp3lame';
  }

  /**
   * Add format-specific options to FFmpeg command
   * @param {Object} command - FFmpeg command object
   * @param {string} format - Output format
   */
  addFormatOptions(command, format) {
    switch (format.toLowerCase()) {
      case 'mp3':
        command.audioChannels(2); // Stereo
        break;
      case 'wav':
        command.audioChannels(2);
        break;
      case 'aac':
      case 'm4a':
        command.audioChannels(2);
        break;
      case 'ogg':
        command.audioChannels(2);
        break;
      case 'flac':
        command.audioChannels(2);
        break;
    }
  }

  /**
   * Format file size in human-readable format
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted file size
   */
  formatFileSize(bytes) {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Format duration in seconds to MM:SS format
   * @param {number} seconds - Duration in seconds
   * @returns {string} Formatted duration
   */
  formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  /**
   * Run the CLI application
   */
  run() {
    this.program.parse();
  }
}

// Check if FFmpeg is available
ffmpeg.getAvailableCodecs((err, codecs) => {
  if (err) {
    console.error(chalk.red('❌ FFmpeg is not installed or not available in PATH'));
    console.error(chalk.yellow('Please install FFmpeg: https://ffmpeg.org/download.html'));
    process.exit(1);
  }
});

// Start the application
const app = new AudioExtractor();
app.run();

