# VexelCore Local ONNX Intent Model Directory

Place an exported INT8 quantized TinyBERT text-classification model in this directory to enable the browser-native ONNX inference engine on `/live-demo` without any remote network requests.

## Expected Files

- `config.json` (Hugging Face model config with `id2label` mapping containing `SMISHING` / `BENIGN`)
- `tokenizer.json`
- `tokenizer_config.json`
- `onnx/model_quantized.onnx` (INT8 quantized ONNX weights)

## Runtime Behaviour

- `src/lib/engine/onnxEngine.ts` checks `/models/vexelcore-intent/config.json` at runtime.
- When present, `@huggingface/transformers` is loaded lazily with:
  - `env.allowRemoteModels = false`
  - `env.allowLocalModels = true`
  - `env.localModelPath = '/models/'`
  - `env.backends.onnx.wasm.wasmPaths = '/wasm/'`
- When absent (default in this prototype repository), the Live Demo cleanly falls back to the deterministic `rulesEngine.ts` with a visible `"Rules demo engine"` badge.
