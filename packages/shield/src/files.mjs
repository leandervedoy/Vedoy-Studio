import { constants } from 'node:fs';
import { open, lstat } from 'node:fs/promises';

// Never follow a project-supplied link or read a device/FIFO as a report input.
export async function readInput(path, maxBytes = 1024 * 1024) {
  const before = await lstat(path);
  if (!before.isFile() || before.isSymbolicLink()) throw new Error('Expected a regular file, not a link');
  if (before.size > maxBytes) throw new Error(`File exceeds ${maxBytes} bytes`);
  const handle = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
  try {
    const after = await handle.stat();
    if (!after.isFile() || before.dev !== after.dev || before.ino !== after.ino) throw new Error('File changed while opening');
    const buffer = Buffer.alloc(maxBytes + 1);
    let count = 0;
    while (count < buffer.length) {
      const { bytesRead } = await handle.read(buffer, count, buffer.length - count, count);
      if (!bytesRead) break;
      count += bytesRead;
    }
    if (count > maxBytes) throw new Error(`File exceeds ${maxBytes} bytes`);
    // Preserve a UTF-8 BOM so the text hash still represents the original bytes.
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(buffer.subarray(0, count));
  } finally {
    await handle.close();
  }
}
