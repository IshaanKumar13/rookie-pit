# Web source

See [the repository guide](../README.md) for installation, testing, release and deployment. The App Router statically enumerates course, lab, assessment and pit URLs. Components in components/course/ handle the editor and activities. The three/ directory contains the procedural scene.

Each lesson in data/lessons/ specifies the concept, practice, checkpoint, references and minutes per step. Add the lesson to data/curriculum.ts and update schema tests and summary counts. Preserve existing IDs and the original migration map. data/versions.ts sets the web and desktop library versions. data/project.ts is compiled as a complete example separately from individual Solution classes.

Use explicit imports for browser Java exercises. Prefer deterministic tests with a distinct boundary or reversed input in the last, initially hidden case. Run both pnpm java and pnpm wasm after changes. Inspect compiler hashes before updating scripts/compiler.sha256. The site never fetches a compiler from a third-party host at runtime.
