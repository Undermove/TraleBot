using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Потому что и чтобы» (if-why) — план B1, раздел 13.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianIfWhy).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianIfWhy/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Потому что» (уроки 1–5), II «Чтобы» (6–10), III «Я думаю, что…» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildIfWhyModule()
    {
        return new ModuleDto
        {
            Id = "if-why",
            Title = "Потому что и чтобы",
            Description = "Объясню причину и цель, скажу «я думаю, что…» и «тот, который…»",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
