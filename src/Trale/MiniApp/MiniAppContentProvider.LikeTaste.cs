using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Нравится» (like-taste) — план B1, раздел 8.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianLikeTaste).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianLikeTaste/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Мне нравится» (уроки 1–5), II «Мне нужно» (6–10), III «Помню и забыл» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildLikeTasteModule()
    {
        return new ModuleDto
        {
            Id = "like-taste",
            Title = "Нравится",
            Description = "Скажу, что мне и другим нравится, что нужно, что помню и что забыл",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
