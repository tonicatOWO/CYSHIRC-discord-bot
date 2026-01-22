// 簡單的測試腳本，驗證 Valibot 和 Drizzle 功能
import * as v from "valibot";

// 測試 Valibot schema
const studentSchema = v.object({
  fullName: v.pipe(
    v.string("姓名必須是字串"),
    v.minLength(2, "姓名至少需要 2 個字元"),
    v.maxLength(100, "姓名最多 100 個字元"),
    v.trim()
  ),
  email: v.pipe(
    v.string("電子郵件必須是字串"),
    v.email("請輸入有效的電子郵件地址"),
    v.maxLength(255, "電子郵件最多 255 個字元"),
    v.trim()
  ),
  studentId: v.optional(
    v.pipe(
      v.string("學員編號必須是字串"),
      v.minLength(3, "學員編號至少需要 3 個字元"),
      v.maxLength(50, "學員編號最多 50 個字元"),
      v.trim()
    )
  ),
  courseName: v.pipe(
    v.string("課程名稱必須是字串"),
    v.minLength(2, "課程名稱至少需要 2 個字元"),
    v.maxLength(100, "課程名稱最多 100 個字元"),
    v.trim()
  ),
  notes: v.optional(
    v.pipe(
      v.string("備註必須是字串"),
      v.maxLength(500, "備註最多 500 個字元"),
      v.trim()
    )
  ),
});

console.log("=== Valibot 驗證測試 ===\n");

// 測試有效資料
const validData = {
  fullName: "張小明",
  email: "xiaoming@example.com",
  studentId: "STU2024001",
  courseName: "TypeScript 基礎課程",
  notes: "這是測試資料"
};

console.log("測試有效資料:");
try {
  const result = v.parse(studentSchema, validData);
  console.log("✅ 驗證成功:", result);
} catch (error) {
  console.log("❌ 驗證失敗:", error.message);
}

console.log("\n---\n");

// 測試無效資料
const invalidData = {
  fullName: "A", // 太短
  email: "invalid-email", // 無效 email
  courseName: "T" // 太短
};

console.log("測試無效資料:");
try {
  const result = v.parse(studentSchema, invalidData);
  console.log("✅ 驗證成功:", result);
} catch (error) {
  console.log("❌ 驗證失敗:");
  if (error.issues) {
    error.issues.forEach((issue, index) => {
      console.log(`  ${index + 1}. ${issue.message}`);
    });
  }
}

console.log("\n=== 安全驗證測試 ===\n");

// 測試安全驗證
const safeResult = v.safeParse(studentSchema, validData);
console.log("安全驗證結果:");
console.log("成功:", safeResult.success);
if (safeResult.success) {
  console.log("資料:", safeResult.output);
} else {
  console.log("錯誤:");
  safeResult.issues.forEach((issue, index) => {
    console.log(`  ${index + 1}. ${issue.message}`);
  });
}

console.log("\n=== 測試完成 ===");