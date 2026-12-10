using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Кто это сделал» (past-who; A2.2, второй) — план A2, раздел 6.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianPastWho).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianPastWho/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Он пришёл, она ушла» (уроки 1–5), II «Кто съел?» (6–10), III «Что случилось?» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildPastWhoModule()
    {
        return new ModuleDto
        {
            Id = "past-who",
            Title = "Кто это сделал",
            Description = "Скажу, кто что сделал, и пойму рассказ про других",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
