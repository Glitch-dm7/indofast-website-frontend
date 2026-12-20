import { registerHooks } from "node:module";

// Component markup tests need class names, not a browser CSS pipeline.
registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".module.css")) {
      return {
        format: "module",
        source: "export default new Proxy({}, { get: (_, name) => name });",
        shortCircuit: true,
      };
    }
    return nextLoad(url, context);
  },
});
