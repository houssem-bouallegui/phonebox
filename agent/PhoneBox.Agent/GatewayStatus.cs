using System.Globalization;
using System.Net;
using System.Net.Http.Headers;
using System.Text.Json;

namespace PhoneBox.Agent;

/// <summary>Gateway status for the phone's Hermes widget. Read-only: one GET to the local API server's /health/detailed.</summary>
public sealed record HermesStatusSnapshot(
    bool Available,
    string? Reason,
    string? GatewayState,
    int ActiveAgents,
    bool GatewayBusy,
    DateTimeOffset? LastRequestAt)
{
    public static HermesStatusSnapshot Unavailable(string reason) =>
        new(false, reason, null, 0, false, null);
}

public static class GatewayStatus
{
    /// <summary>The local API server (Hermes's default port); the key is read from the .env next to it.</summary>
    internal const string BaseUrl = "http://127.0.0.1:8642";
    internal static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(4) };

    /// <summary>Hermes's .env, in its data folder (%LOCALAPPDATA%\hermes on Windows).</summary>
    internal static string EnvPath => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "hermes", ".env");

    /// <summary>Reads API_SERVER_KEY from Hermes's .env. The key is used for the request only; it is never logged or saved.</summary>
    public static string? ReadApiKey(string envPath)
    {
        if (!File.Exists(envPath)) return null;
        foreach (var raw in File.ReadLines(envPath))
        {
            var line = raw.Trim();
            if (line.StartsWith('#') || !line.StartsWith("API_SERVER_KEY=", StringComparison.Ordinal)) continue;
            var value = line["API_SERVER_KEY=".Length..].Trim();
            return value.Length > 0 ? value : null;
        }
        return null;
    }

    public static HermesStatusSnapshot Parse(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            if (root.ValueKind != JsonValueKind.Object) return HermesStatusSnapshot.Unavailable("bad_response");

            DateTimeOffset? last = null;
            if (root.TryGetProperty("api_server", out var api)
                && api.TryGetProperty("last_request_at", out var lr)
                && lr.ValueKind == JsonValueKind.String
                && DateTimeOffset.TryParse(lr.GetString(), CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsed))
                last = parsed;

            return new HermesStatusSnapshot(
                Available: true,
                Reason: null,
                GatewayState: root.TryGetProperty("gateway_state", out var gs) && gs.ValueKind == JsonValueKind.String ? gs.GetString() : null,
                ActiveAgents: root.TryGetProperty("active_agents", out var aa) && aa.ValueKind == JsonValueKind.Number ? aa.GetInt32() : 0,
                GatewayBusy: root.TryGetProperty("gateway_busy", out var gb) && gb.ValueKind == JsonValueKind.True,
                LastRequestAt: last);
        }
        catch (JsonException)
        {
            return HermesStatusSnapshot.Unavailable("bad_response");
        }
    }

    public static async Task<HermesStatusSnapshot> FetchAsync(HttpClient http, string baseUrl, string apiKey, CancellationToken ct)
    {
        using var req = new HttpRequestMessage(HttpMethod.Get, baseUrl.TrimEnd('/') + "/health/detailed");
        req.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        try
        {
            using var res = await http.SendAsync(req, ct);
            if (res.StatusCode == HttpStatusCode.Unauthorized) return HermesStatusSnapshot.Unavailable("unauthorized");
            if (!res.IsSuccessStatusCode) return HermesStatusSnapshot.Unavailable("http_" + (int)res.StatusCode);
            return Parse(await res.Content.ReadAsStringAsync(ct));
        }
        catch (HttpRequestException)
        {
            return HermesStatusSnapshot.Unavailable("unreachable");
        }
        catch (TaskCanceledException) when (!ct.IsCancellationRequested)
        {
            return HermesStatusSnapshot.Unavailable("unreachable");
        }
    }
}
