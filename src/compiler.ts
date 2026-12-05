import wasm from "./pkg/core/playbook_lang_core_bg.wasm";
import { initSync, render_playbook } from "./pkg/core/playbook_lang_core.js";

let initialized = false;

/**
 * Compile a playbook-lang source string into SVG using the Wasm core module.
 */
export const compilePlaybook = (source: string): string => {
  if (!initialized) {
    initSync({ module: wasm });
    initialized = true;
  }
  return render_playbook(source);
};
