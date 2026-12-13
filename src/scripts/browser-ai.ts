import type { DocsAiBrowserTier } from "../lib/types";

export interface HardwareProfile {
  hasBuiltInAi: boolean;
  hasWebGpu: boolean;
  hasShaderF16: boolean;
  gpuName: string;
  deviceMemoryGb: number;
  cores: number;
  isMobile: boolean;
}

export interface BrowserModelSelection {
  engine: "builtin" | "webllm" | "transformers";
  tier: Exclude<DocsAiBrowserTier, "auto">;
  modelId: string;
  label: string;
  sizeLabel: string;
  accelLabel: string;
  maxContextChars: number;
  maxOutputTokens: number;
  contextWindow: number;
}

interface BuiltInSession {
  promptStreaming?: (text: string, opts?: { signal?: AbortSignal }) => AsyncIterable<string>;
  prompt: (text: string, opts?: { signal?: AbortSignal }) => Promise<string>;
  destroy?: () => void;
}

interface BuiltInLanguageModelApi {
  availability?: () => Promise<string>;
  create?: (opts?: { systemPrompt?: string }) => Promise<BuiltInSession>;
}

const WEBLLM_CDN = "https://esm.run/@mlc-ai/web-llm";
const TRANSFORMERS_CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3";

export async function detectHardware(): Promise<HardwareProfile> {
  const nav = navigator as Navigator & {
    gpu?: {
      requestAdapter: () => Promise<{
        features?: Set<string>;
        info?: { description?: string; vendor?: string; architecture?: string };
      } | null>;
    };
    deviceMemory?: number;
  };

  let hasBuiltInAi = false;
  try {
    const lm = (globalThis as unknown as { LanguageModel?: BuiltInLanguageModelApi })
      .LanguageModel;
    if (lm && typeof lm.availability === "function") {
      const state = await lm.availability();
      hasBuiltInAi = state === "available" || state === "readily";
    }
  } catch {
    hasBuiltInAi = false;
  }

  let hasWebGpu = false;
  let hasShaderF16 = false;
  let gpuName = "";
  try {
    if (nav.gpu) {
      const adapter = await nav.gpu.requestAdapter();
      if (adapter) {
        hasWebGpu = true;
        hasShaderF16 = Boolean(adapter.features?.has("shader-f16"));
        gpuName =
          adapter.info?.description ||
          adapter.info?.vendor ||
          adapter.info?.architecture ||
          "WebGPU";
      }
    }
  } catch {
    hasWebGpu = false;
  }

  const deviceMemoryGb =
    typeof nav.deviceMemory === "number" && nav.deviceMemory > 0
      ? nav.deviceMemory
      : 4;
  const cores = navigator.hardwareConcurrency || 4;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    window.innerWidth < 768;

  return {
    hasBuiltInAi,
    hasWebGpu,
    hasShaderF16,
    gpuName,
    deviceMemoryGb,
    cores,
    isMobile,
  };
}

