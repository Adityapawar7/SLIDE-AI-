const fs = require('fs');

if (!fs.existsSync('src/lib')) { fs.mkdirSync('src/lib'); }
let appLines = fs.readFileSync('src/App.tsx', 'utf8').split('\n');

// Find start and end indices
let parseHtmlStart = appLines.findIndex(l => l.includes('// Helper to parse HTML from EditableText to PPTX runs'));
let parseHtmlEnd = appLines.findIndex((l, i) => i > parseHtmlStart && l.includes('};'));

let bgFillStart = appLines.findIndex(l => l.includes('  const getThemeBackgroundFill = (theme: string): { color: string } => {'));
let bgFillEnd = appLines.findIndex((l, i) => i > bgFillStart && l.includes('  };'));

let handleDownloadStart = appLines.findIndex(l => l.includes('  const handleDownload = async () => {'));
let handleDownloadEnd = handleDownloadStart;

let openBraces = 0;
for (let i = handleDownloadStart; i < appLines.length; i++) {
    if (appLines[i].includes('{')) openBraces += (appLines[i].match(/{/g) || []).length;
    if (appLines[i].includes('}')) openBraces -= (appLines[i].match(/}/g) || []).length;
    
    if (i > handleDownloadStart && openBraces === 0) {
        handleDownloadEnd = i;
        break;
    }
}

// Extract content
let exportPptxContent = `import pptxgen from "pptxgenjs";\n`;
exportPptxContent += `import type { Slide as StoreSlide } from "../store/slideStore";\n\n`;

exportPptxContent += `export ` + appLines.slice(parseHtmlStart, parseHtmlEnd + 1).join('\n') + `\n\n`;
exportPptxContent += `export ` + appLines.slice(bgFillStart, bgFillEnd + 1).map(l => l.replace(/^  /, '')).join('\n') + `\n\n`;

let modifiedHandleDownload = appLines.slice(handleDownloadStart, handleDownloadEnd + 1)
    .join('\n')
    .replace('const handleDownload = async () => {', 'export const exportPresentationToPptx = async (slides: StoreSlide[], topic: string, selectedTemplate: string) => {\n  console.log("PPTX: exportPresentationToPptx triggered");')
    .replace(/setIsGenerating\(true\);\s*toast\.info\('.*?'\);/, '')
    .replace(/setIsGenerating\(false\);\s*toast\.success\('.*?'\);/, '')
    .replace(/setIsGenerating\(false\);\s*toast\.error\('.*?'\);/, '')
    .replace(/    setIsGenerating\(true\);\r?\n    toast\.info\('.*?'\);\r?\n/g, '')
    .replace(/setIsGenerating\(true\);/g, '')
    .replace(/toast\.info\('.*?'\);/g, '')
    .replace(/toast\.success\('.*?'\);/g, '')
    .replace(/toast\.error\('.*?'\);/g, '')
    .replace(/setIsGenerating\(false\);/g, '');

exportPptxContent += modifiedHandleDownload + `\n`;
fs.writeFileSync('src/lib/exportPptx.ts', exportPptxContent);

// Remove the extracted lines from App.tsx
let newAppLines = [];
let localHandleDownloadInjected = false;

for (let i = 0; i < appLines.length; i++) {
    if (i >= parseHtmlStart && i <= parseHtmlEnd) continue;
    if (i >= bgFillStart && i <= bgFillEnd) {
        if (i === bgFillStart && !localHandleDownloadInjected) {
             const localHandleDownload = `  const handleDownload = async () => {
    if (slides.length === 0) return;
    setIsGenerating(true);
    toast.info('Preparing your presentation for download...');
    try {
      await exportPresentationToPptx(slides, topic, selectedTemplate);
      toast.success('Presentation downloaded successfully!');
    } catch (error) {
       console.error(error);
       toast.error('Failed to generate PPTX. Please try again.');
    } finally {
       setIsGenerating(false);
    }
  };`;
             newAppLines.push(localHandleDownload);
             localHandleDownloadInjected = true;
        }
        continue;
    }
    if (i >= handleDownloadStart && i <= handleDownloadEnd) continue;
    
    // Add import statement at the top
    if (appLines[i].includes('import pptxgen from "pptxgenjs";')) {
         newAppLines.push(`import { exportPresentationToPptx } from "./lib/exportPptx";`);
         continue;
    }
    
    newAppLines.push(appLines[i]);
}

fs.writeFileSync('src/App.tsx', newAppLines.join('\n'));
console.log('Extraction complete!');
