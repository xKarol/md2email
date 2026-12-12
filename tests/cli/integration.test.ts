import { describe, expect, test } from "bun:test";
import { execFile } from "node:child_process";
import { unlinkSync } from "node:fs";
import { resolve } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const CLI_PATH = resolve(__dirname, "../../src/cli/index.ts");
const EMPTY_MD_PATH = resolve(__dirname, "./fixtures/empty.md");

function runCli(
  ...args: string[]
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return execFileAsync("bun", ["run", CLI_PATH, ...args], {
    encoding: "utf-8",
    maxBuffer: 1024 * 1024,
  }).then(
    (result) => ({
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: 0,
    }),
    (error) => ({
      stdout: error.stdout ?? "",
      stderr: error.stderr ?? "",
      exitCode: error.code ?? 1,
    }),
  );
}

describe("CLI integration", () => {
  test("converts example email.md to HTML", async () => {
    const { stdout, exitCode } = await runCli("examples/email.md");
    expect(exitCode).toBe(0);
    expect(stdout).toContain("<!DOCTYPE html");
    expect(stdout).toContain("<html");
    expect(stdout.length).toBeGreaterThan(100);
  });

  test("outputs to file with -o flag", async () => {
    const outputPath = resolve(__dirname, "../../test-output.html");
    const { exitCode } = await runCli("-o", outputPath, "examples/email.md");
    expect(exitCode).toBe(0);

    const { readFileSync } = await import("node:fs");
    const content = readFileSync(outputPath, "utf-8");
    expect(content).toContain("<!DOCTYPE html");
    expect(content).toContain("<html");

    unlinkSync(outputPath);
  });

  test("--help shows usage", async () => {
    const { stdout, exitCode } = await runCli("--help");
    expect(exitCode).toBe(0);
    expect(stdout).toContain("Usage:");
    expect(stdout).toContain("md2email");
  });

  test("--version shows version", async () => {
    const { stdout, exitCode } = await runCli("--version");
    expect(exitCode).toBe(0);
    expect(stdout.trim()).toMatch(/md2email\/\d+\.\d+\.\d+/);
  });

  test("exits with error for non-existent file", async () => {
    const { exitCode } = await runCli("nonexistent.md");
    expect(exitCode).not.toBe(0);
  });

  test("reads from stdin", async () => {
    const proc = execFile("bun", ["run", CLI_PATH, "--stdin"], {
      maxBuffer: 1024 * 1024,
    });

    proc.stdin?.write("# Hello from stdin\n");
    proc.stdin?.end();

    const result = await new Promise<{ stdout: string; stderr: string }>(
      (resolve) => {
        let stdout = "";
        let stderr = "";
        proc.stdout?.on("data", (chunk: Buffer) => {
          stdout += chunk.toString("utf-8");
        });
        proc.stderr?.on("data", (chunk: Buffer) => {
          stderr += chunk.toString("utf-8");
        });
        proc.on("close", () => {
          resolve({ stdout, stderr });
        });
      },
    );

    expect(result.stdout).toContain("Hello from stdin");
    expect(result.stdout).toContain("<!DOCTYPE html");
  });

  test("--no-pretty disables formatting", async () => {
    const { stdout: pretty } = await runCli("examples/email.md");
    const { stdout: ugly } = await runCli("--no-pretty", "examples/email.md");
    expect(pretty.length).toBeGreaterThanOrEqual(ugly.length);
  });

  test("--json outputs JSON with html field", async () => {
    const { stdout, exitCode } = await runCli("--json", "examples/email.md");
    expect(exitCode).toBe(0);
    const parsed = JSON.parse(stdout);
    expect(parsed.html).toContain("<!DOCTYPE html");
  });

  test("--preview adds preview text to HTML", async () => {
    const { stdout, exitCode } = await runCli(
      "--preview",
      "Test preview text",
      "examples/email.md",
    );
    expect(exitCode).toBe(0);
    expect(stdout).toContain("Test preview text");
    expect(stdout).toContain("<!DOCTYPE html");
  });

  test("--preview works with --json", async () => {
    const { stdout, exitCode } = await runCli(
      "--json",
      "--preview",
      "Preview in JSON",
      "examples/email.md",
    );
    expect(exitCode).toBe(0);
    const parsed = JSON.parse(stdout);
    expect(parsed.html).toContain("Preview in JSON");
  });

  test("--lang sets HTML lang attribute", async () => {
    const { stdout, exitCode } = await runCli(
      "--lang",
      "pl",
      "examples/email.md",
    );
    expect(exitCode).toBe(0);
    expect(stdout).toContain('lang="pl"');
  });

  test("--lang defaults to no lang attribute", async () => {
    const { stdout, exitCode } = await runCli("examples/email.md");
    expect(exitCode).toBe(0);
    expect(stdout).toContain("<!DOCTYPE html");
  });

  test("handles empty markdown file", async () => {
    const { stdout, exitCode } = await runCli(EMPTY_MD_PATH);
    expect(exitCode).toBe(0);
    expect(stdout).toContain("<!DOCTYPE html");
  });

  test("warns on empty markdown file", async () => {
    const { stderr, exitCode } = await runCli(EMPTY_MD_PATH);
    expect(exitCode).toBe(0);
    expect(stderr).toContain("Warning: Input is empty");
  });

  test("warns on empty stdin", async () => {
    const proc = execFile("bun", ["run", CLI_PATH, "--stdin"], {
      maxBuffer: 1024 * 1024,
    });

    proc.stdin?.end();

    const result = await new Promise<{ stdout: string; stderr: string }>(
      (resolve) => {
        let stdout = "";
        let stderr = "";
        proc.stdout?.on("data", (chunk: Buffer) => {
          stdout += chunk.toString("utf-8");
        });
        proc.stderr?.on("data", (chunk: Buffer) => {
          stderr += chunk.toString("utf-8");
        });
        proc.on("close", () => {
          resolve({ stdout, stderr });
        });
      },
    );

    expect(result.stderr).toContain("Warning: Input is empty");
    expect(result.stdout).toContain("<!DOCTYPE html");
  });

  test("accepts input via -i / --input option", async () => {
    const { stdout, exitCode } = await runCli("-i", "examples/email.md");
    expect(exitCode).toBe(0);
    expect(stdout).toContain("<!DOCTYPE html");
    expect(stdout.length).toBeGreaterThan(100);
  });

  test("reads from stdin with --json", async () => {
    const proc = execFile("bun", ["run", CLI_PATH, "--stdin", "--json"], {
      maxBuffer: 1024 * 1024,
    });

    proc.stdin?.write("# Stdin JSON test\n");
    proc.stdin?.end();

    const result = await new Promise<{ stdout: string; stderr: string }>(
      (resolve) => {
        let stdout = "";
        let stderr = "";
        proc.stdout?.on("data", (chunk: Buffer) => {
          stdout += chunk.toString("utf-8");
        });
        proc.stderr?.on("data", (chunk: Buffer) => {
          stderr += chunk.toString("utf-8");
        });
        proc.on("close", () => {
          resolve({ stdout, stderr });
        });
      },
    );

    const parsed = JSON.parse(result.stdout);
    expect(parsed.html).toContain("Stdin JSON test");
    expect(parsed.html).toContain("<!DOCTYPE html");
  });

  test("--json --plain-text includes plainText field", async () => {
    const { stdout, exitCode } = await runCli(
      "--json",
      "--plain-text",
      "examples/email.md",
    );
    expect(exitCode).toBe(0);
    const parsed = JSON.parse(stdout);
    expect(parsed.html).toContain("<!DOCTYPE html");
    expect(typeof parsed.plainText).toBe("string");
    expect(parsed.plainText.length).toBeGreaterThan(0);
    expect(parsed.plainText).not.toContain("<");
  });

  test("--plain-text without --json warns and outputs HTML", async () => {
    const { stdout, stderr, exitCode } = await runCli(
      "--plain-text",
      "examples/email.md",
    );
    expect(exitCode).toBe(0);
    expect(stderr).toContain("Warning: --plain-text requires --json");
    expect(stdout).toContain("<!DOCTYPE html");
  });

  test("--styles applies per-element Tailwind classes", async () => {
    const { stdout, exitCode } = await runCli(
      "--styles",
      JSON.stringify({ h1: "text-[32px] text-[#ff0000]" }),
      "examples/email.md",
    );
    expect(exitCode).toBe(0);
    expect(stdout).toContain("font-size:32px");
    expect(stdout).toContain("color:rgb(255,0,0)");
  });

  test("--styles-file applies per-element Tailwind classes", async () => {
    const stylesPath = resolve(__dirname, "./fixtures/styles.json");
    const { stdout, exitCode } = await runCli(
      "--styles-file",
      stylesPath,
      "examples/email.md",
    );
    expect(exitCode).toBe(0);
    expect(stdout).toContain("color:rgb(0,255,0)");
  });

  test("--container-class applies Tailwind classes to the container", async () => {
    const { stdout, exitCode } = await runCli(
      "--container-class",
      "px-[123px]",
      "examples/email.md",
    );
    expect(exitCode).toBe(0);
    expect(stdout).toContain("padding-left:123px");
  });

  test("--styles rejects invalid JSON", async () => {
    const { stderr, exitCode } = await runCli(
      "--styles",
      "not-json",
      "examples/email.md",
    );
    expect(exitCode).not.toBe(0);
    expect(stderr).toContain("Invalid JSON");
  });

  test("--styles rejects unknown Markdown elements", async () => {
    const { stderr, exitCode } = await runCli(
      "--styles",
      JSON.stringify({ h7: "font-bold" }),
      "examples/email.md",
    );
    expect(exitCode).not.toBe(0);
    expect(stderr).toContain('Unknown Markdown element "h7"');
  });

  test("--styles rejects non-string style values", async () => {
    const { stderr, exitCode } = await runCli(
      "--styles",
      JSON.stringify({ h1: 123 }),
      "examples/email.md",
    );
    expect(exitCode).not.toBe(0);
    expect(stderr).toContain("must be a string");
  });

  test("--styles and --styles-file cannot be used together", async () => {
    const stylesPath = resolve(__dirname, "./fixtures/styles.json");
    const { stderr, exitCode } = await runCli(
      "--styles",
      JSON.stringify({ h1: "font-bold" }),
      "--styles-file",
      stylesPath,
      "examples/email.md",
    );
    expect(exitCode).not.toBe(0);
    expect(stderr).toContain(
      "--styles and --styles-file cannot be used together",
    );
  });
});
