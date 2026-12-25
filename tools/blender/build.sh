#!/bin/sh
# Rebuilds public/models/ from design-src/virtual-office.blend (the .blend is only read).
# The source .blend is not included in the repository; public/models/ holds the result.
# Env: BLENDER (Blender 5.3), WORK (scratch folder), SIZE (atlas pixels), SAMPLES,
# RUN (optional command to run Blender under, such as a memory limit).
set -eu
root=$(cd "$(dirname "$0")/../.." && pwd)
work=${WORK:-$HOME/.cache/office-bake}
blender=${BLENDER:-blender}
models=$root/public/models
run=${RUN:-}
mkdir -p "$work" "$models"

$run "$blender" -b --disable-autoexec "$root/design-src/virtual-office.blend" --python-exit-code 1 \
  -P "$root/tools/blender/prepare.py" -- "$work" "$models"
$run "$blender" -b --disable-autoexec --python-exit-code 1 \
  -P "$root/tools/blender/bake.py" -- "$work" "$models" --size "${SIZE:-2048}" --samples "${SAMPLES:-32}"
npx --yes @gltf-transform/cli@4 meshopt "$work/raw.glb" "$models/office.glb" --level medium --quantize-texcoord 14
ls -l "$models"
