import { createShaderRenderer, type ShaderMessage, type ShaderRenderer } from "./shaderRenderer";

let renderer: ShaderRenderer | undefined;
self.onmessage = (event: MessageEvent<ShaderMessage>) => {
  const message = event.data;
  try {
    if (message.type === "init") {
      renderer = createShaderRenderer(message.canvas, message.variant, message.settings,
        (ready, error) => self.postMessage({ ready, error }));
    } else if (message.type === "settings") {
      renderer?.update(message.settings);
    } else if (renderer) {
      renderer.setText(message.bitmap);
    } else {
      message.bitmap.close();
    }
  } catch (error) {
    self.postMessage({ ready: false, error: String(error) });
  }
};
