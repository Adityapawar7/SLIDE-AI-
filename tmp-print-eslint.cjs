const fs = require('fs');
const data = JSON.parse(fs.readFileSync('eslint.json', 'utf16le').replace(/^\uFEFF/, ''));

let out = '';
data.forEach(file => {
  if (file.messages.length > 0) {
    out += `\nFILE: ${file.filePath}\n`;
    file.messages.forEach(m => {
       out += `  Line ${m.line}:${m.column} - ${m.message} (${m.ruleId})\n`;
    });
  }
});

fs.writeFileSync('eslint-summary.txt', out);
console.log('Summary created.');
