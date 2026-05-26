import os from 'node:os';
import path from 'node:path';

export function expandHome(input: string): string {
  if (input === '~') return os.homedir();
  if (input.startsWith('~/')) return path.join(os.homedir(), input.slice(2));
  return input;
}

export function resolvePath(input: string): string {
  return path.resolve(expandHome(input));
}

export function toPosixPath(input: string): string {
  return input.split(path.sep).join('/');
}

export function displayPath(input: string): string {
  const home = os.homedir();
  if (input === home) return '~';
  if (input.startsWith(home + path.sep)) return '~/' + input.slice(home.length + 1);
  return input;
}
