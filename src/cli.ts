#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { render, buildFfmpegArgs } from './render.js';
import { compile } from './compile.js';
import type { KineticSpec } from './types.js';

interface CliArgs {
  cmd: 'render' | 'print' | 'filter' | 'help';
  spec?: string;
  in?: string;
  out?: string;
  ffmpeg?: string;
  quiet?: boolean;
}

function parse(argv: string[]): CliArgs {
  const args: CliArgs = { cmd: 'help' };
  const cmd = argv[0];
  if (cmd === 'render' || cmd === 'print' || cmd === 'filter' || cmd === 'help') {
    args.cmd = cmd;
  }
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    switch (a) {
      case '--spec':
      case '-s':
        args.spec = next();
        break;
      case '--in':
      case '-i':
        args.in = next();
        break;
      case '--out':
      case '-o':
        args.out = next();
        break;
      case '--ffmpeg':
        args.ffmpeg = next();
        break;
      case '--quiet':
      case '-q':
        args.quiet = true;
        break;
      case '--help':
      case '-h':
        args.cmd = 'help';
        break;
    }
  }
  return args;
}

function help(): void {
  process.stdout.write(`kinetic-text — kinetic typography overlays for ffmpeg

Usage:
  kinetic-text render --spec <file> --in <video> --out <video>
  kinetic-text print  --spec <file> --in <video> --out <video>
  kinetic-text filter --spec <file>

Options:
  --spec, -s   Path to a KineticSpec JSON file
  --in,   -i   Input video file
  --out,  -o   Output video file
  --ffmpeg     Path to ffmpeg binary (default: 'ffmpeg' on PATH)
  --quiet, -q  Hide ffmpeg stderr

See https://github.com/SiddharthFulia/kinetic-text-ffmpeg for the JSON schema.
`);
}

function loadSpec(p: string): KineticSpec {
  const raw = readFileSync(p, 'utf8');
  return JSON.parse(raw) as KineticSpec;
}

async function main(): Promise<void> {
  const args = parse(process.argv.slice(2));
  if (args.cmd === 'help' || !args.spec) {
    help();
    if (args.cmd !== 'help') process.exitCode = 1;
    return;
  }

  const spec = loadSpec(args.spec);

  if (args.cmd === 'filter') {
    process.stdout.write(compile(spec) + '\n');
    return;
  }

  if (!args.in || !args.out) {
    process.stderr.write('error: --in and --out are required\n');
    process.exitCode = 1;
    return;
  }

  if (args.cmd === 'print') {
    const ffArgs = buildFfmpegArgs(spec, { input: args.in, output: args.out });
    process.stdout.write([args.ffmpeg ?? 'ffmpeg', ...ffArgs].join(' ') + '\n');
    return;
  }

  const res = await render(spec, {
    input: args.in,
    output: args.out,
    ffmpegPath: args.ffmpeg,
    verbose: !args.quiet,
  });
  if (res.code !== 0) {
    process.stderr.write(`ffmpeg exited with code ${res.code}\n`);
    process.exitCode = res.code;
  }
}

main().catch((err) => {
  process.stderr.write(`kinetic-text: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
