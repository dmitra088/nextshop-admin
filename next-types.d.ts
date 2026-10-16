// Next's ambient types (CSS side-effect imports, `server-only`, image modules). `next dev` and `next build` write the
// same references into next-env.d.ts, which is gitignored as Next advises; this copy lets `tsc --noEmit` pass on a
// fresh clone, where CI runs the typecheck before anything has generated next-env.d.ts.
/// <reference types="next" />
/// <reference types="next/image-types/global" />
