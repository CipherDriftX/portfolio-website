---
name: "Wyatt"
repo: "https://github.com/plarix-ai/wyatt"
lane: safety
order: 2
context: "Plarix"
year: 2026
language: "Rust"
line: "Your coding agent runs your app without seeing your API keys. It gets made-up ones, and a proxy outside its sandbox puts in the real ones."
figures:
  - value: "20/24"
    label: "open source projects whose tests end the same with Wyatt and made-up keys; 2 more need one line in the settings"
  - value: "27 ms"
    label: "added to a shell command, median of 50 runs on an i3 laptop"
stack: ["Rust", "Linux namespaces", "Landlock", "TLS proxy", "Claude Code hooks", "Codex"]
exhibit:
  caption: "wyatt keys in a project with four secrets."
  text: |-
    STRIPE_SECRET_KEY  hidden, goes only to api.stripe.com, files.stripe.com and 2 more
    DATABASE_URL       hidden, Wyatt logs in to ep-cool-1.eu-central-1.aws.neon.tech for the app
    JWT_SECRET         hidden, the app uses a made-up one on this computer
    ACME_TOKEN         hidden, Wyatt asks you once a program wants to send it

    Tested: a command in the sandbox read the env file and got 0 of 4 secrets.
updated: 2026-12-24
---

Claude Code and Codex can read the `.env` of any project they work in. Wyatt gives their commands a copy in which every key is a made-up one of the same length and prefix. When the app calls Stripe, a proxy outside the sandbox puts the real key into that request, and every other site gets the made-up one. It also logs in to remote Postgres and Redis for the app, and signs AWS requests again with the real key. It works from the `.env` you already have, on Linux and in WSL2. How it works and what broke on 29 real projects: [hide API keys from Claude Code](/notes/hide-api-keys-from-claude-code/). How it compares with a deny rule and the built-in sandbox: [does Claude Code read your .env file?](/notes/does-claude-code-read-env-files/)
