# cliAgent

This CLI keeps the Claude Agent SDK for its built-in tools and routes model
requests through LiteLLM to NVIDIA's hosted API Catalog.
The SDK uses the `claude-sonnet-5` model alias; LiteLLM maps that alias to
NVIDIA's `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning` model.

## Setup

1. Add `NVIDIA_API_KEY` (your NVIDIA API Catalog key) and
   `LITELLM_MASTER_KEY` (a long, random local secret) to `.env`. The CLI and
   proxy must use the same local secret. If `.env` doesn't exist yet, start
   with `Copy-Item .env.example .env`. `.env` is ignored by Git.
2. Install LiteLLM in your Python environment:

   ```powershell
   py -m pip install "litellm[proxy]"
   ```

3. Start the bridge in one terminal:

   ```powershell
   pnpm proxy
   ```

4. In another terminal, run the CLI as usual:

   ```powershell
   pnpm dev -- wakeup "Say hello"
   ```

The bridge exposes Anthropic Messages API locally and translates requests to
NVIDIA's OpenAI-compatible chat-completions API. It must remain running while
you use the CLI. The proxy binds to the local machine on port 4000.
