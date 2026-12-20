// Boost X entry program.
// Validates POSTS.json (1 to 4 X post addresses), then copies it into the
// output directory the house reads.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const postsPath = join(here, "POSTS.json");

const parsed: unknown = JSON.parse(readFileSync(postsPath, "utf8"));
const posts =
  parsed !== null && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts: unknown }).posts
    : undefined;

const postUrl = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
if (
  !Array.isArray(posts) ||
  posts.length < 1 ||
  posts.length > 4 ||
  !posts.every((p) => typeof p === "string" && postUrl.test(p))
) {
  console.error(
    "POSTS.json must list 1 to 4 post addresses like https://x.com/<handle>/status/<id>",
  );
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(postsPath, join(outDir, "POSTS.json"));
console.log(`POSTS.json (${posts.length} posts) copied to ${outDir}`);
