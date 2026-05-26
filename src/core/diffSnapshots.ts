import { FileEntry } from '../types';

export function changedFiles(previous: FileEntry[] | undefined, current: FileEntry[]): string[] {
  if (!previous) return current.map((file) => file.path);
  const before = new Map(previous.map((file) => [file.path, file.hash]));
  const after = new Map(current.map((file) => [file.path, file.hash]));
  const changed = new Set<string>();
  for (const file of current) {
    if (before.get(file.path) !== file.hash) changed.add(file.path);
  }
  for (const file of previous) {
    if (!after.has(file.path)) changed.add(file.path);
  }
  return [...changed].sort();
}
