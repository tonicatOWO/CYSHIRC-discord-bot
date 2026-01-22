import {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  type ModalActionRowComponentBuilder,
} from "discord.js";
import type { StudentFormData } from "../validation/studentSchema.js";

export class StudentModal {
  // 建立學員註冊 modal
  static createRegisterModal(customId: string = "student_register") {
    const modal = new ModalBuilder()
      .setCustomId(customId)
      .setTitle("學員資料註冊");

    // 姓名輸入欄位
    const nameInput = new TextInputBuilder()
      .setCustomId("fullName")
      .setLabel("姓名")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("請輸入您的全名")
      .setMinLength(2)
      .setMaxLength(100)
      .setRequired(true);

    // 電子郵件輸入欄位
    const emailInput = new TextInputBuilder()
      .setCustomId("email")
      .setLabel("電子郵件")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("example@email.com")
      .setMinLength(5)
      .setMaxLength(255)
      .setRequired(true);

    // 學員編號輸入欄位（可選）
    const studentIdInput = new TextInputBuilder()
      .setCustomId("studentId")
      .setLabel("學員編號（可選）")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("例如：STU2024001")
      .setMinLength(3)
      .setMaxLength(50)
      .setRequired(false);

    // 課程名稱輸入欄位
    const courseInput = new TextInputBuilder()
      .setCustomId("courseName")
      .setLabel("課程名稱")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("例如：TypeScript 基礎課程")
      .setMinLength(2)
      .setMaxLength(100)
      .setRequired(true);

    // 備註輸入欄位（可選）
    const notesInput = new TextInputBuilder()
      .setCustomId("notes")
      .setLabel("備註（可選）")
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder("任何其他資訊...")
      .setMaxLength(500)
      .setRequired(false);

    // 建立行動列
    const nameActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        nameInput
      );
    const emailActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        emailInput
      );
    const studentIdActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        studentIdInput
      );
    const courseActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        courseInput
      );
    const notesActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        notesInput
      );

    // 將行動列加入 modal
    modal.addComponents(
      nameActionRow,
      emailActionRow,
      studentIdActionRow,
      courseActionRow,
      notesActionRow
    );

    return modal;
  }

  // 從 modal 提交中提取資料
  static extractFormData(
    fields: Map<string, any>
  ): Omit<StudentFormData, "studentId" | "notes"> & {
    studentId?: string;
    notes?: string;
  } {
    return {
      fullName: fields.get("fullName")?.value || "",
      email: fields.get("email")?.value || "",
      studentId: fields.get("studentId")?.value || undefined,
      courseName: fields.get("courseName")?.value || "",
      notes: fields.get("notes")?.value || undefined,
    };
  }

  // 建立學員資料更新 modal（預填現有資料）
  static createUpdateModal(
    existingData: Partial<StudentFormData>,
    customId: string = "student_update"
  ) {
    const modal = new ModalBuilder()
      .setCustomId(customId)
      .setTitle("更新學員資料");

    // 姓名輸入欄位（預填）
    const nameInput = new TextInputBuilder()
      .setCustomId("fullName")
      .setLabel("姓名")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("請輸入您的全名")
      .setValue(existingData.fullName || "")
      .setMinLength(2)
      .setMaxLength(100)
      .setRequired(true);

    // 電子郵件輸入欄位（預填）
    const emailInput = new TextInputBuilder()
      .setCustomId("email")
      .setLabel("電子郵件")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("example@email.com")
      .setValue(existingData.email || "")
      .setMinLength(5)
      .setMaxLength(255)
      .setRequired(true);

    // 學員編號輸入欄位（預填）
    const studentIdInput = new TextInputBuilder()
      .setCustomId("studentId")
      .setLabel("學員編號（可選）")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("例如：STU2024001")
      .setValue(existingData.studentId || "")
      .setMinLength(3)
      .setMaxLength(50)
      .setRequired(false);

    // 課程名稱輸入欄位（預填）
    const courseInput = new TextInputBuilder()
      .setCustomId("courseName")
      .setLabel("課程名稱")
      .setStyle(TextInputStyle.Short)
      .setPlaceholder("例如：TypeScript 基礎課程")
      .setValue(existingData.courseName || "")
      .setMinLength(2)
      .setMaxLength(100)
      .setRequired(true);

    // 備註輸入欄位（預填）
    const notesInput = new TextInputBuilder()
      .setCustomId("notes")
      .setLabel("備註（可選）")
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder("任何其他資訊...")
      .setValue(existingData.notes || "")
      .setMaxLength(500)
      .setRequired(false);

    // 建立行動列
    const nameActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        nameInput
      );
    const emailActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        emailInput
      );
    const studentIdActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        studentIdInput
      );
    const courseActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        courseInput
      );
    const notesActionRow =
      new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(
        notesInput
      );

    // 將行動列加入 modal
    modal.addComponents(
      nameActionRow,
      emailActionRow,
      studentIdActionRow,
      courseActionRow,
      notesActionRow
    );

    return modal;
  }
}