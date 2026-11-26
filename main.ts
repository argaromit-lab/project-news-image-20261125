import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL(".", import.meta.url);
const output = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const image = new URL("entry.png", root);
const target = join(output, "entry.png");

const png = readFileSync(image);
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
if (!png.subarray(0, 8).equals(signature)) {
  throw new Error("entry.png does not have a PNG signature");
}
if (png.readUInt32BE(16) > 1024 || png.readUInt32BE(20) > 1024) {
  throw new Error("entry.png exceeds the 1024-pixel dimension limit");
}

mkdirSync(output, { recursive: true });
copyFileSync(image, target);

const { size } = statSync(target);
if (size > 1_048_576) {
  throw new Error(`entry.png exceeds the 1 MiB limit (${size} bytes)`);
}
