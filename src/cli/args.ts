export interface CliArgs {
  input?: string;
  output?: string;
  stdin: boolean;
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
      const val = rawArgs[++i];
      if (val?.startsWith("--") && val !== "--") {
        // -o without value, treat next arg as output if it's a path
        args.output = val;
      } else {
        args.output = val;
      }
    } else if (arg.startsWith("--output=")) {
      args.output = arg.split("=")[1];
    } else if (arg === "--input" || arg === "-i") {
      const val = rawArgs[++i];
      if (val?.startsWith("--") && val !== "--") {
        args.input = val;
      } else {
        args.input = val;
      }
      args.stdin = false;
    } else if (arg.startsWith("--input=")) {
      args.input = arg.split("=")[1];
      args.stdin = false;
    } else if (arg === "--stdin") {
      args.stdin = true;
    } else if (!arg.startsWith("-")) {
      args.input = arg;
      args.stdin = false;
    }

    i++;
  }

  return args;
}
