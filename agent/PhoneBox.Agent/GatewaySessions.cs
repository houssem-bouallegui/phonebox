using System.Text.Json;

namespace PhoneBox.Agent;

/// <summary>One session in the Hermes session list. Metadata only: no title, preview or message text.</summary>
public sealed record HermesSessionRow(string? Model, string? Source, double StartedAt, double LastActive, long Tokens);

/// <summary>
/// The phone's Hermes sessions view: the newest sessions, the model of the newest one, and approximate token totals.
/// Tokens are each session's input plus output, which the gateway reports cumulatively per session, so a session
/// that spans midnight is counted in full on the day it was last active.
/// </summary>
public sealed record HermesSessionsSnapshot(bool Available, string? Reason, IReadOnlyList<HermesSessionRow> Recent, long? TokensToday = null, long? TokensYesterday = null)
{
    public string? ActiveModel => Recent.Count > 0 ? Recent[0].Model : null;

    public static HermesSessionsSnapshot Unavailable(string reason) => new(false, reason, Array.Empty<HermesSessionRow>());
}

public static class GatewaySessions
{
    // Africa/Tunis is a fixed UTC+1 with no DST, so the local day is fixed by this offset.
    private static readonly TimeSpan TunisOffset = TimeSpan.FromHours(1);

    /// <summary>Parses GET /api/sessions. Newest first by start time; a bad response is Unavailable, never an exception.</summary>
    public static HermesSessionsSnapshot Parse(string json, DateTimeOffset? now = null)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            if (root.ValueKind != JsonValueKind.Object || !root.TryGetProperty("data", out var data) || data.ValueKind != JsonValueKind.Array)
                return HermesSessionsSnapshot.Unavailable("bad_response");

            var rows = new List<HermesSessionRow>();
            foreach (var s in data.EnumerateArray())
            {
                if (s.ValueKind != JsonValueKind.Object) continue;
                rows.Add(new HermesSessionRow(
                    Model: Str(s, "model"),
                    Source: Str(s, "source"),
                    StartedAt: Num(s, "started_at"),
                    LastActive: Num(s, "last_active"),
                    Tokens: (long)(Num(s, "input_tokens") + Num(s, "output_tokens"))));
            }
            rows.Sort((a, b) => b.StartedAt.CompareTo(a.StartedAt));

            var local = (now ?? DateTimeOffset.UtcNow).ToOffset(TunisOffset);
            long todayStart = new DateTimeOffset(local.Date, TunisOffset).ToUnixTimeSeconds();
            long yesterdayStart = new DateTimeOffset(local.Date.AddDays(-1), TunisOffset).ToUnixTimeSeconds();
            long today = 0, yesterday = 0;
            foreach (var r in rows)
            {
                if (r.LastActive >= todayStart) today += r.Tokens;
                else if (r.LastActive >= yesterdayStart) yesterday += r.Tokens;
            }
            return new HermesSessionsSnapshot(true, null, rows, today, yesterday);
        }
        catch (JsonException)
        {
            return HermesSessionsSnapshot.Unavailable("bad_response");
        }
    }

    /// <summary>GET /api/sessions?limit=N with the key. Failures (no route, 401, unreachable) are Unavailable, never thrown.</summary>
    public static async Task<HermesSessionsSnapshot> FetchAsync(HttpClient http, string baseUrl, string apiKey, int limit, CancellationToken ct)
    {
        using var req = new HttpRequestMessage(HttpMethod.Get, baseUrl.TrimEnd('/') + "/api/sessions?limit=" + limit);
        req.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);
        try
        {
            using var res = await http.SendAsync(req, ct);
            if (res.StatusCode == System.Net.HttpStatusCode.Unauthorized) return HermesSessionsSnapshot.Unavailable("unauthorized");
            if (!res.IsSuccessStatusCode) return HermesSessionsSnapshot.Unavailable("http_" + (int)res.StatusCode);
            return Parse(await res.Content.ReadAsStringAsync(ct));
        }
        catch (HttpRequestException)
        {
            return HermesSessionsSnapshot.Unavailable("unreachable");
        }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested)
        {
            return HermesSessionsSnapshot.Unavailable("unreachable");
        }
    }

    private static double Num(JsonElement e, string name) =>
        e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : 0;

    private static string? Str(JsonElement e, string name) =>
        e.TryGetProperty(name, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;
}
