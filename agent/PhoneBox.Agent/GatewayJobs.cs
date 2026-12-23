using System.Text.Json;

namespace PhoneBox.Agent;

/// <summary>One scheduled Hermes job. Status only: no name, prompt, script, URL, delivery target or error text (job names can hold private text).</summary>
public sealed record HermesJobRow(string? State, bool Enabled, string? Schedule, string? NextRunAt, string? LastRunAt, string? LastStatus, int FailureStreak);

public sealed record HermesJobsSnapshot(bool Available, string? Reason, IReadOnlyList<HermesJobRow> Jobs)
{
    public static HermesJobsSnapshot Unavailable(string reason) => new(false, reason, Array.Empty<HermesJobRow>());
}

public static class GatewayJobs
{
    /// <summary>Parses GET /api/jobs. A bad response is Unavailable, never an exception.</summary>
    public static HermesJobsSnapshot Parse(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            if (root.ValueKind != JsonValueKind.Object || !root.TryGetProperty("jobs", out var jobs) || jobs.ValueKind != JsonValueKind.Array)
                return HermesJobsSnapshot.Unavailable("bad_response");

            var rows = new List<HermesJobRow>();
            foreach (var j in jobs.EnumerateArray())
            {
                if (j.ValueKind != JsonValueKind.Object) continue;
                rows.Add(new HermesJobRow(
                    State: Str(j, "state"),
                    Enabled: j.TryGetProperty("enabled", out var en) && en.ValueKind == JsonValueKind.True,
                    Schedule: Str(j, "schedule_display"),
                    NextRunAt: Str(j, "next_run_at"),
                    LastRunAt: Str(j, "last_run_at"),
                    LastStatus: Str(j, "last_status"),
                    FailureStreak: j.TryGetProperty("failure_streak", out var fs) && fs.TryGetInt32(out var n) ? n : 0));
            }
            return new HermesJobsSnapshot(true, null, rows);
        }
        catch (JsonException)
        {
            return HermesJobsSnapshot.Unavailable("bad_response");
        }
    }

    /// <summary>GET /api/jobs with the key. Failures (no route, 401, unreachable) are Unavailable, never thrown.</summary>
    public static async Task<HermesJobsSnapshot> FetchAsync(HttpClient http, string baseUrl, string apiKey, CancellationToken ct)
    {
        using var req = new HttpRequestMessage(HttpMethod.Get, baseUrl.TrimEnd('/') + "/api/jobs");
        req.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);
        try
        {
            using var res = await http.SendAsync(req, ct);
            if (res.StatusCode == System.Net.HttpStatusCode.Unauthorized) return HermesJobsSnapshot.Unavailable("unauthorized");
            if (!res.IsSuccessStatusCode) return HermesJobsSnapshot.Unavailable("http_" + (int)res.StatusCode);
            return Parse(await res.Content.ReadAsStringAsync(ct));
        }
        catch (HttpRequestException)
        {
            return HermesJobsSnapshot.Unavailable("unreachable");
        }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested)
        {
            return HermesJobsSnapshot.Unavailable("unreachable");
        }
    }

    private static string? Str(JsonElement e, string name) =>
        e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
}
