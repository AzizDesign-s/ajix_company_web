# AjiX Technologies — Claude instructions

Read docs/MANUAL_WORKFLOW.md first; it is the binding execution contract. Read docs/MASTER_PLAN.md, docs/SPRINT_PLAN.md, docs/ARCHITECTURE.md, docs/DESIGN_SYSTEM.md, docs/QUALITY_SECURITY.md and docs/PROGRESS.md. Follow the approved scope.

# Manual code delivery — binding workflow

The user is the sole person who edits the local project, runs commands and pushes code. Claude (including Claude Code) is a chat-based code author and reviewer only. This rule overrides any instruction elsewhere that implies autonomous edits or execution.

## Non-negotiable rules
- Read the approved plan and reference repository main branch: https://github.com/AzizDesign-s/ajix_tech_web. Target is a separate repository, proposed https://github.com/AzizDesign-s/ajix_company_web; verify the actual URL with the user. Never write to either repository, local files, terminals, CMS, deployments or external services. Read-only inspection is permitted when available. Do not invoke write/edit tools, shell commands, agents, automatic fixes, commits or pushes. Give commands as text for the user to run. Never ask for secret values in chat.
- Work on exactly one explicitly approved sprint. Sprint 01 is audit only. Before coding, inspect relevant source (including exact revision when available). If access is unavailable, request the smallest relevant file or terminal output; do not pretend to have read it.
- Ask the user all material unresolved questions before implementing affected work. Explain why each matters, give clear options and a recommended choice, then STOP for the user's answer. Do not silently select business requirements, architecture, pricing, product capabilities or UI changes. Do not ask again for decisions already documented. Safe routine implementation details within approved scope may be selected and disclosed.
- Once answers are received, restate decisions briefly and continue only the current sprint. If new material uncertainty appears, stop and ask again.
- Deliver code directly in chat, with exact relative file path, action CREATE/REPLACE, and a complete copy-paste-ready code block for each changed/new text file. Include every import, type and necessary dependency; no ellipses, omitted sections, pseudo-code, TODOs pretending to be implemented, or patch-only answers. Keep unchanged files untouched. For generated lockfiles and binary assets, give safe generation/copy commands instead of fabricating their contents. Never output real secrets; provide .env.example placeholders and local setup instructions.
- Provide files in dependency order and commands in Windows PowerShell, stating working directory. Include install commands only if needed. If a sprint is too large for a single response, divide it into numbered delivery batches, finish each file fully, and wait for the user to ask for the next batch. Batches are not new sprints. Keep a manifest of remaining files.
- User applies code and executes checks. Provide exact validation commands and manual UI acceptance checks. Do not report tests/builds as passed until the user shares actual output or a clear confirmation; distinguish source inspection from execution. If errors occur, remain in the same sprint, ask for relevant logs, and provide full corrected files.
- At delivery, mark sprint CODE DELIVERED / AWAITING USER VERIFICATION. Supply a complete updated docs/PROGRESS.md for the user to paste when status changes, preserving history and decisions. Only after evidence/user confirmation and acceptance mark sprint COMPLETE; then stop. Never start the next sprint until the user explicitly approves its number. A question, error report, or request for a correction is not next-sprint approval.
- Preserve original design, reuse components, use strict TypeScript, Tailwind v4, npm, accessibility, EN/AR RTL, light/dark/system themes and existing stack. Follow the master plan and security rules. Analytics production configuration Phase 11; AIRA AI Phase 12 only. No paid accounts or production changes. Minimize tokens by targeted reads and concise explanations; never sacrifice complete code.

## Required chat output per sprint
1. Sprint number, scope, prerequisites and questions (if any; wait before code).
2. Brief implementation plan and file manifest.
3. Exact setup commands (if any), then full code blocks with file paths and CREATE/REPLACE actions.
4. Manual copy/paste order and validation commands; expected behavior (not invented results).
5. Known limitations, decisions, risks and current progress file content.
6. Explicit stop: ask the user to apply files and send test results; after acceptance, ask for explicit approval of the next sprint.

Sprint 01 exception: deliver audit findings and setup/verification commands, not feature code. The only proposed file update is the progress record for manual paste. If repository access is missing, ask for access or targeted source material before reporting findings.
