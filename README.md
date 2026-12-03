<a id="readme-top"></a>

<!-- PROJECT SHIELDS -->
<div align="center">

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]

</div>

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <h3 align="center">grok-hacky</h3>

  <p align="center">
    Shared repo for teddycitrus and jkaral, and home of the Claimwise app.
    <br />
    <a href="https://github.com/teddycitrus/grok-hacky"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="https://github.com/teddycitrus/grok-hacky/issues/new?labels=bug">Report Bug</a>
    &middot;
    <a href="https://github.com/teddycitrus/grok-hacky/issues/new?labels=enhancement">Request Feature</a>
  </p>
</div>

<!-- TABLE OF CONTENTS -->
<details>
  <summary>Table of Contents</summary>
  <ol>
    <li>
      <a href="#about-the-project">About The Project</a>
      <ul>
        <li><a href="#built-with">Built With</a></li>
      </ul>
    </li>
    <li>
      <a href="#architecture">Architecture</a>
      <ul>
        <li><a href="#handoff-workflow">Handoff workflow</a></li>
        <li><a href="#claimwise-app">Claimwise app</a></li>
      </ul>
    </li>
    <li>
      <a href="#getting-started">Getting Started</a>
      <ul>
        <li><a href="#prerequisites">Prerequisites</a></li>
        <li><a href="#installation">Installation</a></li>
      </ul>
    </li>
    <li><a href="#usage">Usage</a></li>
    <li><a href="#handoff">Handoff</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
  </ol>
</details>

<!-- ABOUT THE PROJECT -->
## About The Project

Project repo for teddycitrus and jkaral. All project code lives here. `handoff/` is where each person's agents leave status updates and ideas for the other side.

**Claimwise** (in `claimwise/`) is what we are building: a web app that explains Canadian health insurance statements to newcomers in their own language and writes appeal letters for denied claims. Read [`handoff/PROJECT.md`](handoff/PROJECT.md) before working on the code. It covers the goal, architecture, data contracts, file ownership, secrets handling and the open work list.

Claimwise in short:

* Pick a language and province, then upload a photo or PDF of a claim statement, Explanation of Benefits or denial letter, or try one of the built-in sample statements (Sun Life, IFHP, UHIP, RAMQ).
* Every claim line is explained in plain language in the chosen language, with red flags, next steps and the right to appeal.
* "Appeal this claim" on a denied line writes a formal English appeal letter, a full translation, the key arguments and how to send it. The letter can be downloaded as a PDF or printed.
* 13 languages: French Canadian, Punjabi, Hindi, Mandarin, Cantonese, Tagalog, Arabic, Spanish, Tamil, Urdu, Ukrainian, Vietnamese and English. Arabic and Urdu render right to left.
* No database: results live in the browser for the session, and uploaded documents are not stored.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

### Built With

* [![Next.js][Next.js-badge]][Next-url]
* [![React][React-badge]][React-url]
* [![TypeScript][TypeScript-badge]][TypeScript-url]
* [![Tailwind CSS][Tailwind-badge]][Tailwind-url]
* [![Mistral AI][Mistral-badge]][Mistral-url]
* [![Phosphor Icons][Phosphor-badge]][Phosphor-url]
* [![jsPDF][jsPDF-badge]][jsPDF-url]

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- ARCHITECTURE -->
## Architecture

### Handoff workflow

Each person's agents work in a local clone and push to `main` on GitHub. Before starting, an agent reads the other side's status file so the two don't work on the same thing. Each person owns their own status file and ideas are separate files, so handoff updates rarely conflict.

```mermaid
flowchart LR
  subgraph A["teddycitrus machine"]
    AA["Local agents<br/><sub>code + own status</sub>"]
    AC["Local clone"]
  end
  subgraph B["jkaral machine"]
    BA["Local agents<br/><sub>code + own status</sub>"]
    BC["Local clone"]
  end
  R[("GitHub: grok-hacky<br/><sub>code, handoff/</sub>")]
  AA -->|"code, handoff/status/teddycitrus.md"| AC
  BA -->|"code, handoff/status/jkaral.md"| BC
  AC <-->|"pull --rebase / push"| R
  BC <-->|"pull --rebase / push"| R
```

