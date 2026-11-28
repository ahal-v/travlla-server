import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "uploads");
fs.mkdirSync(dir, { recursive: true });

export default dir;