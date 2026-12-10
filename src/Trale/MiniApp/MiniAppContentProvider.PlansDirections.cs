using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Туда и обратно» (plans-directions; A2.3, третий) — план A2, раздел 10.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianPlansDirections).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianPlansDirections/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Вхожу и выхожу» (уроки 1–5), II «Вверх, вниз, через» (6–10), III «Туда или сюда» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildPlansDirectionsModule()
    {
        return new ModuleDto
        {
            Id = "plans-directions",
            Title = "Туда и обратно",
            Description = "Скажу и пойму: войти, выйти, подняться, спуститься, перейти — сейчас, вчера и завтра",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
