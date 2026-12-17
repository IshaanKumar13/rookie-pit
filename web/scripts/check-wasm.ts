import { forms } from "../data/bank";
import { readFileSync } from "node:fs";
import { lessons } from "../data/curriculum";
import { labs } from "../data/exercises";
import { sourceFiles } from "../data/types";
import { stubs } from "../data/stubs";
import assert from "node:assert/strict";
async function main() {
  const file = "../public/java/compiler.wasm-runtime.js";
  const { load } = await import(file);
  const bytes = (name: string) => new Int8Array(readFileSync("public/java/" + name));
  const engine = await load(bytes("compiler.wasm"), { noAutoImports: true });
  const sdk = bytes("compile-classlib-teavm.bin"),
    lib = bytes("runtime-classlib-teavm.bin");
  for (const ex of [
    ...forms.A.concat(forms.B).flatMap((i) => (i.exercise ? [i.exercise] : [])),
    ...labs,
    ...lessons.flatMap((l) => (l.exercise ? [l.exercise] : [])),
  ]) {
    try {
      const c = engine.exports.createCompiler();
      c.setSdk(sdk);
      c.setTeaVMClasslib(lib);
      c.onDiagnostic((d: { severity: string; message: string }) => {
        if (d.severity === "error") console.error(ex.id, d.message);
      });
      for (const [name, src] of Object.entries({ ...stubs(ex.solution), ...sourceFiles(ex, ex.solution) }))
        c.addSourceFile(name.split("/").pop(), src);
      assert(c.compile());
      assert(await c.generateWebAssembly({ outputName: "program", mainClass: "Grade", strictMode: true }));
      let stdout = "";
      const result = await load(c.getWebAssemblyOutputFile("program.wasm"), {
        noAutoImports: true,
        installImports: (imports: { teavmConsole: { putcharStdout: (n: number) => void } }) => {
          imports.teavmConsole.putcharStdout = (n: number) => {
            stdout += String.fromCharCode(n);
          };
        },
      });
      await result.exports.main([]);
      ex.tests.forEach((t, i) =>
        assert(
          Math.abs(t.expected - Number(stdout.match(new RegExp("case" + i + "=([^\\n]+)"))?.[1])) < 1e-5,
          stdout,
        ),
      );
      console.log("PASS", ex.id);
    } catch (err) {
      process.exitCode = 1;
      console.error("FAIL", ex.id, String(err).slice(0, 250));
    }
  }
}
void main();
