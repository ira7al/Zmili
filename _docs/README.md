# 📚 Zmili Documentation

Welcome to the documentation for this repository. This documentation is automatically generated and maintained by Woden Docbot.

![Files Documented: 5](https://img.shields.io/badge/Files_Documented-5-blue) ![Coverage: 62%](https://img.shields.io/badge/Coverage-62%25-yellow) ![Last Updated: 2026-12-30](https://img.shields.io/badge/Last_Updated-2026--12--30-gray)

## 🔗 Quick Links

[📂 tests](./tests/README.md)


---

> A lightweight, deployable chat agent runtime (lite) with a multi-provider AI router and test suites, packaged for Cloudflare Workers deployment.



## 📖 Overview

Zmili is the repository's lightweight (lite/) edition of a chat/agent runtime prepared for Cloudflare Workers deployment. The codebase includes a multi-provider AI router (ai-router.js) that provides adapters and ordering/fallback behavior for several AI providers and runs in a default mock/data-deny mode unless explicitly switched to live with secrets.

Major parts include a worker entry (worker.js) and configuration (wrangler.jsonc), a lite/ area with server and repository helpers, and a tests/ directory with node:test suites exercising the agent core and runtime. The stack is implemented in JavaScript with focused unit and integration tests using node:test and node:assert/strict; SQL is present in the tree but not detailed in the README.


### 🧩 Key Components

| Component | Purpose | Technologies |
| --- | --- | --- |
| **ai-router.js** | Provides adapters for multiple AI providers, ordering and fallback logic, and mode/policy controls (mock vs live, and external data policy). | `JavaScript` |
| **worker.js** | Worker entry file that is published to Cloudflare Builds and is used for site deployment via wrangler; the file is listed as part of the deployable surface. | `JavaScript` |
| **lite/** | Contains the lightweight runtime and helper files (e.g. repo.js, server.js, tools.js) used by the published lite edition and referenced as the starting point for builds and local testing. | `JavaScript` |
| **tests/** | Node.js test suites that validate the agent runtime and core loop implementations using node:test and node:assert/strict. | `JavaScript`, `node:test`, `node:assert/strict` |




**Component Architecture:**

```mermaid
graph TD
    C0[ai-router.js]
    C1[worker.js]
    C2[lite/]
    C3[tests/]
    C0 --> C1
    C1 --> C2
    C2 --> C3
```

### 🏗️ Architecture

A Cloudflare Workers–oriented JavaScript project: a deployable worker (worker.js + wrangler.jsonc), a lite/ runtime surface with server and repo helpers, a multi-provider ai-router.js, and a tests/ directory using node:test.

### 💡 Use Cases

- ✦ Chat interface running on Workers AI (lite deployment)
- ✦ Routing AI calls through multiple providers with fallback and policy controls
- ✦ Local and CI testing of agent core and runtime using node:test
- ✦ Editing a public repository via branch + Pull Request workflow (repo features)
- ✦ Progressive Web App download flow (mobile PWA button)



### 🔧 Technologies


**Languages:** ![JavaScript](https://img.shields.io/badge/JavaScript-blue)

**Databases:** ![SQL](https://img.shields.io/badge/SQL-blue)
![node:test](https://img.shields.io/badge/node%3Atest-blue) ![node:assert/strict](https://img.shields.io/badge/node%3Aassert%2Fstrict-blue)

---

## 📑 Documentation Sections

### [tests](./tests/README.md)
Contains Node.js test suites that validate specific behaviors of the agent runtime and core loop implementations using the node:test framework and assertions.


This directory includes two test files that focus on small, focused unit tests and a specific integration-style test of the agent loop. agent-core.test.mjs is a test suite that exercises the runAgentLoop function imported from ../agent-core.js using the node:test framework and node:assert/strict assertions. agent-runtime.test.mjs contains unit tests that validate small pieces of behavior in the…

**Documented so far:** 2 of 3 source files

### Files at the repository root

- [agent-core.js](./agent-core.js.md)
- [agent-runtime.js](./agent-runtime.js.md)
- [worker.js](./worker.js.md)

### Not documented yet

DocBot documents the files each pull request changes. These folders hold code it has not documented so far:

- `migrations` (1 source file)

---

## 📊 Documentation Statistics

- **Files Documented**: 5
- **Directories**: 2
- **Coverage**: 62%
- **Eligible Source Files**: 8
- **Last Updated**: 2026-12-30

---

## 🧭 How to Navigate

> ℹ️ **INFO**
> Each directory has its own README.md with detailed information about that section. Use the breadcrumb navigation at the top of each page to navigate back to parent directories.

### Navigation Features

- **Breadcrumbs** - At the top of each page, showing your current location
- **Directory READMEs** - Each documented folder has its own page
- **File Documentation** - Click through to individual file documentation
- **Search** - Use GitHub's search or your IDE's search functionality

---

## 🤖 About Woden DocBot

This documentation is automatically generated and kept up-to-date by Woden DocBot, an AI-powered documentation assistant. DocBot analyzes code on every pull request and updates documentation to reflect changes.

### Features

- **Automatic Updates** - Documentation updates on every PR
- **Functions and Types** - Listed for Python, TypeScript, JavaScript, Java, C#, Go, Rust, Swift, Kotlin, Ruby, PHP, C, C++ and shell scripts. Other files are described from their text
- **Smart Navigation** - Breadcrumbs, related files, and parent links
- **AI-Powered** - Uses Azure GPT models for intelligent documentation generation

---

*Generated by Woden DocBot for Zmili*