import { downloadMediaMessage } from 'baileys-upstream';
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, extname } from 'node:path';

export async function downloadAndSaveMediaMessage(
  message,
  filename,
  options = {}
) {
  if (!message?.message) {
    throw new TypeError('Pesan tidak memiliki konten');
  }

  if (typeof filename !== 'string' || !filename.trim()) {
    throw new TypeError('Nama file harus berupa string');
  }

  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('Options harus berupa object');
  }

  const buffer = await downloadMediaMessage(
    message,
    'buffer',
    options.downloadOptions || {}
  );

  if (!Buffer.isBuffer(buffer)) {
    throw new TypeError('Hasil download bukan Buffer');
  }

  const outputPath = filename;
  const directory = dirname(outputPath);

  await mkdir(directory, { recursive: true });
  await writeFile(outputPath, buffer);

  return {
    path: outputPath,
    size: buffer.length,
    extension: extname(outputPath)
  };
}

export default downloadAndSaveMediaMessage;
