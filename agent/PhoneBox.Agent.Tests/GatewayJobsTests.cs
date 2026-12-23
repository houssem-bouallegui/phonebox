using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

// Parses the Hermes /api/jobs list for the phone's scheduled-jobs widget. Fixture uses the real field names with made-up values.
public class GatewayJobsTests
{
    private const string Fixture = """
    {"jobs":[
      {"id":"j1","name":"Morning digest","state":"scheduled","enabled":true,"schedule_display":"daily 09:00","next_run_at":"2027-01-01T09:00:00+01:00","last_run_at":"2026-12-08T09:00:00+01:00","last_status":"ok","last_error":null,"failure_streak":0,"prompt":"SECRET PROMPT","base_url":"https://secret.example/hook","monitor_url":"https://secret.example/m","script":"C:\\secret\\run.ps1","workdir":"C:\\secret","context_from":["x"],"deliver":"secret-target"},
      {"id":"j2","name":"Backup","state":"paused","enabled":false,"schedule_display":"every 6h","next_run_at":null,"last_run_at":"2026-12-09T06:00:00+01:00","last_status":"error","last_error":"SECRET ERROR TEXT","failure_streak":3}
    ]}
    """;

    [Fact]
    public void Parse_ReadsStatusFieldsOnly()
    {
        var snap = GatewayJobs.Parse(Fixture);

        Assert.True(snap.Available);
        Assert.Equal(2, snap.Jobs.Count);
        var first = snap.Jobs[0];
        Assert.Equal("scheduled", first.State);
        Assert.True(first.Enabled);
        Assert.Equal("daily 09:00", first.Schedule);
        Assert.Equal("2027-01-01T09:00:00+01:00", first.NextRunAt);
        Assert.Equal("ok", first.LastStatus);
        Assert.Equal(0, first.FailureStreak);

        var second = snap.Jobs[1];
        Assert.Equal("paused", second.State);
        Assert.False(second.Enabled);
        Assert.Null(second.NextRunAt);
        Assert.Equal(3, second.FailureStreak);
    }

    [Fact]
    public void Parse_NeverCarriesPromptUrlScriptOrErrorText()
    {
        var json = System.Text.Json.JsonSerializer.Serialize(GatewayJobs.Parse(Fixture));

        foreach (var secret in new[] { "Morning digest", "Backup", "SECRET PROMPT", "secret.example", "run.ps1", "C:\\\\secret", "secret-target", "SECRET ERROR TEXT" })
            Assert.DoesNotContain(secret, json);
    }

    [Fact]
    public void Parse_NonIntegerFailureStreakIsZeroNotAnException()
    {
        var snap = GatewayJobs.Parse("""{"jobs":[{"state":"scheduled","failure_streak":2.5},{"state":"scheduled","failure_streak":1e12}]}""");

        Assert.True(snap.Available);
        Assert.Equal(2, snap.Jobs.Count);
        Assert.All(snap.Jobs, j => Assert.Equal(0, j.FailureStreak));
    }

    [Fact]
    public void Parse_BadJsonIsUnavailableNotAnException()
    {
        var snap = GatewayJobs.Parse("not json");
        Assert.False(snap.Available);
        Assert.Equal("bad_response", snap.Reason);
        Assert.Empty(snap.Jobs);
    }

    [Fact]
    public async Task Fetch_UnreachableGatewayIsUnavailableNotAnException()
    {
        var snap = await GatewayJobs.FetchAsync(GatewayStatus.Http, "http://127.0.0.1:1", "k", CancellationToken.None);
        Assert.False(snap.Available);
        Assert.Equal("unreachable", snap.Reason);
    }
}
