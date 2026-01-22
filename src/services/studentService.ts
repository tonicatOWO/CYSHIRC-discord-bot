import { db, schema } from "../db/index.js";
import { eq, desc } from "drizzle-orm";
import type { StudentFormData } from "../validation/studentSchema.js";

export class StudentService {
  // 建立學員資料
  async createStudent(
    discordUserId: string,
    discordUsername: string,
    formData: StudentFormData
  ) {
    const studentData = {
      discordUserId,
      discordUsername,
      fullName: formData.fullName,
      email: formData.email,
      studentId: formData.studentId || null,
      courseName: formData.courseName,
      notes: formData.notes || null,
    };

    const [student] = await db
      .insert(schema.students)
      .values(studentData)
      .returning();

    return student;
  }

  // 取得所有學員
  async getAllStudents() {
    return await db
      .select()
      .from(schema.students)
      .orderBy(desc(schema.students.createdAt));
  }

  // 根據 Discord 使用者 ID 取得學員
  async getStudentByDiscordId(discordUserId: string) {
    const [student] = await db
      .select()
      .from(schema.students)
      .where(eq(schema.students.discordUserId, discordUserId))
      .limit(1);

    return student || null;
  }

  // 更新學員資料
  async updateStudent(
    discordUserId: string,
    formData: Partial<StudentFormData>
  ) {
    const updateData: Record<string, any> = {};
    
    if (formData.fullName) updateData.fullName = formData.fullName;
    if (formData.email) updateData.email = formData.email;
    if (formData.studentId !== undefined) updateData.studentId = formData.studentId || null;
    if (formData.courseName) updateData.courseName = formData.courseName;
    if (formData.notes !== undefined) updateData.notes = formData.notes || null;
    
    updateData.updatedAt = new Date().toISOString();

    const [student] = await db
      .update(schema.students)
      .set(updateData)
      .where(eq(schema.students.discordUserId, discordUserId))
      .returning();

    return student || null;
  }

  // 刪除學員資料
  async deleteStudent(discordUserId: string) {
    const [student] = await db
      .delete(schema.students)
      .where(eq(schema.students.discordUserId, discordUserId))
      .returning();

    return student || null;
  }

  // 取得所有課程
  async getAllCourses() {
    return await db
      .select()
      .from(schema.courses)
      .orderBy(schema.courses.name);
  }

  // 根據課程名稱搜尋學員
  async getStudentsByCourse(courseName: string) {
    return await db
      .select()
      .from(schema.students)
      .where(eq(schema.students.courseName, courseName))
      .orderBy(desc(schema.students.createdAt));
  }

  // 統計資料
  async getStatistics() {
    const totalStudents = await db
      .select({ count: sql<number>`count(*)` })
      .from(schema.students);

    const studentsByCourse = await db
      .select({
        courseName: schema.students.courseName,
        count: sql<number>`count(*)`,
      })
      .from(schema.students)
      .groupBy(schema.students.courseName);

    return {
      totalStudents: totalStudents[0]?.count || 0,
      studentsByCourse,
    };
  }
}

// 匯出單例實例
export const studentService = new StudentService();

// 匯出 SQL 函數
import { sql } from "drizzle-orm";
export { sql };