using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Новости» (real-news) — концепция B2, B2.2.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianRealNews).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianRealNews/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Погода и город» (уроки 1–5), II «Спорт и еда» (6–10), III «Первая полоса» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildRealNewsModule()
    {
        return new ModuleDto
        {
            Id = "real-news",
            Title = "Новости",
            Description = "Пойму новости о погоде, городе, спорте и еде",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