export function selectBrowserModel(
  hw: HardwareProfile,
  requestedTier: DocsAiBrowserTier = "auto",
  customModelId = "",
): BrowserModelSelection {
  if (customModelId.trim()) {
    const isMlc = /-MLC$/i.test(customModelId.trim());
    return {
      engine: isMlc && hw.hasWebGpu ? "webllm" : "transformers",
      tier: "balanced",
      modelId: customModelId.trim(),
      label: customModelId.trim(),
      sizeLabel: "Custom",
      accelLabel: isMlc && hw.hasWebGpu ? "WebGPU" : "WASM",
      maxContextChars: 3000,
      maxOutputTokens: 512,
      contextWindow: hw.isMobile ? 2048 : 4096,
    };
  }

  // Zero-download native Chrome Gemini Nano when available in auto mode
  if (requestedTier === "auto" && hw.hasBuiltInAi) {
    return {
      engine: "builtin",
      tier: "balanced",
      modelId: "chrome-builtin-gemini-nano",
      label: "Chrome Built-in AI",
      sizeLabel: "0 MB (built-in)",
      accelLabel: "On-Device Native",
      maxContextChars: 3600,
      maxOutputTokens: 512,
      contextWindow: 4096,
    };
  }

  const resolvedTier: Exclude<DocsAiBrowserTier, "auto"> =
    requestedTier !== "auto"
      ? requestedTier
      : hw.isMobile
        ? hw.hasWebGpu && hw.hasShaderF16
          ? "balanced"
          : "tiny"
        : hw.hasWebGpu && hw.deviceMemoryGb >= 8 && hw.cores >= 6
          ? "quality"
          : hw.hasWebGpu && hw.deviceMemoryGb >= 4
            ? "balanced"
            : "tiny";

  if (hw.hasWebGpu) {
    const q = hw.hasShaderF16 ? "q4f16_1" : "q4f32_1";
    if (resolvedTier === "quality") {
      return {
        engine: "webllm",
        tier: "quality",
        modelId: `Qwen3-1.7B-${q}-MLC`,
        label: "Qwen3 1.7B",
        sizeLabel: hw.hasShaderF16 ? "~1.0 GB" : "~1.2 GB",
        accelLabel: "WebGPU",
        maxContextChars: hw.isMobile ? 2400 : 4400,
        maxOutputTokens: 512,
        contextWindow: hw.isMobile ? 2048 : 4096,
      };
    }
    if (resolvedTier === "balanced") {
      return {
        engine: "webllm",
        tier: "balanced",
        modelId: `Qwen3-0.6B-${q}-MLC`,
        label: "Qwen3 0.6B",
        sizeLabel: hw.hasShaderF16 ? "~420 MB" : "~510 MB",
        accelLabel: "WebGPU",
        maxContextChars: hw.isMobile ? 1900 : 2800,
        maxOutputTokens: hw.isMobile ? 384 : 512,
        contextWindow: hw.isMobile ? 2048 : 4096,
      };
    }
    return {
      engine: "webllm",
      tier: "tiny",
      modelId: `SmolLM2-360M-Instruct-${q}-MLC`,
      label: "SmolLM2 360M",
      sizeLabel: hw.hasShaderF16 ? "~220 MB" : "~280 MB",
      accelLabel: "WebGPU",
      maxContextChars: 1500,
      maxOutputTokens: 320,
      contextWindow: 2048,
    };
  }

  // Universal CPU/WASM fallback via Transformers.js (works on any browser without WebGPU)
  if (resolvedTier === "balanced" || resolvedTier === "quality") {
    return {
      engine: "transformers",
      tier: "balanced",
      modelId: "onnx-community/Qwen3-0.6B-ONNX",
      label: "Qwen3 0.6B (CPU)",
      sizeLabel: "~400 MB",
      accelLabel: "WASM CPU",
      maxContextChars: 2200,
      maxOutputTokens: 384,
      contextWindow: 2048,
    };
  }
  return {
    engine: "transformers",
    tier: "tiny",
    modelId: "HuggingFaceTB/SmolLM2-135M-Instruct",
    label: "SmolLM2 135M",
    sizeLabel: "~95 MB",
    accelLabel: "WASM CPU",
    maxContextChars: 1400,
    maxOutputTokens: 280,
    contextWindow: 2048,
  };
}

export interface BrowserAiEngine {
  selection: BrowserModelSelection;
  generate: (
    systemPrompt: string,
    messages: Array<{ role: "user" | "assistant"; content: string }>,
    signal: AbortSignal,
    onDelta: (chunk: string) => void,
  ) => Promise<void>;
  dispose?: () => void;
}

