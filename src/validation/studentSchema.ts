import * as v from "valibot";

// 學員資料驗證 schema
export const studentSchema = v.object({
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

// 學員資料型別
export type StudentFormData = v.InferInput<typeof studentSchema>;

// 驗證函數
export function validateStudentData(data: unknown): StudentFormData {
  return v.parse(studentSchema, data);
}

// 安全驗證函數（回傳結果而非拋出錯誤）
export function safeValidateStudentData(data: unknown): v.SafeParseResult<typeof studentSchema> {
  return v.safeParse(studentSchema, data);
}

// 課程資料驗證 schema
export const courseSchema = v.object({
  name: v.pipe(
    v.string("課程名稱必須是字串"),
    v.minLength(2, "課程名稱至少需要 2 個字元"),
    v.maxLength(100, "課程名稱最多 100 個字元"),
    v.trim()
  ),
  description: v.optional(
    v.pipe(
      v.string("課程描述必須是字串"),
      v.maxLength(500, "課程描述最多 500 個字元"),
      v.trim()
    )
  ),
});

export type CourseFormData = v.InferInput<typeof courseSchema>;