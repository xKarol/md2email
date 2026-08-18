import { describe, expect, test } from "bun:test";
import { parseArgs } from "../../src/cli/args";

function fakeArgv(...args: string[]): string[] {
  return ["node", "md2email", ...args];
}

describe("parseArgs", () => {
  test("parses positional file argument", () => {
    const args = parseArgs(fakeArgv("email.md"));
    expect(args.input).toBe("email.md");
    expect(args.stdin).toBe(false);
  });

  test("parses --input flag", () => {
    const args = parseArgs(fakeArgv("--input", "email.md"));
    expect(args.input).toBe("email.md");
    expect(args.stdin).toBe(false);
  });

  test("parses --input=value flag", () => {
    const args = parseArgs(fakeArgv("--input=email.md"));
    expect(args.input).toBe("email.md");
    expect(args.stdin).toBe(false);
  });

  test("parses -i shorthand", () => {
    const args = parseArgs(fakeArgv("-i", "email.md"));
    expect(args.input).toBe("email.md");
    expect(args.stdin).toBe(false);
  });

  test("parses --output flag", () => {
    const args = parseArgs(fakeArgv("--output", "out.html", "email.md"));
    expect(args.output).toBe("out.html");
  });

  test("parses --output=value flag", () => {
    const args = parseArgs(fakeArgv("--output=out.html", "email.md"));
    expect(args.output).toBe("out.html");
  });

  test("parses -o shorthand", () => {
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
      fakeArgv("--no-pretty", "-o", "out.html", "-i", "input.md"),
    );
    expect(args.pretty).toBe(false);
    expect(args.output).toBe("out.html");
    expect(args.input).toBe("input.md");
    expect(args.stdin).toBe(false);
  });

  test("parses combined flags with = syntax", () => {
    const args = parseArgs(
      fakeArgv("--input=email.md", "--output=out.html", "--no-pretty"),
    );
    expect(args.input).toBe("email.md");
    expect(args.output).toBe("out.html");
    expect(args.pretty).toBe(false);
  });
});
