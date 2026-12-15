import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import process from "node:process";
import * as prettier from "prettier";

function gitPaths(args) {
  return execFileSync("git", args, { encoding: "utf8" }).split("\0").filter(Boolean);
}

const write = process.argv.includes("--write");
const base = process.argv.slice(2).find((argument) => argument !== "--write");
const compareTo = base && !/^0+$/.test(base) ? base : "HEAD";
const files = gitPaths(["diff", "--name-only", "--diff-filter=ACMRT", "-z", compareTo, "--"]);
if (compareTo === "HEAD") {
  files.push(...gitPaths(["ls-files", "--others", "--exclude-standard", "-z"]));
}

const unformatted = [];
for (const filepath of new Set(files)) {
  const { ignored, inferredParser } = await prettier.getFileInfo(filepath, {
    ignorePath: ".prettierignore"
  });
  if (ignored || !inferredParser) continue;

  const original = await readFile(filepath, "utf8");
  const options = await prettier.resolveConfig(filepath);
  const formatted = await prettier.format(original, { ...options, filepath });
  if (formatted === original) continue;

  if (write) {
    await writeFile(filepath, formatted);
    console.log(filepath);
  } else {
    unformatted.push(filepath);
  }
}

if (unformatted.length) {
  console.error(`Run npm run format:write to format these files:\n${unformatted.join("\n")}`);
  process.exitCode = 1;
}
