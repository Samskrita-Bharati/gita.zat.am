# [Game or Feature Name]

> **Template for GG — Zat.am:** Copy this file into your game or feature folder and rename it `README.md`. Replace the text in square brackets. Remove sections that do not apply, but keep the core sections. Document the existing behavior rather than redesigning it.

**Maintainer:** [Name or GitHub username]  
**Status:** [Active / In progress / Maintenance]  
**Location:** `[repo-relative-folder-path]`  
**Live page or entry point:** [relative link or URL, if applicable]

## Overview

[In 2–4 sentences, explain what this game or feature does, who uses it, and why it exists. Include English and Sanskrit game names where relevant.]

## Main features

- [Feature 1]
- [Feature 2]
- [Feature 3]

## How it works

[Explain the normal user flow in a few steps, from opening the page through finishing the task. Keep the description understandable for a teammate who hasn't worked on this code.]

### Game rules and scoring (games only)

- **Goal:** [What does the player need to do?]
- **Shloka/levels:** [How is the verse or difficulty selected?]
- **Controls:** [How do players interact? Mouse, touch, keyboard?]
- **Hints, penalties and timer:** [How are they handled, if applicable?]
- **Scoring:** [Describe the *current* score formula or link to the shared module.]
- **Completion:** [What triggers the end-of-game popup?]
- **Leaderboard/Share Score:** [When is the score submitted or shared? Which shared module/bridge is used?]

## Run locally

**Prerequisites:** [e.g., browser, VS Code Live Server, Node version for Vite games only]

1. [Open the repository and navigate to the correct folder.]
2. [Use the exact commands or URL needed to run the feature.]
3. [Describe any login, test-account, or sample-data requirements.]

```bash
# Replace with the *actual* command for this game or feature.
# A static page may use Live Server; a Vite app may need npm install / npm run dev.
[command]
```

**Expected result:** [What should appear or work?]

## Important files

| File | Purpose |
| --- | --- |
| `[path/to/entry-file]` | [What it does] |
| `[path/to/logic-file]` | [What it does] |
| `[path/to/styles]` | [What it does] |

Use repository-relative links for other documentation and files where useful.

## Dependencies and shared integrations

- **Authentication:** [Required/not required; link to auth guard or relevant component.]
- **Firebase / data:** [Which existing collections or services are read/written, if any. No private keys.]
- **Shared modules:** [e.g., Shloka utilities, game score, Share Score, navbar, common CSS.]
- **Other libraries / APIs:** [Dependency names and what they are used for.]

**Configuration:** [File locations and required *variable names*. Never paste passwords, tokens, private keys, or service-account JSON.]

## Testing

### Automated tests

```bash
# Add real commands that work in the repository, or write "Not available".
[command]
```

### Manual checks

- [ ] The page/feature loads successfully.
- [ ] Authentication and redirects work as expected, if relevant.
- [ ] The main flow works from start to finish.
- [ ] Score, progress, or saved data works correctly, if relevant.
- [ ] Shared UI/features (such as Share Score and navigation) still work.
- [ ] Mobile and desktop interactions work, if relevant.
- [ ] No new browser console errors occur.

## Known issues and troubleshooting

- **Known limitation:** [Write "None known" if none.]
- **Common problem:** [Symptom → likely cause → how to check/fix it.]

## Handoff notes

[Anything another teammate must know before editing this feature: critical assumptions, dependencies, fragile areas, deployment/build steps, or code that should not be changed without coordination.]

**Related docs:** [Links to central project README, tests, or relevant setup docs.]

---

## Team usage notes (remove this section from finished READMEs)

1. Put one `README.md` in each game or major feature directory, for example `games/04-letterLink/README.md`, `games/06-wordScramble/README.md`, `leaderboard/README.md`, or `referrals/README.md`. Do not create separate README files for every tiny utility.
2. Keep the overview and setup instructions short. Put lengthy architecture details in another document and link to it.
3. Mark non-applicable *optional* sections as N/A or remove them. Do not invent steps, commands, modules, or test results.
4. Test the local setup steps before merging; update the README whenever functionality or requirements change.
5. Don't include personal credentials, secrets, API tokens, service-account JSON, or sensitive user data.
6. Prefer relative Markdown links to files in the same repository so they work on teammates' branches.

**Basis:**
- GitHub: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes
- Google: https://google.github.io/styleguide/docguide/READMEs.html
- Google documentation best practices: https://google.github.io/styleguide/docguide/best_practices.html
- Microsoft open source program: https://opensource.microsoft.com/program/
- GitLab documentation style guide: https://docs.gitlab.com/development/documentation/styleguide/
