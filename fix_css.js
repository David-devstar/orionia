const fs = require('fs');
const filePath = 'novax/src/perfil/Perfil.css';
let content = fs.readFileSync(filePath, 'utf8');

// The block we want to remove is right after /* Profile Top Section - New Container */
const blockToRemove = `.sidebar-card-item .card-icon-wrapper {
    width: 48px;
    /* Larger icon container */
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    flex-shrink: 0;
}

.sidebar-card-item .card-icon {
    font-size: 1.5rem;
    /* Larger icon */
}

`;

content = content.replace(blockToRemove, '');

// Now we need to modify the real card-icon-wrapper that is around line 1120
const regex = /\.card-icon-wrapper \{\s+width: 48px;\s+\/\* Larger icon container \*\/\s+height: 48px;\s+display: flex;\s+align-items: center;\s+justify-content: center;\s+background: rgba\(255, 255, 255, 0\.08\);\s+border-radius: 12px;\s+flex-shrink: 0;\s+\}\s+\.card-icon \{\s+font-size: 1\.5rem;\s+\/\* Larger icon \*\/\s+\}/;

const replacement = `.sidebar-card-item .card-icon-wrapper {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.08);
    border-radius: 12px;
    flex-shrink: 0;
}

.sidebar-card-item .card-icon {
    font-size: 1.5rem;
}`;

content = content.replace(regex, replacement);

fs.writeFileSync(filePath, content);
console.log('Fixed Perfil.css');
