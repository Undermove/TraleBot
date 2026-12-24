using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Ни разу не был» (say-never) — концепция B2, B2.1.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianSayNever).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianSayNever/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Ни разу» (уроки 1–5), II «Уже пробовал» (6–10), III «Расскажи о себе» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildSayNeverModule()
    {
        return new ModuleDto
        {
            Id = "say-never",
            Title = "Ни разу не был",
            Description = "Расскажу, что пробовал и где ни разу не был",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
