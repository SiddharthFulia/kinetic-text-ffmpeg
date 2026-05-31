import { spawn, type SpawnOptions } from 'node:child_process';
import { compile, type CompileOptions } from './compile.js';
import type { KineticSpec } from './types.js';

export interface RenderOptions extends CompileOptions {
  ffmpegPath?: string;
  input: string;
  output: string;
  inputArgs?: string[];
  outputArgs?: string[];
  overwrite?: boolean;
  verbose?: boolean;
}

export interface RenderResult {
  code: number;
  command: string[];
}

/**
 * Spawn ffmpeg with the compiled filter_complex.
 *
 * Resolves with `{ code, command }`; a non-zero `code` still resolves so the
 * caller can decide whether to fail. Rejects only on spawn failure.
 */
export function render(spec: KineticSpec, options: RenderOptions): Promise<RenderResult> {
  const {
    ffmpegPath = 'ffmpeg',
    input,
    output,
    inputArgs = [],
    outputArgs = [],
    overwrite = true,
    verbose = true,
    ...compileOpts
  } = options;

  const filter = compile(spec, compileOpts);
  const argv: string[] = [];
  if (overwrite) argv.push('-y');
  argv.push(...inputArgs, '-i', input);
  argv.push('-filter_complex', filter, '-map', '[v]', '-map', '0:a?');
  argv.push(...outputArgs, output);

  const spawnOpts: SpawnOptions = {
    stdio: verbose ? 'inherit' : 'pipe',
  };

  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath, argv, spawnOpts);
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ code: code ?? -1, command: [ffmpegPath, ...argv] });
    });
  });
}

/** Build the argv that `render` would pass to ffmpeg, without spawning. */
export function buildFfmpegArgs(spec: KineticSpec, options: RenderOptions): string[] {
  const {
    input,
    output,
    inputArgs = [],
    outputArgs = [],
    overwrite = true,
    ...compileOpts
  } = options;
  const filter = compile(spec, compileOpts);
  const argv: string[] = [];
  if (overwrite) argv.push('-y');
  argv.push(...inputArgs, '-i', input);
  argv.push('-filter_complex', filter, '-map', '[v]', '-map', '0:a?');
  argv.push(...outputArgs, output);
  return argv;
}
