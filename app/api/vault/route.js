import fs from 'fs';
import path from 'path';

export async function GET(req) {
  try {
    const vaultDir = path.join(process.cwd(), 'senna-memory');
    const files = fs.readdirSync(vaultDir).filter(file => file.endsWith('.txt') && file !== 'index.txt');
    const documents = files.map(filename => ({
      filename,
      content: fs.readFileSync(path.join(vaultDir, filename), 'utf8')
    }));
    return new Response(JSON.stringify({ documents }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