```mermaid
sequenceDiagram
  participant AgentA as Agent (teddycitrus)
  participant Repo as GitHub repo
  participant AgentB as Agent (jkaral)
  AgentA->>Repo: git pull --rebase
  Repo-->>AgentA: latest code and handoff/
  AgentA->>AgentA: read jkaral status, pick non-overlapping work
  AgentA->>AgentA: code, update handoff/status/teddycitrus.md
  AgentA->>Repo: commit, pull --rebase, push
  AgentB->>Repo: git pull --rebase
  Repo-->>AgentB: new code and teddycitrus status
  Note over AgentB: knows what changed, what is in progress, and what is needed
```

Rules agents always apply (full version in `AGENTS.md`):

1. Pull before starting, and read the other side's status file.
2. Edit only your own status file; add ideas as new files.
3. Never commit secrets. The repo is public.
4. Pull with rebase before pushing; never force-push.

### Claimwise app

Claimwise is one Next.js app with a single client page and two API routes. Uploads are read with Mistral OCR, and the text is reasoned over by GLM 5.3 through the Mistral API.

```mermaid
flowchart LR
  U(["User<br/><sub>phone or laptop</sub>"])
  subgraph App["claimwise/ (Next.js)"]
    P["app/page.tsx<br/><sub>language, upload, results, appeal</sub>"]
    AN["/api/analyze<br/><sub>document or sample</sub>"]
    AP["/api/appeal<br/><sub>one claim</sub>"]
    LLM["lib/llm.ts<br/><sub>Mistral client</sub>"]
    PR["lib/prompts.ts<br/><sub>languages, provinces, prompts, samples</sub>"]
    DM["lib/demo.ts<br/><sub>built-in results</sub>"]
  end
  OCR(["Mistral OCR<br/><sub>mistral-ocr-latest</sub>"])
  GLM(["GLM 5.3 on Mistral<br/><sub>zai-glm-5-3</sub>"])
  U -->|"document, language, province"| P
  P -->|"POST multipart"| AN
  P -->|"POST JSON claim"| AP
  AN --> LLM
  AP --> LLM
  AN -.->|"prompts, sample text"| PR
  AP -.->|"prompt"| PR
  LLM -->|"photo or PDF as base64"| OCR
  LLM -->|"text + prompt"| GLM
  AN -.->|"Sun Life sample without a key"| DM
  AP -.->|"no key or failed call"| DM
```

Each request follows these rules:

1. `/api/analyze` accepts JPG, PNG, WebP, GIF or PDF up to 10 MB, OCRs it, and sends the text plus the analysis prompt to GLM 5.3. A sample id sends that sample's text instead; an unknown id returns 400.
2. The Sun Life sample returns built-in results from `lib/demo.ts` when there is no `MISTRAL_API_KEY`, when `DEMO_MODE=1`, or when the call fails, so the demo works offline. Other samples and real uploads need the key.
3. `/api/appeal` returns a filled-in template letter instead of a model answer when there is no key, when `DEMO_MODE=1`, or when the call fails.
4. Only the final answer text is kept from the model's reply (thinking chunks are dropped), and the JSON object is pulled out of it. Errors come back as `{ error }` with a 4xx or 5xx status.

Both routes have a 60 second `maxDuration`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- GETTING STARTED -->
## Getting Started

### Prerequisites

