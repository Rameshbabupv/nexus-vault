# Assets Directory

This directory contains all PDFs, attachments, and other media files for the HRMS Nexus Vault.

## Directory Structure

### `/pdfs/`
- Technical manuals
- Business documents
- Reports and presentations
- Reference materials

### `/attachments/`
- Images, screenshots, and UI mockups
- Diagrams and flowcharts
- Icons and logos
- Configuration files
- Sample data files
- Third-party documentation
- All visual and miscellaneous files

### `/documents/`
- Word documents
- Excel spreadsheets
- PowerPoint presentations
- Other office documents

### `/exports/`
- Database exports
- Code exports
- Migration data files
- Backup files

## Usage Guidelines

1. **File Naming Convention:**
   - Use descriptive names with hyphens
   - Include date prefix for versioned items: `2025-08-28_filename`
   - No spaces in filenames

2. **Organization:**
   - Group related files in appropriate subdirectories
   - Create additional subdirectories as needed
   - Keep Legacy-specific assets in `10-Legacy/104-Assets/`

3. **File Size:**
   - Keep individual files under 10MB when possible
   - Use compression for large files
   - Consider external storage for very large assets

## Integration with Obsidian

To reference assets in your notes:
- Images: `![[_assets/attachments/filename.png]]`
- PDFs: `[[_assets/pdfs/filename.pdf]]`
- Other files: `[[_assets/attachments/filename.ext]]`

## Templates vs _assets

**Templates are organized separately:**
- **08-Templates/**: Document templates for structured content creation
- **_assets/**: Raw files, attachments, exports, and media

## Legacy Assets

Legacy-specific assets are organized in:
- `10-Legacy/104-Assets/Screenshots/` - Legacy system screenshots
- `10-Legacy/104-Assets/Diagrams/` - Legacy architecture diagrams
- `10-Legacy/104-Assets/Database-ERDs/` - Legacy database diagrams
- `10-Legacy/104-Assets/Exports/` - Legacy data exports