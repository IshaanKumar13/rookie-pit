// A new worker owns each run. Terminating it also stops a loop in student code.
import { load } from "./java/compiler.wasm-runtime.js";
async function bytes(name) {
  const response = await fetch(new URL("./java/" + name, import.meta.url));
  if (!response.ok) throw Error("Missing compiler file: " + name);
  return new Int8Array(await response.arrayBuffer());
}
self.onmessage = async ({ data }) => {
  try {
    const [module, sdk, lib] = await Promise.all(
      ["compiler.wasm", "compile-classlib-teavm.bin", "runtime-classlib-teavm.bin"].map(bytes),
    );
    const compiler = (await load(module, { noAutoImports: true })).exports.createCompiler();
    compiler.setSdk(sdk);
    compiler.setTeaVMClasslib(lib);
    const errors = [];
    compiler.onDiagnostic((d) => {
      if (d.severity === "error")
        errors.push({ line: d.lineNumber, column: d.columnNumber, message: d.message });
    });
    for (const [file, code] of Object.entries(data)) compiler.addSourceFile(file.split("/").pop(), code);
    if (
      !compiler.compile() ||
      !(await compiler.generateWebAssembly({ outputName: "program", mainClass: "Grade", strictMode: true }))
    ) {
      self.postMessage({
        errors: errors.length
          ? errors
          : [{ message: "Could not compile. Check the class and method signature." }],
      });
      return;
    }
    const result = [];
    let line = "";
    const run = await load(compiler.getWebAssemblyOutputFile("program.wasm"), {
      noAutoImports: true,
      installImports(imports) {
        imports.teavmConsole.putcharStdout = (c) => {
          if (c === 10) {
            const row = /^case(\d+)=(.*)$/.exec(line);
            if (row && +row[1] < 100) result[+row[1]] = row[2];
            line = "";
          } else if (line.length < 512) line += String.fromCharCode(c);
        };
      },
    });
    await run.exports.main([]);
    self.postMessage({ result, errors: [] });
  } catch (e) {
    self.postMessage({ errors: [{ message: "Java runner: " + String(e.message).slice(0, 250) }] });
  }
};
