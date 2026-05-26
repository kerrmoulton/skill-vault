import { VaultConfig } from '../types';
import { GithubGitBackend } from './githubGitBackend';
import { LocalBackend } from './localBackend';
import { VaultBackend } from './types';

export function createBackend(config: VaultConfig): VaultBackend {
  if (config.backend === 'github') return new GithubGitBackend(config);
  return new LocalBackend(config);
}
