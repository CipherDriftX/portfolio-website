---
title: "MCP server token cost: 30 servers measured"
date: 2026-12-23
summary: "The token cost of 30 popular MCP servers: 296 to 51,292 tokens of tool list per turn, median 5,146, before any work. Where it goes and how to cut it."
tags: ["MCP servers"]
draft: false
---

The token cost of an MCP server is paid on every turn. Every tool it offers goes to the model with its name, its description and its JSON schema, and you pay for those tokens before the agent does any work. A long tool list also gives the model more tools to confuse.

I measured this for 30 popular MCP servers, picked by weekly downloads, on 27 November 2026, with the o200k_base tokenizer and each server's default tool set.

## What the tool lists cost

- From 296 tokens (Fetch) to 51,292 tokens (Google Workspace MCP by taylorwilsdon). The median server costs 5,146.
- The five heaviest (Google Workspace, Sentry, MCP Atlassian, Firecrawl, Notion) cost 139,850 tokens together, on every turn.
- 15 of the 30 servers offer more than 20 tools. One offers 118.
- 73% of all the tokens are JSON schema, not descriptions. Shorter descriptions save little. Fewer tools and fewer parameters save a lot.

## What the model has to guess

Of the 806 tools, 359 have a one-sentence description, and 255 have at least one parameter with no description. For those, the model guesses what to pass from the parameter name alone.

## What to do

1. Load only the servers a task needs. Each one costs tokens on every turn, used or not.
2. Turn off the tools you never call. Some servers have a flag for a smaller set (Supabase has `--read-only`).
3. If you maintain a server: describe every parameter, and say when to use each tool, not only what it does.

Each server has its own scorecard with the full numbers on [/mcp-servers/](/mcp-servers/), and [the method](/mcp-servers/method/) says how they were measured. The checker is open source: [mcp-server-evals](https://github.com/CipherDriftX/mcp-server-evals).
