# Diff Grab

A Node.js utility for collecting and saving git diff changes to a file.

## Features

- **Two operation modes**: staged changes or commit range comparison
- **Smart file naming** - based on project name and operation mode
- **Configurable output location** - saves to a designated folder or custom path
- **Safe file handling** - completely removes existing files before writing new ones
- **Real-time progress tracking** - shows processing statistics
- **Detailed performance statistics** - reports lines, characters, and execution time

## Installation

Clone the repository and ensure you have Node.js installed:

```bash
git clone <repository-url>
cd diff-grab-js
```

No additional dependencies required - uses only Node.js built-in modules.

## Usage

### Basic Commands

```bash
# Staged changes mode
node diff-grab.js --staged [options]

# Commit range mode
node diff-grab.js --from <hash-from> --to <hash-to> [options]
```

### Command Line Options

- `--staged`: Save staged changes (git diff --cached)
- `--from <commit-hash>`: Starting commit for range (not included)
- `--to <commit-hash>`: Ending commit for range (included)
- `--output-filename` **(optional)**: Custom output file path

### Examples

```bash
# Save staged changes to default output directory
node diff-grab.js --staged
# Output: {OUTPUT_DIRECTORY}/my-project-staged.diff

# Save diff between commits
node diff-grab.js --from abc1234 --to def5678
# Output: {OUTPUT_DIRECTORY}/my-project-abc1234-def5678.diff

# Save to custom location
node diff-grab.js --staged --output-filename /custom/path/my-changes.diff

# Compare current branch with main
node diff-grab.js --from main --to HEAD
```

## Configuration

### Settings File (`settings.js`)

All configuration is centralized in `settings.js`:

```javascript
// Output directory for diff files (when no custom filename specified)
export const OUTPUT_DIRECTORY = '/Users/user/Downloads';
```

### Customizing Behavior

- **Change output directory**: Modify `OUTPUT_DIRECTORY` in `settings.js`

## File Naming

Automatic naming is based on the project folder name:

- **Staged mode**: `{project-name}-staged.diff`
- **Commit range mode**: `{project-name}-{short-from-hash}-{short-to-hash}.diff`

Where `{short-hash}` is the first 7 characters of the commit hash.

## Performance & Statistics

After completion, the tool provides detailed metrics:

```
✓ Git diff saved with 247 lines and 12,345 characters to /Users/user/Downloads/my-project-staged.diff
✓ Execution time: 0.12 seconds
```

## Error Handling

The script includes comprehensive error handling for:

- **Missing or invalid arguments**
- **File system permissions**
- **Invalid directory paths**
- **Output directory creation failures**
- **File read/write errors**
- **Git repository not found**
- **Invalid commit hashes**

## System Requirements

- **Node.js** (version with ES modules support)
- **Git** installed and available in PATH
- **File system access** to source and output directories
- **Sufficient disk space** for output files

## Use Cases

- **Code reviews** - Save changes for analysis
- **AI/LLM input** - Prepare diff for large language model processing
- **Documentation** - Create comprehensive change archives
- **Backup** - Generate single-file project change snapshots
- **Code sharing** - Package changes for easy distribution
