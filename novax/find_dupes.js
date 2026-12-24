const fs = require('fs');
const content = fs.readFileSync('src/contexts/LanguageContext.jsx', 'utf8');

function findDuplicates(objStr) {
    const lines = objStr.split('\n');
    const keys = [];
    const duplicates = [];

    // Simple regex to match keys in a flat object
    const keyRegex = /^\s+([a-zA-Z0-9]+):/m;

    lines.forEach((line, index) => {
        const match = line.match(/^\s+([a-zA-Z0-9]+):/);
        if (match) {
            const key = match[1];
            if (keys.find(k => k.name === key)) {
                duplicates.push({ name: key, line: index + 1 });
            }
            keys.push({ name: key, line: index + 1 });
        }
    });
    return duplicates;
}

// Split into es and en blocks roughly
const esStart = content.indexOf('es: {');
const enStart = content.indexOf('en: {', esStart + 1);
const enEnd = content.indexOf('}', enStart + 1);

const esBlock = content.substring(esStart, enStart);
const enBlock = content.substring(enStart, enEnd);

console.log('--- Duplicate keys in ES ---');
console.log(findDuplicates(esBlock));

console.log('\n--- Duplicate keys in EN ---');
const enDups = findDuplicates(enBlock);
// Adjusted line numbers for EN block
enDups.forEach(d => d.line += content.substring(0, enStart).split('\n').length - 1);
console.log(enDups);
