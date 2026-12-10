using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Выходные» (past-weekend; A2.2, третий) — план A2, раздел 7.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianPastWeekend).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianPastWeekend/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Мы поехали» (уроки 1–5), II «Что мы делали» (6–10), III «Как было» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildPastWeekendModule()
    {
        return new ModuleDto
        {
            Id = "past-weekend",
            Title = "Выходные",
            Description = "Расскажу про выходные: с кем, куда ездили и как было",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
