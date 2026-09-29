const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, '..', 'app.js');
let content = fs.readFileSync(targetFile, 'utf8');

console.log('Original content lines:', content.split('\n').length);
