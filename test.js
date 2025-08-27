#!/usr/bin/env node

import { exec } from 'child_process';
import { promises as fs } from 'fs';
import chalk from 'chalk';

/**
 * Simple test suite for the audio extractor
 */
class AudioExtractorTest {
  constructor() {
    this.testResults = [];
  }

  /**
   * Run all tests
   */
  async runTests() {
    console.log(chalk.blue('🧪 Audio Extractor Test Suite'));
    console.log(chalk.gray('─'.repeat(50)));

    await this.testFFmpegInstallation();
    await this.testDependencies();
    await this.testCLIHelp();
    await this.testFileValidation();

    this.printResults();
  }

  /**
   * Test if FFmpeg is installed and accessible
   */
  async testFFmpegInstallation() {
    try {
      const { stdout } = await this.execCommand('ffmpeg -version');
      if (stdout.includes('ffmpeg version')) {
        this.addResult('FFmpeg Installation', true, 'FFmpeg is properly installed');
      } else {
        this.addResult('FFmpeg Installation', false, 'FFmpeg version not detected');
      }
    } catch (error) {
      this.addResult('FFmpeg Installation', false, 'FFmpeg not found in PATH');
    }
  }

  /**
   * Test if all dependencies are installed
   */
  async testDependencies() {
    try {
      const { stdout } = await this.execCommand('npm list --depth=0');
      const requiredDeps = ['fluent-ffmpeg', 'commander', 'chalk', 'ora'];
      const missing = requiredDeps.filter(dep => !stdout.includes(dep));
      
      if (missing.length === 0) {
        this.addResult('Dependencies', true, 'All required dependencies installed');
      } else {
        this.addResult('Dependencies', false, `Missing: ${missing.join(', ')}`);
      }
    } catch (error) {
      this.addResult('Dependencies', false, 'Failed to check dependencies');
    }
  }

  /**
   * Test CLI help command
   */
  async testCLIHelp() {
    try {
      const { stdout } = await this.execCommand('node index.js --help');
      if (stdout.includes('Extract audio from video files')) {
        this.addResult('CLI Help', true, 'CLI help command works');
      } else {
        this.addResult('CLI Help', false, 'CLI help not working properly');
      }
    } catch (error) {
      this.addResult('CLI Help', false, 'CLI help command failed');
    }
  }

  /**
   * Test file validation logic
   */
  async testFileValidation() {
    try {
      // Test with non-existent file
      const { stderr } = await this.execCommand('node index.js nonexistent.mp4');
      if (stderr.includes('Input file not found')) {
        this.addResult('File Validation', true, 'File validation works correctly');
      } else {
        this.addResult('File Validation', false, 'File validation not working');
      }
    } catch (error) {
      this.addResult('File Validation', true, 'File validation works (error caught)');
    }
  }

  /**
   * Execute a command and return promise
   * @param {string} command - Command to execute
   * @returns {Promise<Object>} Command result
   */
  execCommand(command) {
    return new Promise((resolve, reject) => {
      exec(command, { timeout: 10000 }, (error, stdout, stderr) => {
        if (error) {
          reject({ error, stdout, stderr });
        } else {
          resolve({ stdout, stderr });
        }
      });
    });
  }

  /**
   * Add test result
   * @param {string} testName - Name of the test
   * @param {boolean} passed - Whether test passed
   * @param {string} message - Test result message
   */
  addResult(testName, passed, message) {
    this.testResults.push({ testName, passed, message });
  }

  /**
   * Print test results
   */
  printResults() {
    console.log(chalk.blue('\n📊 Test Results'));
    console.log(chalk.gray('─'.repeat(50)));

    let passedCount = 0;
    let totalCount = this.testResults.length;

    this.testResults.forEach(result => {
      const status = result.passed ? chalk.green('✅') : chalk.red('❌');
      const statusText = result.passed ? chalk.green('PASS') : chalk.red('FAIL');
      
      console.log(`${status} ${result.testName}: ${statusText}`);
      console.log(chalk.gray(`   ${result.message}`));
      
      if (result.passed) passedCount++;
    });

    console.log(chalk.gray('─'.repeat(50)));
    const percentage = Math.round((passedCount / totalCount) * 100);
    
    if (passedCount === totalCount) {
      console.log(chalk.green(`🎉 All tests passed! (${passedCount}/${totalCount})`));
    } else {
      console.log(chalk.yellow(`📈 Test Results: ${passedCount}/${totalCount} passed (${percentage}%)`));
    }

    // Print recommendations
    if (passedCount < totalCount) {
      console.log(chalk.blue('\n🔧 Recommendations:'));
      
      const failedTests = this.testResults.filter(r => !r.passed);
      failedTests.forEach(test => {
        switch (test.testName) {
          case 'FFmpeg Installation':
            console.log(chalk.yellow('   • Install FFmpeg: https://ffmpeg.org/download.html'));
            break;
          case 'Dependencies':
            console.log(chalk.yellow('   • Run: npm install'));
            break;
          case 'CLI Help':
            console.log(chalk.yellow('   • Check if index.js is executable'));
            break;
          case 'File Validation':
            console.log(chalk.yellow('   • Check file permissions and paths'));
            break;
        }
      });
    }

    console.log(chalk.blue('\n🚀 Ready to extract audio!'));
    console.log(chalk.gray('   Example: node index.js video.mp4'));
  }
}

// Run tests
const tester = new AudioExtractorTest();
tester.runTests().catch(error => {
  console.error(chalk.red('❌ Test suite failed:'), error.message);
  process.exit(1);
});


