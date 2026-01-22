import { dirname, importx } from "@discordx/importer";

import { bot } from "./bot.js";
import { initializeDatabase } from "./db/index.js";

async function run() {
  // The following syntax should be used in the commonjs environment
  //
  // await importx(__dirname + "/{events,commands}/**/*.{ts,js}");

  // The following syntax should be used in the ECMAScript environment
  await importx(`${dirname(import.meta.url)}/{events,commands}/**/*.{ts,js}`);

  // Let's start the bot
  if (process.env.product !== "true") {
    await import("dotenv").then((d) => d.config());
  }

  if (!process.env.BOT_TOKEN) {
    throw Error("Could not find BOT_TOKEN in your environment");
  }

  // 初始化資料庫
  console.log("初始化資料庫...");
  await initializeDatabase();
  console.log("資料庫初始化完成");

  // Log in with your bot token
  await bot.login(process.env.BOT_TOKEN);
}

void (async () => {
  await run();
})();
