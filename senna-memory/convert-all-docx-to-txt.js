const mammoth = require("mammoth");
const fs = require("fs");
const path = require("path");

// Get all .docx files in current directory
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.docx'));

files.forEach(file => {
    const filePath = path.join(__dirname, file);
    const outputFile = file.replace('.docx', '.txt');
    const outputPath = path.join(__dirname, outputFile);

    mammoth.extractRawText({path: filePath})
    .then(result => {
        fs.writeFileSync(outputPath, result.value);
        console.log(`Converted: ${file} → ${outputFile}`);
    })
    .catch(err => {
        console.error(`Failed to convert ${file}: ${err}`);
    });
});
