/*
  Warnings:

  - A unique constraint covering the columns `[user_id,section_lesson_id]` on the table `exam_results` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "exam_results_user_id_section_lesson_id_key" ON "exam_results"("user_id", "section_lesson_id");
