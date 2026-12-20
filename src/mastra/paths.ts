import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

// `mastra dev` runs from a subfolder, so walk up from the working directory to the project root.
export function projectPath(relative: string): string {
  let dir = process.cwd();
  while (!existsSync(join(dir, 'package.json')) && dirname(dir) !== dir) dir = dirname(dir);
  return join(dir, relative);
}
