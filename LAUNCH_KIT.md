# pg-pii-mcp — Outer-World Launch Kit

## 1. Show HN
**Title:** `Show HN: pg-pii-mcp – Zero-dep PII-masking MCP proxy & CI drift gate for AI agents`
**URL:** `https://themoonlightlabs.github.io/pg-pii-mcp/`
**First Comment:**
> Teams giving Claude Code / Codex / MCP agents read-only Postgres access keep hitting two problems: (1) real emails, SSNs, IBANs, and phone numbers still leak into LLM prompts, and (2) schema migrations introduce unmasked PII columns ("masking drift").
>
> `pg-pii-mcp` is a zero-dependency Node.js CLI + stdio JSON-RPC 2.0 MCP server (`mask_rows`, `check_pii_drift`) + browser playground that masks PII inline and gives you a 1-command CI drift gate (`npx pg-pii-mcp check`).
>
> Repo: https://github.com/TheMoonlightLabs/pg-pii-mcp — feedback & edge-case regexes welcome!

## 2. Reddit (`r/devops`, `r/PostgreSQL`, `r/ClaudeAI`)
**Title:** `Built a zero-dep PII-masking MCP proxy & CI drift gate so AI coding agents don't leak Postgres emails/SSNs/IBANs`
**Body:** Lead with the 2 concrete failure modes (read-only role still leaks PII into prompts; migrations cause masking drift), link the zero-upload browser playground (`https://themoonlightlabs.github.io/pg-pii-mcp/`), and show the 1-line `npx pg-pii-mcp check` CI command.

## 3. X / Twitter Launch Thread (3 posts)
1. Hook: Read-only Postgres roles don't stop AI coding agents from leaking customer emails, SSNs & IBANs into LLM context. Meet `pg-pii-mcp` — zero-dep CLI + stdio MCP proxy + CI drift gate. Live playground: https://themoonlightlabs.github.io/pg-pii-mcp/
2. Demo: `npx pg-pii-mcp check` fails CI on unmasked PII; `npx pg-pii-mcp serve` exposes `mask_rows` & `check_pii_drift` over stdio JSON-RPC 2.0.
3. CTA: Open-source MIT, zero dependencies, 100% local. Repo: https://github.com/TheMoonlightLabs/pg-pii-mcp

## 4. External Directory Submission Checklist
- [ ] awesome-mcp-servers (GitHub PR)
- [ ] mcp.so / Smithery.ai / Glama MCP directory
- [ ] Hacker News (Show HN)
- [ ] Dev.to / Lobste.rs (with technical writeup on masking drift)
