using System.Collections.Generic;

namespace Trale.MiniApp;

// Модуль «Врач и срочное» (plans-doctor; A2.3, четвёртый) — план A2, раздел 11.
// СТРОИТЕЛЬ МОДУЛЯ ПРАВИТ ТОЛЬКО ЭТОТ ФАЙЛ (и свою папку Lessons/GeorgianPlansDoctor).
// Общие файлы — ModuleRegistry.cs, MiniAppContentProvider.cs, Trale.csproj, CoursePlanner.cs — уже знают
// про модуль, их трогать не надо.
//
// Как включить модуль:
//   1. Заполнить список Lessons ниже: Lesson(1, …) … Lesson(15, …) — как в BuildCityModule():
//      название урока, короткая подпись, заголовок, цель и список слов и фраз урока.
//   2. Положить вопросы в src/Trale/Lessons/GeorgianPlansDoctor/: questions.json (урок 1),
//      questions2.json … questions15.json. В сборку они попадают сами (маска в Trale.csproj).
// Ученик видит урок, когда у него есть и строка Lesson(N, …) здесь, и файл вопросов, а файлы идут подряд
// с первого. Пока нет ни того, ни другого, модуля нет ни в каталоге, ни в «Задании дня».
//
// Части модуля: I «Что болит» (уроки 1–5), II «Аптека и врач» (6–10), III «Срочно» (11–15).
public partial class MiniAppContentProvider
{
    private static ModuleDto BuildPlansDoctorModule()
    {
        return new ModuleDto
        {
            Id = "plans-doctor",
            Title = "Врач и срочное",
            Description = "Объясню, что болит, куплю лекарство и позову на помощь",
            Lessons = new List<LessonDto>
            {
                // Уроки модуля — сюда.
            }
        };
    }
}
