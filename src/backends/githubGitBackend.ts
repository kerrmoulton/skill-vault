import path from 'node:path';
import simpleGit, { SimpleGit } from 'simple-git';
import { Manifest, Registry, SkillIndex, VaultConfig } from '../types';
import { VaultBackend } from './types';
import { ensureDir, pathExists, readJson, writeJson } from '../utils/fs';

export class GithubGitBackend implements VaultBackend {
  label: string;
  private repoDir: string;
  private git?: SimpleGit;

  constructor(private readonly config: VaultConfig) {
    this.repoDir = path.join(config.cacheDir, 'repo');
    this.label = `github:${config.repo ?? '(unconfigured)'}`;
  }

  async prepare(): Promise<void> {
    if (!this.config.repo) {
      throw new Error('GitHub backend requires config.repo. Run sv init --backend github --repo <repo>.');
    }
    await ensureDir(this.config.cacheDir);
    if (!(await pathExists(path.join(this.repoDir, '.git')))) {
      const url = this.normalizeRepoUrl(this.config.repo);
      await simpleGit().clone(url, this.repoDir, ['--branch', this.config.branch]);
    } else {
      await this.getGit().pull('origin', this.config.branch);
    }
    await this.writeRegistry(await this.readRegistry());
  }

  async readRegistry(): Promise<Registry> {
    return readJson<Registry>(path.join(this.repoDir, 'registry.json'), {
      schema: 1,
      skills: {}
    });
  }

  async writeRegistry(registry: Registry): Promise<void> {
    await writeJson(path.join(this.repoDir, 'registry.json'), registry);
  }

  async readSkillIndex(name: string): Promise<SkillIndex | null> {
    try {
      return await readJson<SkillIndex>(path.join(this.repoDir, 'skills', name, 'skill.json'));
    } catch {
      return null;
    }
  }

  async writeSkillIndex(index: SkillIndex): Promise<void> {
    await writeJson(path.join(this.repoDir, 'skills', index.name, 'skill.json'), index);
  }

  snapshotDir(name: string, snapshotId: string): string {
    return path.join(this.repoDir, 'skills', name, 'snapshots', snapshotId);
  }

  packagePath(name: string, snapshotId: string): string {
    return path.join(this.snapshotDir(name, snapshotId), 'package.tgz');
  }

  manifestPath(name: string, snapshotId: string): string {
    return path.join(this.snapshotDir(name, snapshotId), 'manifest.json');
  }

  async readManifest(name: string, snapshotId: string): Promise<Manifest> {
    return readJson<Manifest>(this.manifestPath(name, snapshotId));
  }

  async commit(message: string): Promise<void> {
    await this.getGit().add('.');
    const status = await this.getGit().status();
    if (status.files.length === 0) return;
    await this.getGit().commit(message);
    await this.getGit().push('origin', this.config.branch);
  }

  private normalizeRepoUrl(repo: string): string {
    if (repo.includes('://') || repo.startsWith('git@')) return repo;
    return `https://github.com/${repo}.git`;
  }

  private getGit(): SimpleGit {
    this.git ??= simpleGit(this.repoDir);
    return this.git;
  }
}
