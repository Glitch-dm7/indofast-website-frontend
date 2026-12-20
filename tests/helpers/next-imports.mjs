import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import swc from "next/dist/build/swc/index.js";

// Test-only resolution for Next.js extensionless TS/TSX imports. The server-only
// marker uses its official server condition, without changing React's renderer.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") {
      return nextResolve(specifier, { ...context, conditions: [...context.conditions, "react-server"] });
    }
    try { return nextResolve(specifier, context); }
    catch (error) {
      if (specifier.startsWith(".") && !/\.[a-z]+$/i.test(specifier)) {
        for (const extension of [".ts", ".tsx"]) {
          try { return nextResolve(specifier + extension, context); } catch { /* Try the next source extension. */ }
        }
      }
      throw error;
    }
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".tsx")) {
      return {
        format: "module",
        // Reuse the compiler already installed with Next.js; no test dependency.
        source: swc.transformSync(readFileSync(new URL(url), "utf8"), {
          filename: new URL(url).pathname,
          jsc: { parser: { syntax: "typescript", tsx: true }, transform: { react: { runtime: "automatic" } }, target: "es2022" },
          module: { type: "es6" },
        }).code,
        shortCircuit: true,
      };
    }
    return nextLoad(url, context);
  },
});
