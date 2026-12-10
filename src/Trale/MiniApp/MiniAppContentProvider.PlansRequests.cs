using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Сделай, пожалуйста» (plans-requests; A2.3, второй) — план A2, раздел 9.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianPlansRequests).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianPlansRequests/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Иди сюда, дай мне» (уроки 1–5), II «Сделай» (6–10), III «Не надо. Можно?» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildPlansRequestsModule()
    {
        return new ModuleDto
        {
            Id = "plans-requests",
            Title = "Сделай, пожалуйста",
            Description = "Попрошу, предложу и вежливо скажу «не надо»",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
