# 📚 Zmili Documentation

Welcome to the documentation for this repository. This documentation is automatically generated and maintained by Woden Docbot.

![Files Documented: 3](https://img.shields.io/badge/Files_Documented-3-blue) ![Coverage: 27%](https://img.shields.io/badge/Coverage-27%25-orange) ![Last Updated: 2026-12-30](https://img.shields.io/badge/Last_Updated-2026--12--30-gray)

## 🔗 Quick Links

[📂 tests](./tests/README.md)


---

> A Cloudflare Workers–based AI chat Worker that composes an agent core, runtime, and a multi-provider AI router for configurable model routing and testing.



## 📖 Overview

Zmili is a Worker-oriented JavaScript project whose published entry is worker.js and that composes agent-core.js, agent-runtime.js and ai-router.js. The ai-router implements adapters for multiple AI providers (Cloudflare Workers AI, OpenAI Responses, Anthropic Messages, and Hugging Face Inference) with configurable provider order and fallback behavior; its default mode is a mock with AI_DATA_POLICY=deny and real providers are enabled only with AI_ROUTER_MODE=live and explicit provider keys. The repo includes a tests directory with a test suite that exercises runAgentLoop from agent-core.js, and a SOURCE-OF-TRUTH document (docs/SOURCE-OF-TRUTH.md). A legacy snapshot (zameely-checkpoint-v10.zip / lite/) is present but documented as not the source for the published Worker.


### 🧩 Key Components

| Component | Purpose | Technologies |
| --- | --- | --- |
| **worker.js** | Published Cloudflare Worker entry point for the multi-module Worker build; imports the agent core, runtime, and ai-router. | `JavaScript` |
| **agent-core.js** | Contains the agent core logic (runAgentLoop is exercised by tests in the repository). | `JavaScript` |
| **agent-runtime.js** | Provides runtime support used by the agent components imported by the Worker entry. | `JavaScript` |
| **ai-router.js** | Multi-provider adapter layer that routes requests to Cloudflare Workers AI, OpenAI Responses, Anthropic Messages, and Hugging Face Inference providers with configurable order, fallback, and data policy. | `JavaScript` |
| **tests** | Automated tests (agent-core.test.mjs) that validate runAgentLoop behavior in agent-core.js. | `JavaScript` |
| **docs/SOURCE-OF-TRUTH.md** | Authoritative guidance for which files are the true source for the published Worker and warnings about legacy builds. | `JavaScript` |
| **lite/ (inside zameely-checkpoint-v10.zip)** | Legacy snapshot (legacy v10) referenced for history; not the source for the current published Worker and its build outputs should not be used in production. | `JavaScript` |




**Component Architecture:**

```mermaid
graph TD
    C0[worker.js]
    C1[agent-core.js]
    C2[agent-runtime.js]
    C3[ai-router.js]
    C4[tests]
    C5[docs/SOURCE-OF-TRUTH.md]
    C6[lite/ (inside zameely-checkpoint-v10.zip)]
    C0 --> C1
    C1 --> C2
    C2 --> C3
```

### 🏗️ Architecture

A Cloudflare Worker entry (worker.js) imports an agent core and runtime plus an ai-router that selects among multiple AI providers; tests validate core agent loop behavior and docs/SOURCE-OF-TRUTH.md marks the canonical source.

### 💡 Use Cases

- ✦ Running an AI chat Worker on Cloudflare Workers with configurable multi-provider routing
- ✦ Testing and validating agent run loop behavior via the test suite



### 🔧 Technologies


**Languages:** ![JavaScript](https://img.shields.io/badge/JavaScript-blue)

**Databases:** ![SQL](https://img.shields.io/badge/SQL-blue)

---

## 📑 Documentation Sections

### [tests](./tests/README.md)
Contains test suites that validate behavior of agent-core functionality, focusing on exercising the runAgentLoop behavior through test code.


This directory (as seen) contains a test suite file named agent-core.test.mjs.

**Documented so far:** 1 of 5 source files

### Files at the repository root

- [agent-core.js](./agent-core.js.md)
- [worker.js](./worker.js.md)

### Not documented yet

DocBot documents the files each pull request changes. These folders hold code it has not documented so far:

- `migrations` (1 source file)

---

## 📊 Documentation Statistics

- **Files Documented**: 3
- **Directories**: 2
- **Coverage**: 27%
- **Eligible Source Files**: 11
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