export async function loadBrowserAiEngine(
  selection: BrowserModelSelection,
  onProgress: (pct: number, text: string) => void,
): Promise<BrowserAiEngine> {
  if (selection.engine === "builtin") {
    onProgress(100, "Chrome Built-in AI ready.");
    const lm = (globalThis as unknown as { LanguageModel: BuiltInLanguageModelApi })
      .LanguageModel;
    return {
      selection,
      async generate(systemPrompt, messages, signal, onDelta) {
        const session = await lm.create!({ systemPrompt });
        try {
          const transcript = messages
            .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
            .join("\n\n");
          if (typeof session.promptStreaming === "function") {
            let prev = "";
            for await (const chunk of session.promptStreaming(transcript, { signal })) {
              const delta = chunk.startsWith(prev) ? chunk.slice(prev.length) : chunk;
              prev = chunk;
              if (delta) onDelta(delta);
            }
          } else {
            const full = await session.prompt(transcript, { signal });
            onDelta(full);
          }
        } finally {
          session.destroy?.();
        }
      },
    };
  }

  if (selection.engine === "webllm") {
    onProgress(3, "Loading WebGPU WebLLM runtime…");
    const webllm = await import(/* @vite-ignore */ WEBLLM_CDN);

    // Cap KV cache via 3rd arg (chatOpts) so models like Qwen3 (default 40K ctx)
    // fit comfortably inside iOS Safari & laptop WebGPU VRAM without disposal crashes.
    const createEngine = () =>
      webllm.CreateMLCEngine(
        selection.modelId,
        {
          initProgressCallback: (report: { progress?: number; text?: string }) => {
            const pct = Math.max(5, Math.min(100, Math.round((report.progress ?? 0) * 100)));
            onProgress(pct, report.text || `Loading ${selection.label}…`);
          },
        },
        {
          context_window_size: selection.contextWindow,
        },
      );

    let engine = await createEngine();
    const isQwen3 = /^Qwen3/i.test(selection.modelId);

    const stripQwenThink = (raw: string): string => {
      // Remove completed <think>...</think> blocks cleanly even when both tags arrive in one chunk
      let out = raw.replace(/<think>[\s\S]*?<\/think>/g, "");
      const openIdx = out.indexOf("<think>");
      if (openIdx !== -1) out = out.slice(0, openIdx);
      return out.replace(/^\s+/, "");
    };

    const runChat = async (
      sys: string,
      msgs: Array<{ role: "user" | "assistant"; content: string }>,
      signal: AbortSignal,
      onDelta: (chunk: string) => void,
    ) => {
      const prepared = msgs.slice(-4).map((m, idx, arr) =>
        isQwen3 && m.role === "user" && idx === arr.length - 1
          ? { role: m.role, content: `${m.content} /no_think` }
          : m,
      );
      const completion = await engine.chat.completions.create({
        stream: true,
        temperature: 0.35,
        top_p: 0.9,
        frequency_penalty: 0.45,
        presence_penalty: 0.2,
        max_tokens: selection.maxOutputTokens,
        ...(isQwen3 ? { extra_body: { enable_thinking: false } } : {}),
        messages: [{ role: "system", content: sys }, ...prepared],
      });
      let rawOutput = "";
      let emittedLen = 0;
      for await (const chunk of completion) {
        if (signal.aborted) {
          await engine.interruptGenerate?.();
          break;
        }
        const delta = chunk.choices?.[0]?.delta?.content;
        if (typeof delta !== "string" || !delta) continue;
        rawOutput += delta;
        const visible = isQwen3 ? stripQwenThink(rawOutput) : rawOutput;
        if (visible.length <= emittedLen) continue;
        const fresh = visible.slice(emittedLen);
        emittedLen = visible.length;
        // Stop immediately if a tiny model enters a token repetition loop (e.g. "--force --force --force")
        const tail = visible.slice(-160);
        if (/(.{3,32}?)\1{3,}$/.test(tail)) {
          await engine.interruptGenerate?.();
          break;
        }
        onDelta(fresh);
      }
      // Fallback: if Qwen3 spent its budget inside <think> with nothing after </think>, still surface it
      if (emittedLen === 0 && rawOutput.trim()) {
        const fallback = rawOutput.replace(/<\/?think>/g, "").trim();
        if (fallback) onDelta(fallback);
      }
    };

    return {
      selection,
      async generate(systemPrompt, messages, signal, onDelta) {
        const capped = systemPrompt.slice(0, selection.maxContextChars);
        try {
          await runChat(capped, messages, signal, onDelta);
        } catch (err) {
          if (signal.aborted) return;
          // If Safari/WebGPU disposed the TVM object or hit KV memory pressure, reload cleanly from cache
          const msg =
            err instanceof Error
              ? err.message
              : typeof err === "object" && err && "message" in err
                ? String((err as { message: unknown }).message)
                : String(err);
          if (/disposed|device|lost|oom|memory/i.test(msg)) {
            engine = await createEngine();
          } else {
            await engine.resetChat?.();
          }
          await runChat(capped.slice(0, 750), messages.slice(-1), signal, onDelta);
        }
      },
      dispose: () => {
        engine.unload?.();
      },
    };
  }

  // Universal CPU/WASM engine via HuggingFace Transformers.js v3
  onProgress(5, "Loading Transformers.js WASM runtime…");
  const tf = await import(/* @vite-ignore */ TRANSFORMERS_CDN);
  if (tf.env) {
    tf.env.allowLocalModels = false;
  }

  const generator = await tf.pipeline("text-generation", selection.modelId, {
    dtype: "q4",
    device: "wasm",
    progress_callback: (info: { status?: string; progress?: number; file?: string }) => {
      if (typeof info.progress === "number") {
        onProgress(
          Math.max(8, Math.min(99, Math.round(info.progress))),
          `${info.status || "Downloading"} ${info.file ? info.file.split("/").pop() : selection.label}…`,
        );
      }
    },
  });
  onProgress(100, `${selection.label} ready.`);

  return {
    selection,
    async generate(systemPrompt, messages, signal, onDelta) {
      const streamer = new tf.TextStreamer(generator.tokenizer, {
        skip_prompt: true,
        skip_special_tokens: true,
        callback_function: (text: string) => {
          if (!signal.aborted && text) onDelta(text);
        },
      });
      await generator(
        [
          { role: "system", content: systemPrompt },
          ...messages.slice(-4),
        ],
        {
          max_new_tokens: selection.maxOutputTokens,
          temperature: 0.35,
          repetition_penalty: 1.18,
          no_repeat_ngram_size: 4,
          do_sample: true,
          streamer,
        },
      );
    },
  };
}
