import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { db } from "../src/lib/prisma";
import { bootstrapAdmin } from "./lib/bootstrap-admin";

function passwordPrompt(label: string): Promise<string> {
  if (!stdin.isTTY)
    throw new Error(
      "Use an interactive terminal, or configure SEED_ADMIN_* variables and run db:seed.",
    );
  stdout.write(label);
  stdin.setRawMode(true);
  stdin.resume();
  return new Promise((resolve, reject) => {
    let value = "";
    const cleanup = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", handler);
      stdout.write("\n");
    };
    const handler = (chunk: Buffer) => {
      const input = chunk.toString("utf8");
      if (input === "\u0003") {
        cleanup();
        reject(new Error("Cancelled."));
        return;
      }
      if (input.includes("\r") || input.includes("\n")) {
        cleanup();
        resolve(value);
        return;
      }
      if (input === "\u007f" || input === "\b") {
        value = value.slice(0, -1);
        return;
      }
      if (!/[\x00-\x1f]/.test(input)) value += input;
    };
    stdin.on("data", handler);
  });
}
async function main() {
  if (await db.user.count({ where: { role: "SUPER_ADMIN" } }))
    throw new Error("An administrator already exists. Invite additional users in the CMS.");
  const prompt = createInterface({ input: stdin, output: stdout });
  const name =
    process.env.SEED_ADMIN_NAME?.trim() || (await prompt.question("Administrator name: "));
  const email =
    process.env.SEED_ADMIN_EMAIL?.trim() || (await prompt.question("Administrator email: "));
  prompt.close();
  const password = await passwordPrompt("Password (8+ characters, hidden): ");
  const confirm = await passwordPrompt("Confirm password (hidden): ");
  if (password !== confirm) throw new Error("Passwords do not match.");
  await bootstrapAdmin({ name, email, password });
  console.info("Administrator created. Sign in at /admin/login. Your password was not logged.");
}
main()
  .catch((error: unknown) => {
    console.error(
      error instanceof Error &&
        /^(An administrator|Passwords|Use an interactive|Cancelled)/.test(error.message)
        ? error.message
        : "Could not create administrator. Check configuration and use a valid email, name, and password of at least 8 characters.",
    );
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
