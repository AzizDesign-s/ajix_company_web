> **Manual delivery override:** Follow docs/MANUAL_WORKFLOW.md (relative to repository root). Claude provides code and commands in chat only; the user applies files, runs checks and approves each sprint. Any instructions below implying Claude executes or edits are superseded.

# Setup on Windows (PowerShell)

Create an empty GitHub repository named ajix_company_web under your account. Prefer private while developing. Do not initialize it with README, licence or .gitignore if importing history. Do not reuse portfolio production project or environment variables.

In VS Code terminal, from the parent folder of your intended new project (not inside existing portfolio):

```powershell
git clone --branch main --single-branch https://github.com/AzizDesign-s/ajix_tech_web.git ajix_company_web
Set-Location ajix_company_web
git remote rename origin portfolio-source
git remote set-url --push portfolio-source DISABLED
git remote add origin https://github.com/AzizDesign-s/ajix_company_web.git
git remote -v
git status
```

If you already created a folder, it must be empty for cloning into that path; do not delete files to make it empty. Replace target URL with the exact URL shown by GitHub if owner/name differs. The clone imports existing main history, so inspect history for credentials and third-party assets before pushing; if history contains secrets, stop and remediate, do not push. Source push URL is intentionally invalid; never use it. The target repository remains separate, with no production deployment.

Copy CLAUDE.md and docs/ from this pack into the project root (merge docs folder, do not remove existing docs). Review existing AGENTS.md for conflicts; CLAUDE.md governs this task. Copy references/ if desired. Keep README.md from source until Claude updates it with approval; README-SETUP.md is setup instructions only. Do not copy original .env.local or credentials. Open the folder in VS Code and paste START_CLAUDE_PROMPT.md into Claude chat or Claude Code in read-only mode. Attach the documentation if using ordinary Claude chat; a local file is not automatically available there. Apply all proposed files yourself. Review Sprint 01 report before authorizing implementation or first push. If using GitHub CLI, authentication/repo creation is optional; manual web UI is sufficient. No push command needed before audit.
