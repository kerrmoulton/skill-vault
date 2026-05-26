# skill-vault

`skill-vault` is a lightweight CLI for saving AI Agent skills as timestamped snapshots and reinstalling them across local Agent environments.

## Quick Start

```bash
npm install
npm run build
npm link

sv init --backend local
sv save ./test-fixtures/demo-skill
sv list
sv history demo-skill
sv install demo-skill --to codex
```

## Backends

- `local`: stores snapshots under `~/.skill-vault/local`; useful for immediate use and testing.
- `github`: uses a Git repository cache and pushes snapshot metadata/package files. Configure with `sv init --backend github --repo <git-url-or-owner/repo>`.

For GitHub, authenticate with GitHub CLI first:

```bash
gh auth login
gh auth setup-git
sv init --backend github --repo owner/skill-vault-backend --branch main
```

`skill-vault` stores only the repository name/path in `~/.skill-vault/config.json`. It does not write GitHub tokens into the config file or the cached repository remote URL.

## Implemented MVP Commands

- `sv init`
- `sv save [path] [--name name]`
- `sv list`
- `sv history <name> [--detail]`
- `sv install <name> --to codex|claude|opencode|current|generic [--snapshot id] [--from-history] [--to-path path]`
- `sv restore <name> [--snapshot id] [--to path]`
