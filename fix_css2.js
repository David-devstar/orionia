const fs = require('fs');
const filePath = 'novax/src/perfil/Perfil.css';
let content = fs.readFileSync(filePath, 'utf8');

const regex = /\.settings-grid-card \{\s+display: flex;\s+align-items: center;\s+gap: 1\.5rem;\s+padding: 2rem;\s+background: rgba\(30, 35, 56, 0\.7\);\s+border: 1px solid rgba\(255, 255, 255, 0\.1\);\s+border-radius: 16px;\s+cursor: pointer;\s+transition: all 0\.3s cubic-bezier\(0\.4, 0, 0\.2, 1\);\s+position: relative;\s+overflow: hidden;\s+\}/g;

const newCardCss = `.settings-grid-card {
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
    padding: 0;
    background: rgba(30, 35, 56, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
}`;

if (content.match(regex)) {
    content = content.replace(regex, newCardCss);
    fs.writeFileSync(filePath, content);
    console.log('Successfully replaced .settings-grid-card block');
} else {
    console.log('Regex did not match. Let me find the block manually.');
    // Let's just find where it starts and ends
    const startIdx = content.indexOf('.settings-grid-card {');
    const endIdx = content.indexOf('}', startIdx);
    
    if (startIdx !== -1 && endIdx !== -1) {
        content = content.substring(0, startIdx) + newCardCss + content.substring(endIdx + 1);
        fs.writeFileSync(filePath, content);
        console.log('Successfully replaced .settings-grid-card block using index');
    }
}
