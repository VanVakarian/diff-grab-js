import { execSync } from 'child_process';
import { promises as fs } from 'fs';
import { basename, join, resolve } from 'path';
import { OUTPUT_DIRECTORY } from './settings.js';

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    mode: null, // 'staged' или 'commit-range'
    fromCommit: null,
    toCommit: null,
    outputFilename: null,
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--staged') {
      options.mode = 'staged';
    } else if (args[i] === '--from..to' && args[i + 1]) {
      const range = args[i + 1];
      const parts = range.split('..');
      
      if (parts.length === 2 && parts[0] && parts[1]) {
        options.fromCommit = parts[0];
        options.toCommit = parts[1];
        options.mode = 'commit-range';
      } else {
        console.error('Error: Invalid range format. Use --from..to <hash-from>..<hash-to>');
        process.exit(1);
      }
      i++;
    } else if (args[i] === '--output-filename' && args[i + 1]) {
      options.outputFilename = args[i + 1];
      i++;
    }
  }

  if (!options.mode) {
    console.error('Error: Mode is required. Use --staged or --from..to options');
    console.log('Usage:');
    console.log('  node diff-grab.js --staged [--output-filename <filename>]');
    console.log('  node diff-grab.js --from..to <hash-from>..<hash-to> [--output-filename <filename>]');
    process.exit(1);
  }

  if (options.mode === 'commit-range' && (!options.fromCommit || !options.toCommit)) {
    console.error('Error: Both commit hashes are required for --from..to option');
    process.exit(1);
  }

  return options;
}

function isGitRepository() {
  try {
    execSync('git rev-parse --git-dir', { stdio: 'ignore' });
    return true;
  } catch (error) {
    return false;
  }
}

function getGitDiff(mode, fromCommit = null, toCommit = null) {
  try {
    let command;

    if (mode === 'staged') {
      command = 'git diff --cached';
    } else if (mode === 'commit-range') {
      command = `git diff ${fromCommit}..${toCommit}`;
    }

    const diff = execSync(command, { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 });
    return diff;
  } catch (error) {
    throw new Error(`Failed to get git diff: ${error.message}`);
  }
}

function generateOutputFilename(mode, fromCommit = null, toCommit = null) {
  const currentDir = process.cwd();
  const projectName = basename(currentDir);

  let suffix;
  if (mode === 'staged') {
    suffix = '-staged';
  } else if (mode === 'commit-range') {
    const shortFromCommit = fromCommit.substring(0, 7);
    const shortToCommit = toCommit.substring(0, 7);
    suffix = `-${shortFromCommit}-${shortToCommit}`;
  }

  return `${projectName}${suffix}.txt`;
}

async function saveToFile(content, outputFile) {
  try {
    // Удаляем существующий файл если есть
    await fs.unlink(outputFile);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }

  await fs.writeFile(outputFile, content, 'utf-8');
  return content.length;
}

async function main() {
  const startTime = Date.now();
  const options = parseArgs();

  // Проверяем, что мы в git репозитории
  if (!isGitRepository()) {
    console.error('Error: Current directory is not a git repository');
    process.exit(1);
  }

  let outputFile;
  if (options.outputFilename) {
    outputFile = resolve(options.outputFilename);
  } else {
    const outputDir = resolve(OUTPUT_DIRECTORY);
    try {
      await fs.mkdir(outputDir, { recursive: true });
    } catch (error) {
      console.error(`Error creating output directory ${outputDir}:`, error.message);
      process.exit(1);
    }

    const filename = generateOutputFilename(options.mode, options.fromCommit, options.toCommit);
    outputFile = join(outputDir, filename);
  }

  try {
    console.log('Generating git diff...');
    const diffContent = getGitDiff(options.mode, options.fromCommit, options.toCommit);

    if (!diffContent.trim()) {
      console.log('No differences found.');
      return;
    }

    const numChars = await saveToFile(diffContent, outputFile);
    const executionTime = (Date.now() - startTime) / 1000;

    const lines = diffContent.split('\n').length;
    console.log(
      `✓ Git diff saved with ${lines.toLocaleString()} lines and ${numChars.toLocaleString()} ` +
        `characters to ${outputFile}`
    );
    console.log(`✓ Execution time: ${executionTime.toFixed(2)} seconds`);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();
