# pg-pii-mcp

Zero-dependency Node.js CLI & stdio JSON-RPC 2.0 MCP proxy that masks PII (emails, SSNs, IBANs, phone numbers) inline and provides a CI masking-drift gate.

## Quickstart

```bash
# CI masking-drift gate (exits 1 if unmasked PII is found)
npx pg-pii-mcp check ./sample.json

# Redact PII inline
npx pg-pii-mcp mask ./sample.json

# Run as stdio MCP server
npx pg-pii-mcp serve
```

## License

MIT
