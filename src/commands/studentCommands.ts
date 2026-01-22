import {
  Discord,
  Slash,
  SlashOption,
  SlashChoice,
  ModalComponent,
} from "discordx";
import {
  ApplicationCommandOptionType,
  CommandInteraction,
  EmbedBuilder,
  Colors,
  ModalSubmitInteraction,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import { StudentModal } from "../components/StudentModal.js";
import { studentService } from "../services/studentService.js";
import {
  safeValidateStudentData,
  type StudentFormData,
} from "../validation/studentSchema.js";
import { initializeDatabase } from "../db/index.js";

@Discord()
export class StudentCommands {
  // 初始化資料庫
  constructor() {
    // 在背景初始化資料庫
    initializeDatabase().catch(console.error);
  }

  @Slash({
    name: "register",
    description: "註冊學員資料（開啟表單）",
  })
  async register(interaction: CommandInteraction) {
    try {
      // 檢查是否已註冊
      const existingStudent = await studentService.getStudentByDiscordId(
        interaction.user.id
      );

      if (existingStudent) {
        const embed = new EmbedBuilder()
          .setColor(Colors.Orange)
          .setTitle("⚠️ 您已經註冊過了")
          .setDescription(
            `您已經註冊為學員！\n\n` +
              `**姓名：** ${existingStudent.fullName}\n` +
              `**電子郵件：** ${existingStudent.email}\n` +
              `**課程：** ${existingStudent.courseName}\n` +
              `**註冊時間：** ${new Date(
                existingStudent.createdAt
              ).toLocaleString("zh-TW")}`
          )
          .setFooter({ text: "使用 /update 來更新您的資料" });

        // 建立按鈕
        const updateButton = new ButtonBuilder()
          .setCustomId("update_existing")
          .setLabel("更新資料")
          .setStyle(ButtonStyle.Primary);

        const cancelButton = new ButtonBuilder()
          .setCustomId("cancel_register")
          .setLabel("取消")
          .setStyle(ButtonStyle.Secondary);

        const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
          updateButton,
          cancelButton
        );

        await interaction.reply({
          embeds: [embed],
          components: [row],
          ephemeral: true,
        });
        return;
      }

      // 顯示註冊 modal
      const modal = StudentModal.createRegisterModal();
      await interaction.showModal(modal);
    } catch (error) {
      console.error("註冊命令錯誤:", error);
      await interaction.reply({
        content: "❌ 發生錯誤，請稍後再試",
        ephemeral: true,
      });
    }
  }

  @Slash({
    name: "update",
    description: "更新學員資料",
  })
  async update(interaction: CommandInteraction) {
    try {
      // 檢查是否已註冊
      const existingStudent = await studentService.getStudentByDiscordId(
        interaction.user.id
      );

      if (!existingStudent) {
        const embed = new EmbedBuilder()
          .setColor(Colors.Red)
          .setTitle("❌ 尚未註冊")
          .setDescription("您尚未註冊為學員，請先使用 `/register` 命令註冊。")
          .setFooter({ text: "使用 /register 來註冊學員資料" });

        await interaction.reply({
          embeds: [embed],
          ephemeral: true,
        });
        return;
      }

      // 顯示更新 modal（預填現有資料）
      const existingData: Partial<StudentFormData> = {
        fullName: existingStudent.fullName,
        email: existingStudent.email,
        studentId: existingStudent.studentId || undefined,
        courseName: existingStudent.courseName,
        notes: existingStudent.notes || undefined,
      };

      const modal = StudentModal.createUpdateModal(existingData);
      await interaction.showModal(modal);
    } catch (error) {
      console.error("更新命令錯誤:", error);
      await interaction.reply({
        content: "❌ 發生錯誤，請稍後再試",
        ephemeral: true,
      });
    }
  }

  @Slash({
    name: "profile",
    description: "查看我的學員資料",
  })
  async profile(interaction: CommandInteraction) {
    try {
      const student = await studentService.getStudentByDiscordId(
        interaction.user.id
      );

      if (!student) {
        const embed = new EmbedBuilder()
          .setColor(Colors.Red)
          .setTitle("❌ 尚未註冊")
          .setDescription("您尚未註冊為學員，請先使用 `/register` 命令註冊。")
          .setFooter({ text: "使用 /register 來註冊學員資料" });

        await interaction.reply({
          embeds: [embed],
          ephemeral: true,
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setColor(Colors.Blue)
        .setTitle("📋 學員資料")
        .setDescription(`**${student.fullName}** 的學員資料`)
        .addFields(
          { name: "👤 姓名", value: student.fullName, inline: true },
          { name: "📧 電子郵件", value: student.email, inline: true },
          {
            name: "🎓 學員編號",
            value: student.studentId || "未設定",
            inline: true,
          },
          { name: "📚 課程名稱", value: student.courseName, inline: true },
          {
            name: "📝 備註",
            value: student.notes || "無",
            inline: false,
          },
          {
            name: "📅 註冊時間",
            value: new Date(student.createdAt).toLocaleString("zh-TW"),
            inline: true,
          },
          {
            name: "🔄 最後更新",
            value: new Date(student.updatedAt).toLocaleString("zh-TW"),
            inline: true,
          }
        )
        .setFooter({ text: `Discord 使用者: ${student.discordUsername}` })
        .setTimestamp();

      await interaction.reply({
        embeds: [embed],
        ephemeral: true,
      });
    } catch (error) {
      console.error("個人資料命令錯誤:", error);
      await interaction.reply({
        content: "❌ 發生錯誤，請稍後再試",
        ephemeral: true,
      });
    }
  }

  @Slash({
    name: "courses",
    description: "查看可用課程",
  })
  async courses(interaction: CommandInteraction) {
    try {
      const courses = await studentService.getAllCourses();

      if (courses.length === 0) {
        const embed = new EmbedBuilder()
          .setColor(Colors.Yellow)
          .setTitle("📚 可用課程")
          .setDescription("目前沒有可用的課程")
          .setFooter({ text: "請聯繫管理員新增課程" });

        await interaction.reply({
          embeds: [embed],
          ephemeral: true,
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setColor(Colors.Green)
        .setTitle("📚 可用課程")
        .setDescription("以下是目前可用的課程：")
        .setFooter({ text: "註冊時請選擇其中一個課程名稱" });

      courses.forEach((course, index) => {
        embed.addFields({
          name: `${index + 1}. ${course.name}`,
          value: course.description || "無描述",
          inline: false,
        });
      });

      await interaction.reply({
        embeds: [embed],
        ephemeral: true,
      });
    } catch (error) {
      console.error("課程命令錯誤:", error);
      await interaction.reply({
        content: "❌ 發生錯誤，請稍後再試",
        ephemeral: true,
      });
    }
  }

  @Slash({
    name: "stats",
    description: "查看學員統計資料（管理員）",
  })
  async stats(
    @SlashOption({
      name: "course",
      description: "特定課程統計（可選）",
      type: ApplicationCommandOptionType.String,
      required: false,
    })
    courseName: string | undefined,
    interaction: CommandInteraction
  ) {
    try {
      // 檢查權限（簡單檢查，實際應用中應該檢查角色權限）
      // 這裡假設只有管理員可以使用此命令

      if (courseName) {
        // 特定課程統計
        const students = await studentService.getStudentsByCourse(courseName);

        const embed = new EmbedBuilder()
          .setColor(Colors.Purple)
          .setTitle(`📊 課程統計: ${courseName}`)
          .setDescription(`**${students.length}** 名學員註冊此課程`)
          .setFooter({ text: "學員統計資料" })
          .setTimestamp();

        if (students.length > 0) {
          const studentList = students
            .slice(0, 10) // 只顯示前10名
            .map(
              (student, index) =>
                `${index + 1}. ${student.fullName} (${student.discordUsername})`
            )
            .join("\n");

          if (students.length > 10) {
            embed.addFields({
              name: "👥 學員列表（前10名）",
              value: studentList + `\n\n...還有 ${students.length - 10} 名學員`,
              inline: false,
            });
          } else {
            embed.addFields({
              name: "👥 學員列表",
              value: studentList,
              inline: false,
            });
          }
        }

        await interaction.reply({
          embeds: [embed],
          ephemeral: true,
        });
      } else {
        // 總體統計
        const stats = await studentService.getStatistics();

        const embed = new EmbedBuilder()
          .setColor(Colors.Purple)
          .setTitle("📊 學員統計資料")
          .setDescription(`總共有 **${stats.totalStudents}** 名學員註冊`)
          .setFooter({ text: "學員統計資料" })
          .setTimestamp();

        if (stats.studentsByCourse.length > 0) {
          stats.studentsByCourse.forEach((courseStat) => {
            embed.addFields({
              name: courseStat.courseName,
              value: `${courseStat.count} 名學員`,
              inline: true,
            });
          });
        }

        await interaction.reply({
          embeds: [embed],
          ephemeral: true,
        });
      }
    } catch (error) {
      console.error("統計命令錯誤:", error);
      await interaction.reply({
        content: "❌ 發生錯誤，請稍後再試",
        ephemeral: true,
      });
    }
  }

  // Modal 提交處理器
  @ModalComponent({ id: "student_register" })
  async handleRegisterModal(interaction: ModalSubmitInteraction) {
    try {
      await interaction.deferReply({ ephemeral: true });

      // 提取表單資料
      const formData = StudentModal.extractFormData(interaction.fields.fields);

      // 使用 Valibot 驗證資料
      const validationResult = safeValidateStudentData(formData);

      if (!validationResult.success) {
        // 驗證失敗，顯示錯誤訊息
        const errorMessages = validationResult.issues
          .map((issue) => `• ${issue.message}`)
          .join("\n");

        const embed = new EmbedBuilder()
          .setColor(Colors.Red)
          .setTitle("❌ 表單驗證失敗")
          .setDescription("請修正以下錯誤：\n" + errorMessages)
          .setFooter({ text: "請重新填寫表單" });

        await interaction.editReply({ embeds: [embed] });
        return;
      }

      // 驗證成功，儲存到資料庫
      const validatedData = validationResult.output;
      const student = await studentService.createStudent(
        interaction.user.id,
        interaction.user.username,
        validatedData
      );

      // 建立成功回應
      const embed = new EmbedBuilder()
        .setColor(Colors.Green)
        .setTitle("✅ 註冊成功！")
        .setDescription(`**${student.fullName}** 已成功註冊為學員`)
        .addFields(
          { name: "📧 電子郵件", value: student.email, inline: true },
          { name: "📚 課程", value: student.courseName, inline: true },
          {
            name: "🎓 學員編號",
            value: student.studentId || "未設定",
            inline: true,
          }
        )
        .setFooter({ text: "使用 /profile 查看您的資料" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error("Modal 提交錯誤:", error);
      await interaction.editReply({
        content: "❌ 儲存資料時發生錯誤，請稍後再試",
      });
    }
  }

  // 更新 modal 提交處理器
  @ModalComponent({ id: "student_update" })
  async handleUpdateModal(interaction: ModalSubmitInteraction) {
    try {
      await interaction.deferReply({ ephemeral: true });

      // 提取表單資料
      const formData = StudentModal.extractFormData(interaction.fields.fields);

      // 使用 Valibot 驗證資料
      const validationResult = safeValidateStudentData(formData);

      if (!validationResult.success) {
        // 驗證失敗，顯示錯誤訊息
        const errorMessages = validationResult.issues
          .map((issue) => `• ${issue.message}`)
          .join("\n");

        const embed = new EmbedBuilder()
          .setColor(Colors.Red)
          .setTitle("❌ 表單驗證失敗")
          .setDescription("請修正以下錯誤：\n" + errorMessages)
          .setFooter({ text: "請重新填寫表單" });

        await interaction.editReply({ embeds: [embed] });
        return;
      }

      // 驗證成功，更新資料庫
      const validatedData = validationResult.output;
      const updatedStudent = await studentService.updateStudent(
        interaction.user.id,
        validatedData
      );

      if (!updatedStudent) {
        const embed = new EmbedBuilder()
          .setColor(Colors.Red)
          .setTitle("❌ 更新失敗")
          .setDescription("找不到您的學員資料，請先使用 `/register` 註冊。")
          .setFooter({ text: "使用 /register 來註冊學員資料" });

        await interaction.editReply({ embeds: [embed] });
        return;
      }

      // 建立成功回應
      const embed = new EmbedBuilder()
        .setColor(Colors.Green)
        .setTitle("✅ 資料更新成功！")
        .setDescription(`**${updatedStudent.fullName}** 的資料已更新`)
        .addFields(
          { name: "📧 電子郵件", value: updatedStudent.email, inline: true },
          { name: "📚 課程", value: updatedStudent.courseName, inline: true },
          {
            name: "🔄 最後更新",
            value: new Date(updatedStudent.updatedAt).toLocaleString("zh-TW"),
            inline: true,
          }
        )
        .setFooter({ text: "使用 /profile 查看您的完整資料" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });
    } catch (error) {
      console.error("更新 Modal 提交錯誤:", error);
      await interaction.editReply({
        content: "❌ 更新資料時發生錯誤，請稍後再試",
      });
    }
  }
}