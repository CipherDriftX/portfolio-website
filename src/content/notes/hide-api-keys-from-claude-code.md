---
title: "How to hide API keys from Claude Code and still run your app"
date: 2026-12-24
summary: "Give the agent made-up keys and let a proxy put the real ones in. How Wyatt does it for Claude Code and Codex, and what broke on 29 open source projects."
tags: ["agent safety", "Claude Code", "Codex"]
draft: false
---

To hide API keys from Claude Code and still let it run your app, give it a copy of `.env` with made-up keys, and put the real key into the request after it has left the agent's sandbox. The agent can still start the app, run the tests and call Stripe.

The idea isn't mine. Claude Code has a [masking mode](https://code.claude.com/docs/en/settings-reference#sandbox-credentials) that does this for the files and hosts you list, and [nono](https://github.com/nolabs-ai/nono), [OneCLI](https://github.com/onecli/onecli) and [Agent Vault](https://github.com/Infisical/agent-vault) each have their own version. I wanted one that works from the `.env` I already have, with no list to write. That is [Wyatt](https://github.com/plarix-ai/wyatt): Rust, Apache-2.0, for Claude Code, Codex, or any agent that can start a command.

Then I ran the tests of 29 open source projects under it, which turned up bugs my own test files had missed. If you only read one part, read [that one](#what-broke-on-29-real-projects).

## What the agent sees

```
in your .env         STRIPE_SECRET_KEY=sk_test_h9z2...JoVi
what the agent has   STRIPE_SECRET_KEY=sk_test_wyattVERe...LnNs
what Stripe gets     sk_test_h9z2...JoVi
what others get      sk_test_wyattVERe...LnNs
```

The made-up key has the same length and prefix as the real one, so code that checks the format is happy. Wyatt mounts the copy over `.env` inside the sandbox. Your file isn't touched, and neither is your code.

The agent's commands reach the network through a proxy on your computer, outside the sandbox. When a made-up key shows up in a request to the site it belongs to, the proxy swaps in the real one. If the site repeats the key in its answer, the proxy swaps it back.

So if a poisoned README talks the agent into reading `.env` and posting it somewhere, what gets posted opens nothing.

To swap a key, the proxy has to read the request, so yes, it opens TLS. It does so only for the sites your keys belong to, and for unknown sites as long as there is a key nobody has placed yet. Everything else passes through unread. The certificate authority is made on your computer, only the sandbox trusts it, and its private key never enters the sandbox.

## How it knows where a key belongs

```
$ wyatt keys
STRIPE_SECRET_KEY  hidden, goes only to api.stripe.com, files.stripe.com and 2 more
DATABASE_URL       hidden, Wyatt logs in to ep-cool-1.eu-central-1.aws.neon.tech for the app
JWT_SECRET         hidden, the app uses a made-up one on this computer
ACME_TOKEN         hidden, Wyatt asks you once a program wants to send it
```

It knows about 100 services by the name of the variable or the start of the key. If there is an address with a matching name in the same file, like `ACME_API_URL` next to `ACME_TOKEN`, the key goes there.

That doesn't cover everything. Before building this I looked at the example env files of 76 popular projects that have secrets in them. 82% use at least one service you can tell from the name, but 56% of all the secrets had a name my list couldn't place. For those, Wyatt refuses the request and prints the command that allows it, and you decide once.

The proxy goes by the connection and the site's certificate. It ignores the `Host` header, because the program inside the sandbox writes that.

## Where swapping a header isn't enough

### Postgres and Redis

With SCRAM, Postgres's usual login, the password never crosses the wire, so there is nothing to swap. Inside the sandbox, the database's name points to an address on your own computer. The app logs in there with the made-up password, the proxy logs in to the real server with the real one, and after that it only passes bytes along. Redis works the same way.

### AWS

A request carries a signature made with the secret key, and never the key. The proxy checks the app's signature against the made-up key, the way AWS would, and then signs the request again with the real one.

### Node

`fetch` ignores `HTTPS_PROXY` unless `NODE_USE_ENV_PROXY=1` is set, and versions before 22.21 don't know that variable. Wyatt sets it. On an older Node the made-up key goes out, the site refuses it, and nothing leaks, but the app doesn't work.

## What broke on 29 real projects

I ran each project's own tests twice on GitHub's machines, once as they are and once the way an agent with Wyatt would run them, with made-up keys in the env file. My target was that 90% would end the same.

It was 83%: 20 of 24, among them laravel, koel, BookStack, chatwoot, supabase/auth, NextChat and karakeep. Two more work after one line in the settings, and two fail. The other five I couldn't count, because their tests failed or took too long in my setup without Wyatt too. In the final runs, none of the 29 showed a key to the agent. [The list and the script are in the repo](https://github.com/plarix-ai/wyatt/tree/main/.github/projects).

These are the bugs worth knowing about.

### A server named false

Laravel's default env file has the line `AWS_USE_PATH_STYLE_ENDPOINT=false`. My code looks for an address near each key, saw a name ending in `ENDPOINT`, and read `false` as the name of a local server. Keys for local servers are shown, because they open nothing outside your computer. So in any Laravel project with that line, Wyatt showed the AWS secret key to the agent.

### A prefix I dropped

Laravel's `APP_KEY` starts with `base64:`. The made-up one didn't, and Laravel wouldn't start.

### Apps that check their private key

supabase/auth parses its private key when it starts. My made-up key had the right first and last line and noise in between, so it stopped. Now the app gets a valid RSA, P-256 or Ed25519 key that is [public in the source](https://github.com/plarix-ai/wyatt/tree/main/crates/wyatt-core/made-up). Whatever the app signs with it is refused by everyone else.

### Lists of keys

supabase/auth also takes `DECRYPTION_KEYS=abc:<key>,old:<key>`. A value with a comma in it didn't look like a key to me, so Wyatt showed the whole list. I fixed this one on the day of the release, and it bothers me, because it means there are probably other shapes I haven't seen.

### Chrome

Chrome wants to write its settings into the home folder, which is read-only in the sandbox, so it didn't start. It gets a folder of its own now.

### Still failing

The two that still fail are gpt4free, which starts Chrome with Chrome's own sandbox inside mine, and hermes-desktop, where 1 of 4,146 tests hands a file to a user that doesn't exist in the sandbox.

## What it can't do

- An agent that can use your key can still use it. It can't read the Stripe key, but it can ask Stripe for a refund. Use test keys, or keys with few rights.
- MySQL, MongoDB and SMTP logins get the made-up password and fail. `wyatt keys` tells you which ones.
- Java and some gRPC programs ignore the proxy settings, so their requests are refused.
- The agent can't use Docker, because a container runs outside the sandbox and can mount any folder.
- Only env files and exported variables are handled. A key in `config.json` or in an old commit is ordinary text to it.
- Linux and WSL2 only. On macOS it still fails some of its own tests, so there is no Mac download.

The [limitations page](https://github.com/plarix-ai/wyatt/blob/main/docs/LIMITATIONS.md) is longer than this list.

It costs about 27 ms per shell command on my laptop, an i3-1115G4.

## Try it on a project

```
curl -fsSL https://raw.githubusercontent.com/plarix-ai/wyatt/main/install.sh | sh
wyatt init claude      # or: wyatt init codex
wyatt keys             # every key, and where it may go
wyatt keys --test      # asks each known site with the real key and the made-up one
```

The script installs to `~/.local/bin` without sudo and checks the download. `wyatt uninstall claude` takes the hooks out again.

If you want to see how it does against a deny rule and Claude Code's own sandbox, I [ran the same seven steps under each of them](/notes/does-claude-code-read-env-files/).

2.0.0 came out today. If it shows a key it should have hidden, or your app stops working under it, please [open an issue](https://github.com/plarix-ai/wyatt/issues) with the shape of the value (never the value). After the list bug, that is the report I want most.