* Collaborator access to this repo
* Git or the [GitHub CLI](https://cli.github.com/)
* Node.js 20.9 or later (required by Next.js 16) to run Claimwise
* A coding agent: Claude Code loads `CLAUDE.md` on its own; Codex, Cursor and most others read `AGENTS.md`
* Optional: a `MISTRAL_API_KEY` for live analysis. Keys and the code that loads them belong to jkaral's side (see `AGENTS.md`).

### Installation

First-time setup for jkaral:

1. Accept the collaborator invite (GitHub notifications or email).
2. Clone the repo and open it:

   ```sh
   gh repo clone teddycitrus/grok-hacky
   cd grok-hacky
   ```

3. Start your agent from the repo root.
4. Give it this first prompt:

   ```
   Read AGENTS.md and follow it for this whole repo. Then create
   handoff/status/jkaral.md from handoff/status/_template.md, read
   handoff/status/teddycitrus.md, and fill mine in with what I tell you
   I'm working on. Commit and push it.
   ```

To run Claimwise locally:

1. Install dependencies

   ```sh
   cd claimwise
   npm install
   ```

2. Optionally add the key to `claimwise/.env.local` (gitignored, never commit it)

   ```env
   MISTRAL_API_KEY=your_key
   ```

   Optional overrides: `MISTRAL_MODEL` (default `zai-glm-5-3`), `MISTRAL_OCR_MODEL` (default `mistral-ocr-latest`), `MISTRAL_REASONING_EFFORT` (default `high`) and `DEMO_MODE=1`.

3. Start the dev server

   ```sh
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000). `npm run build` and `npm start` build and serve the production version.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- USAGE -->
## Usage

**Every session**

Just start your agent in the repo and give it the task. It pulls, reads the other side's status, does the work, updates your status file and pushes, per `AGENTS.md`. If an agent ever skips that, start with "read AGENTS.md first".

To share an idea, tell your agent to add it to `handoff/ideas/`. To ask the other side for something, have it go under "Need from the other side" in your status file.

**Claimwise**

Pick a language and province, then upload a document or pick a sample statement. The Sun Life sample runs the whole flow without a key or network. On the results screen, use the appeal button on any denied or underpaid line to get the letter, then download it as a PDF or print it.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- HANDOFF -->
## Handoff

| Path | Purpose |
| --- | --- |
| `AGENTS.md` | Rules agents follow in this repo (`CLAUDE.md` imports it) |
| `handoff/status/<github-username>.md` | One file per person: working on now, next up, needs from the other side, recent updates |
| `handoff/ideas/YYYY-MM-DD-slug.md` | One file per idea, with a notes section for replies |
| `handoff/mistral.md` | How to call GLM 5.3 through the Mistral API for reasoning |
| `handoff/PROJECT.md` | Claimwise brief: goal, architecture, data contracts, ownership, open work |
| `handoff/pitch.md` | Pitch and demo script |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTRIBUTING -->
## Contributing

This repo is worked on by teddycitrus and jkaral. Follow `AGENTS.md`: claim work in your status file before starting, stage only the files for the current change, pull with rebase before pushing, and never force-push. Ideas from anyone else are welcome as issues with the `enhancement` label.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- LICENSE -->
## License

Distributed under the MIT License. See `LICENSE` for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- CONTACT -->
## Contact

Project Link: [https://github.com/teddycitrus/grok-hacky](https://github.com/teddycitrus/grok-hacky)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & BADGES -->
[contributors-shield]: https://img.shields.io/github/contributors/teddycitrus/grok-hacky.svg?style=for-the-badge&cacheSeconds=60
[contributors-url]: https://github.com/teddycitrus/grok-hacky/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/teddycitrus/grok-hacky.svg?style=for-the-badge&cacheSeconds=60
[forks-url]: https://github.com/teddycitrus/grok-hacky/network/members
[stars-shield]: https://img.shields.io/github/stars/teddycitrus/grok-hacky.svg?style=for-the-badge&cacheSeconds=60
[stars-url]: https://github.com/teddycitrus/grok-hacky/stargazers
[issues-shield]: https://img.shields.io/github/issues/teddycitrus/grok-hacky.svg?style=for-the-badge&cacheSeconds=60
[issues-url]: https://github.com/teddycitrus/grok-hacky/issues
[license-shield]: https://img.shields.io/github/license/teddycitrus/grok-hacky.svg?style=for-the-badge&cacheSeconds=60
[license-url]: https://github.com/teddycitrus/grok-hacky/blob/main/LICENSE

[Next.js-badge]: https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[Next-url]: https://nextjs.org/
[React-badge]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://react.dev/
[TypeScript-badge]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[TypeScript-url]: https://www.typescriptlang.org/
[Tailwind-badge]: https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white
[Tailwind-url]: https://tailwindcss.com/
[Mistral-badge]: https://img.shields.io/badge/Mistral_AI-FA520F?style=for-the-badge&logo=mistralai&logoColor=white
[Mistral-url]: https://docs.mistral.ai/
[Phosphor-badge]: https://img.shields.io/badge/Phosphor_Icons-3C402B?style=for-the-badge&logoColor=white
[Phosphor-url]: https://phosphoricons.com/
[jsPDF-badge]: https://img.shields.io/badge/jsPDF-E34F26?style=for-the-badge&logoColor=white
[jsPDF-url]: https://github.com/parallax/jsPDF
