import fs from 'node:fs/promises';
import path from 'node:path';

export async function pathExists(input: string): Promise<boolean> {
  try {
    await fs.access(input);
    return true;
  } catch {
    return false;
  }
}

export async function ensureDir(input: string): Promise<void> {
  await fs.mkdir(input, { recursive: true });
}

export async function readJson<T>(file: string, fallback?: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8')) as T;
  } catch (err) {
    if (fallback !== undefined) return fallback;
    throw err;
  }
}

export async function writeJson(file: string, value: unknown): Promise<void> {
  await ensureDir(path.dirname(file));
  await fs.writeFile(file, JSON.stringify(value, null, 2) + '\n');
}

export async function removeDir(input: string): Promise<void> {
  await fs.rm(input, { recursive: true, force: true });
}

export async function copyDir(source: string, dest: string): Promise<void> {
  await ensureDir(path.dirname(dest));
  await fs.cp(source, dest, { recursive: true, force: true });
}
