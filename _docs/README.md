# 📚 Zmili Documentation

Welcome to the documentation for this repository. This documentation is automatically generated and maintained by Woden Docbot.

![Files Documented: 3](https://img.shields.io/badge/Files_Documented-3-blue) ![Coverage: 60%](https://img.shields.io/badge/Coverage-60%25-yellow) ![Last Updated: 2026-12-30](https://img.shields.io/badge/Last_Updated-2026--12--30-gray)

## 🔗 Quick Links

[📂 tests](./tests/README.md)


---

> A lightweight JavaScript-based chat agent and deployment bundle that routes conversations to multiple AI providers and runs as a Cloudflare Workers deployment with GitHub-integrated repo tools.



## 📖 Overview

Zmili is the repository for a "lite" chat application packaged for Cloudflare Workers. The code present centers on an AI routing engine (ai-router.js) that provides adapters for Workers AI and several external providers, a deployable worker entry (worker.js / wrangler.jsonc), and client features exposed under the lite/ subtree for repository and tool integrations.

The project includes test suites (tests/) that use Node's test runner to validate core agent logic. The README documents deployment via Cloudflare Builds, GitHub OAuth integration, a PWA mobile button, and a configurable AI_ROUTER_MODE and AI_DATA_POLICY for controlling provider use. The stack is JavaScript with Node-based tests and targets Cloudflare Workers for runtime.


### 🧩 Key Components

| Component | Purpose | Technologies |
| --- | --- | --- |
| **ai-router.js** | Provides adapters for multiple AI providers, selects provider order and fallback behavior, and enforces data policy and mock/live modes. | `JavaScript` |
| **worker.js** | The deployable Cloudflare Workers entry file referenced by the repository for publishing the lite site and chat runtime. | `JavaScript` |
| **tests/** | Contains Node test suites that exercise runtime behavior and the agent loop (uses node:test and node:assert/strict). | `JavaScript`, `node:test`, `node:assert/strict` |
| **lite/repo.js** | Part of the lite client functionality around the "My repositories" feature and GitHub interactions mentioned in the README. | `JavaScript` |
| **wrangler.jsonc** | Configuration file used with the Cloudflare Workers deployment (listed as part of files published when deploying). | `JavaScript` |




**Component Architecture:**

```mermaid
graph TD
    C0[ai-router.js]
    C1[worker.js]
    C2[tests/]
    C3[lite/repo.js]
    C4[wrangler.jsonc]
    C0 --> C1
    C1 --> C2
    C2 --> C3
```

### 🏗️ Architecture

A JavaScript codebase with a small deployable worker (worker.js + wrangler.jsonc), a multi-provider ai-router module, lite/ client tooling for repo features, and Node-based tests under tests/ — designed to run on Cloudflare Workers and validated with Node's test runner.

### 💡 Use Cases

- ✦ Chat interface running on Cloudflare Workers with configurable AI provider routing
- ✦ Editing or creating files in GitHub via a 'My repositories' flow and PR-based workflow
- ✦ Local and automated testing of agent logic using Node's test framework
- ✦ Progressive web app access (mobile PWA button) for the chat client



### 🔧 Technologies


**Languages:** ![JavaScript](https://img.shields.io/badge/JavaScript-blue)
![node:test](https://img.shields.io/badge/node%3Atest-blue) ![node:assert/strict](https://img.shields.io/badge/node%3Aassert%2Fstrict-blue)

---

## 📑 Documentation Sections

### [tests](./tests/README.md)
Contains test suites that verify behavior of application components using Node's test framework and assertions.


This directory contains test code that validates runtime behavior.

**Documented so far:** 1 of 2 source files

### Files at the repository root

- [agent-core.js](./agent-core.js.md)
- [worker.js](./worker.js.md)

---

## 📊 Documentation Statistics

- **Files Documented**: 3
- **Directories**: 2
- **Coverage**: 60%
- **Eligible Source Files**: 5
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