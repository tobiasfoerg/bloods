# Test D1 positional results

These fixtures feed host replies to the generated D1 adapter, covering raw
rows, named headers, invalid results, recovery, and the 4 MiB response limit.
From the repository root, stage them in a temporary workspace:

```sh
scratch=$(mktemp -d "${TMPDIR:-/tmp}/d1-positional.XXXXXX")
cp -R pkg/worker/worker pkg/web/web_sys pkg/web/router "$scratch/"
echo 'Workspace { toolchain: "0.0.30", members: ["worker", "web_sys", "router"] }' > "$scratch/workspace.blood"
{
  head -n 1 pkg/worker/worker_build/templates/d1.blood.in
  printf '\n@derive(std.Json)\n'
  sed -n '/^priv struct NativeFacts {$/,/^}$/p' pkg/worker/worker_build/templates/native.blood.in
  tail -n +2 pkg/worker/worker_build/templates/d1.blood.in
} > "$scratch/worker/src/d1_adapter.blood"
cp pkg/worker/fixtures/d1_positional_tests.blood.in \
  "$scratch/worker/src/d1_positional_tests.blood"
(
  set -e
  cd "$scratch"
  blood test worker/src/d1_positional_tests.blood --engine native
  blood test worker/src/d1_positional_tests.blood --engine native --release
)
```

Run the [local D1 example](../examples/d1/) for actual binding coverage.
