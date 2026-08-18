export interface CliArgs {
  file?: string;
  stdin: boolean;
  output?: string;
  pretty: boolean;
  help: boolean;
  version: boolean;
}

export function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = {
    stdin: true,
    pretty: true,
    help: false,
    version: false,
  };

  const rawArgs = argv.slice(2);
  let i = 0;

  while (i < rawArgs.length) {
    const arg = rawArgs[i] ?? "";

    if (arg === "--help" || arg === "-h") {
      args.help = true;
    } else if (arg === "--version" || arg === "-v") {
      args.version = true;
    } else if (arg === "--no-pretty") {
      args.pretty = false;
    } else if (arg === "--output" || arg === "-o") {
      args.output = rawArgs[++i];
    } else if (arg === "--stdin") {
      args.stdin = true;
    } else if (!arg.startsWith("-")) {
      args.file = arg;
      args.stdin = false;
    }

    i++;
  }

  return args;
}
