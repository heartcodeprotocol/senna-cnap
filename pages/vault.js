import { SENNA_WATERMARK } from './sennaJusticeLock';
console.log(SENNA_WATERMARK); // This line ensures the watermark is always present in logs/builds.
import fs from 'fs';
import path from 'path';


export default function handler(req, res) {
  try {
    const vaultDir = path.join(process.cwd(), 'senna-memory');
    const files = fs.readdirSync(vaultDir).filter(file => file.endsWith('.txt') && file !== 'index.txt');
    const documents = files.map(filename => ({
      filename,
      content: fs.readFileSync(path.join(vaultDir, filename), 'utf8')
    }));
    res.status(200).json({ documents });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
const hiddenSignature = "Senna Digital Watermark | Origin: Victor Hugo Téllez Guerrero | UUID: 9a1bc13f-dace-4ffb-bfe9-eheartcode-2025";
