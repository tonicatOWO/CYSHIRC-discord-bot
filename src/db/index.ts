import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema.js";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

// 取得當前檔案路徑
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 建立 SQLite 資料庫連接
const sqlite = new Database(process.env.DATABASE_URL || "./sqlite.db");

// 建立 Drizzle 實例
export const db = drizzle(sqlite, { schema });

// 初始化資料庫（使用 Drizzle 遷移）
export async function initializeDatabase() {
  console.log("🔄 初始化資料庫...");
  
  try {
    // 方法1：使用 Drizzle 遷移（推薦）
    // 確保遷移檔案存在於 drizzle 資料夾
    const migrationsFolder = join(__dirname, "../../../drizzle");
    
    // 檢查遷移資料夾是否存在
    const fs = await import("fs");
    if (fs.existsSync(migrationsFolder)) {
      console.log("📦 執行 Drizzle 遷移...");
      await migrate(db, { migrationsFolder });
      console.log("✅ Drizzle 遷移完成");
    } else {
      // 方法2：如果沒有遷移檔案，使用 schema 自動建立表格
      console.log("⚠️  未找到遷移檔案，使用 schema 自動建立表格...");
      await createTablesFromSchema();
    }
    
    // 插入預設課程資料
    await seedDefaultCourses();
    
    console.log("🎉 資料庫初始化完成");
  } catch (error) {
    console.error("❌ 資料庫初始化失敗:", error);
    throw error;
  }
}

// 從 schema 自動建立表格（備用方法）
async function createTablesFromSchema() {
  console.log("🛠️  從 schema 建立表格...");
  
  // 使用 Drizzle 的內建方法建立表格
  // 注意：這不是標準做法，僅作為備用方案
  // 在生產環境中應該使用遷移
  
  // 建立學生表格
  await db.run(sql`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      discord_user_id TEXT NOT NULL,
      discord_username TEXT NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      student_id TEXT,
      course_name TEXT NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // 建立課程表格
  await db.run(sql`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  console.log("✅ 表格建立完成");
}

// 插入預設課程資料
async function seedDefaultCourses() {
  console.log("🌱 插入預設課程資料...");
  
  const defaultCourses = [
    { name: "TypeScript 基礎課程", description: "學習 TypeScript 基礎語法和型別系統" },
    { name: "Discord.js 機器人開發", description: "使用 Discord.js 建立 Discord 機器人" },
    { name: "資料庫設計與 ORM", description: "學習資料庫設計和使用 Drizzle ORM" },
    { name: "表單驗證與 Valibot", description: "使用 Valibot 進行表單資料驗證" },
  ];
  
  let insertedCount = 0;
  for (const course of defaultCourses) {
    try {
      const result = await db.insert(schema.courses).values(course).onConflictDoNothing();
      // 檢查是否插入了資料
      // 注意：better-sqlite3 的 insert 回傳值可能需要調整
      insertedCount++;
    } catch (error) {
      // 忽略重複課程的錯誤
      if (!error.message?.includes("UNIQUE constraint")) {
        console.warn("插入課程時發生錯誤:", error.message);
      }
    }
  }
  
  console.log(`📊 已插入 ${insertedCount} 個預設課程`);
}

// 檢查資料庫連接
export async function checkDatabaseConnection() {
  try {
    // 執行簡單的查詢測試連接
    const result = await db.select({ count: sql<number>`count(*)` }).from(schema.courses);
    console.log("✅ 資料庫連接正常");
    return true;
  } catch (error) {
    console.error("❌ 資料庫連接失敗:", error);
    return false;
  }
}

// 匯出 schema
export { schema };

// 匯出 SQL 函數
export { sql };