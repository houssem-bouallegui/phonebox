using System.Net;
using System.Text;
using PhoneBox.Agent;
using Xunit;

/// <summary>The Hermes status widget reads the local gateway's /health/detailed. Read-only; the key never leaves the agent.</summary>
public sealed class GatewayStatusTests
{
    private sealed class FixedHandler(HttpStatusCode code, string body) : HttpMessageHandler
    {
        public string? SeenAuth;
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            SeenAuth = request.Headers.Authorization?.ToString();
            return Task.FromResult(new HttpResponseMessage(code) { Content = new StringContent(body, Encoding.UTF8, "application/json") });
        }
    }

    [Fact]
    public void Parse_maps_running_gateway_fields()
    {
        var json = File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Fixtures", "hermes-health.json"));

        var s = GatewayStatus.Parse(json);

        Assert.True(s.Available);
        Assert.Equal("running", s.GatewayState);
        Assert.Equal(1, s.ActiveAgents);
        Assert.True(s.GatewayBusy);
        Assert.Null(s.LastRequestAt); // no API request yet: shown as unknown, not as "now"
    }

    [Fact]
    public void Parse_reads_last_request_time_when_present()
    {
        var json = """{"status":"ok","gateway_state":"running","active_agents":0,"gateway_busy":false,"api_server":{"last_request_at":"2026-12-07T00:10:00+00:00"}}""";

        var s = GatewayStatus.Parse(json);

        Assert.Equal(new DateTimeOffset(2026, 12, 7, 0, 10, 0, TimeSpan.Zero), s.LastRequestAt);
    }

    [Fact]
    public void Parse_garbage_is_unavailable_not_an_exception()
    {
        Assert.False(GatewayStatus.Parse("<html>").Available);
    }

    [Fact]
    public async Task Fetch_sends_bearer_key_and_maps_success()
    {
        var handler = new FixedHandler(HttpStatusCode.OK, """{"status":"ok","gateway_state":"running"}""");
        using var http = new HttpClient(handler);

        var s = await GatewayStatus.FetchAsync(http, "http://127.0.0.1:8642", "k".PadRight(19, 'x'), CancellationToken.None);

        Assert.True(s.Available);
        Assert.Equal("Bearer " + "k".PadRight(19, 'x'), handler.SeenAuth);
    }

    [Fact]
    public async Task Fetch_401_is_unavailable_with_reason()
    {
        using var http = new HttpClient(new FixedHandler(HttpStatusCode.Unauthorized, "{}"));

        var s = await GatewayStatus.FetchAsync(http, "http://127.0.0.1:8642", "wrong-key-value", CancellationToken.None);

        Assert.False(s.Available);
        Assert.Equal("unauthorized", s.Reason);
    }

    [Fact]
    public async Task Fetch_refused_connection_is_unavailable_not_an_exception()
    {
        using var http = new HttpClient(new ThrowingHandler());

        var s = await GatewayStatus.FetchAsync(http, "http://127.0.0.1:8642", "any-key-value", CancellationToken.None);

        Assert.False(s.Available);
        Assert.Equal("unreachable", s.Reason);
    }

    private sealed class ThrowingHandler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct) =>
            throw new HttpRequestException("connection refused");
    }

    [Fact]
    public void ReadApiKey_takes_value_from_env_file_and_ignores_comments()
    {
        var dir = Path.Combine(Path.GetTempPath(), "hermes-status-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        try
        {
            var env = Path.Combine(dir, ".env");
            File.WriteAllText(env, "# comment\nOTHER=1\nAPI_SERVER_KEY=abcdef0123456789xyz\n");

            Assert.Equal("abcdef0123456789xyz", GatewayStatus.ReadApiKey(env));
            Assert.Null(GatewayStatus.ReadApiKey(Path.Combine(dir, "missing.env")));
        }
        finally
        {
            Directory.Delete(dir, recursive: true);
        }
    }
}
