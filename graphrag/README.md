# GraphRAG models

Downloaded model weights live under `models/` (gitignored).

| Folder | File | Use |
| --- | --- | --- |
| `Qwen3.5-2B-Q4_K_M` | `Qwen_Qwen3.5-2B-Q4_K_M.gguf` | CPU chat (`:8010`) |
| `Qwen3.5-4B-Q5_K_M` | `Qwen_Qwen3.5-4B-Q5_K_M.gguf` | GPU chat (`:8000`) |
| `Qwen3-Embedding-0.6B-Q8_0` | `Qwen3-Embedding-0.6B-Q8_0.gguf` | Embedding (`:8012`) |
| `bge-reranker-v2-m3` | HF snapshot (`model.safetensors`, tokenizer, …) | Reranker (`:8013`) |

`deepseek-v4-pro` is API-only — nothing to download.

## Copy to Windows `E:\graphrag\models`

From your Windows host (adjust source if you sync this VM elsewhere):

```powershell
robocopy "\\path\to\graphrag\models" "E:\graphrag\models" /E
```

Or re-download directly on Windows with `hf download` into `E:\graphrag\models`.
