using System.Collections.Generic;
using System.Text.Json;

namespace Application.DailyTask;

/// <summary>How the task of the day and the course verdicts are stored in <see cref="Domain.Entities.DailyTaskState"/>.</summary>
internal static class DailyTaskJson
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);

    public static DailyTaskDto Read(string json) => JsonSerializer.Deserialize<DailyTaskDto>(json, Options)!;

    public static string Write(DailyTaskDto task) => JsonSerializer.Serialize(task with { Dev = false }, Options);

    /// <summary>moduleId → "known" | "lessons": how the one-minute module checks ended.</summary>
    public static Dictionary<string, string> ReadCourse(string json) =>
        JsonSerializer.Deserialize<Dictionary<string, string>>(json) ?? new();

    public static string WriteCourse(Dictionary<string, string> course) => JsonSerializer.Serialize(course);
}
