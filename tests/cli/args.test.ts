import { describe, expect, test } from "bun:test";
import { parseArgs } from "../../src/cli/args";

function fakeArgv(...args: string[]): string[] {
  return ["node", "md2email", ...args];
}

describe("parseArgs", () => {
  test("parses file argument", () => {
    const args = parseArgs(fakeArgv("email.md"));
    expect(args.file).toBe("email.md");
    expect(args.stdin).toBe(false);
  });

  test("parses --output flag", () => {
    const args = parseArgs(fakeArgv("-o", "out.html", "email.md"));
    expect(args.output).toBe("out.html");
  });

  test("parses --no-pretty", () => {
    const args = parseArgs(fakeArgv("--no-pretty", "email.md"));
    expect(args.pretty).toBe(false);
  });

  test("parses --help", () => {
    const args = parseArgs(fakeArgv("--help"));
    expect(args.help).toBe(true);
  });

  test("parses --version", () => {
    const args = parseArgs(fakeArgv("-v"));
    expect(args.version).toBe(true);
  });

  test("defaults to stdin mode", () => {
    const args = parseArgs(fakeArgv());
    expect(args.stdin).toBe(true);
    expect(args.pretty).toBe(true);
  });

  test("parses --stdin explicitly", () => {
    const args = parseArgs(fakeArgv("--stdin"));
    expect(args.stdin).toBe(true);
  });

  test("parses combined flags", () => {
    const args = parseArgs(
      fakeArgv("--no-pretty", "-o", "out.html", "input.md"),
    );
    expect(args.pretty).toBe(false);
    expect(args.output).toBe("out.html");
    expect(args.file).toBe("input.md");
  });
});
