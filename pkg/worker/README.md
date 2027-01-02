# Workers SDK

The [Worker library](worker/README.md) handles HTTP requests, events and
Cloudflare bindings. The [builder](worker_build/README.md) compiles your
handler to WebAssembly and generates its JavaScript entrypoint.

- [Build an app outside Bloods](EXTERNAL.md) with a pinned Git dependency.
- [Generate typed bindings](worker_build/README.md#generated-bindings) from Wrangler configuration.
- Browse the [examples](examples/) or the [event handlers](worker/EVENTS.md).

## Run locally

Use Blood 0.0.30, Clang, `wasm-ld`, Node 24 and pnpm 12.5.1. From the
Bloods root, start the [basic example](examples/basic/README.md):

```sh
pnpm install --frozen-lockfile
blood pkg fetch
cd pkg/worker/examples/basic
pnpm exec wrangler dev --local --ip 127.0.0.1 --port 18929 --inspector-port 18928
```

In another terminal, run `curl http://127.0.0.1:18929/json`.

## Feature matrix

Check the [feature matrix](docs/FEATURES.md) for supported operations and
limits. See [compatibility](docs/COMPATIBILITY.md), [portable Web APIs](docs/WEB.md),
[outbound requests](docs/OUTBOUND.md), [standards coverage](docs/STANDARDS.md)
and the [roadmap](docs/ROADMAP.md).

## Verify

Run the [workspace checks](../../README.md#check-bloods) and
`pnpm run workers:build` from the Bloods root. Each example's build script
selects its handler and flags. Run adapter checks from `pkg/worker/` with
`node tests/NAME.mjs`; see [event verification](worker/EVENTS.md#verification)
and the [benchmark instructions](bench/README.md).

[MIT license](LICENSE) · [Source and data notices](NOTICE.md)
