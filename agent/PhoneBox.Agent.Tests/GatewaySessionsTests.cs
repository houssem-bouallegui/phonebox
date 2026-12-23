using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

// Parses the Hermes /api/sessions list for the phone's Sessions widget. Fixture uses the real field names with made-up values.
public class GatewaySessionsTests
{
    private const string Fixture = """
    {"object":"list","has_more":false,"offset":0,"limit":3,"data":[
      {"id":"a","source":"desktop","model":"model-x","started_at":1796593815.9,"ended_at":null,"end_reason":null,"title":"secret title","preview":"secret text"},
      {"id":"b","source":"local","model":"model-y","started_at":1796584750.6,"ended_at":1796595744.2,"end_reason":"ws_orphan_reap","title":"t"},
      {"id":"c","source":"local","model":"model-z","started_at":1796482057.7,"ended_at":null,"end_reason":null}
    ]}
    """;

    [Fact]
    public void Parse_ReadsRecentSessionsNewestFirstWithoutTitleOrPreview()
    {
        var snap = GatewaySessions.Parse(Fixture);

        Assert.True(snap.Available);
        Assert.Equal(3, snap.Recent.Count);
        Assert.Equal("model-x", snap.Recent[0].Model);
        Assert.Equal("desktop", snap.Recent[0].Source);
        Assert.Equal(1796593815.9, snap.Recent[0].StartedAt, 3);
        Assert.Equal("model-x", snap.ActiveModel);
        // no message text is carried into the snapshot
        Assert.DoesNotContain("secret", System.Text.Json.JsonSerializer.Serialize(snap));
    }

    [Fact]
    public void Parse_BadJsonIsUnavailableNotAnException()
    {
        var snap = GatewaySessions.Parse("not json");
        Assert.False(snap.Available);
        Assert.Equal("bad_response", snap.Reason);
        Assert.Empty(snap.Recent);
        Assert.Null(snap.ActiveModel);
    }

    [Fact]
    public async Task Fetch_UnreachableGatewayIsUnavailableNotAnException()
    {
        var snap = await GatewaySessions.FetchAsync(GatewayStatus.Http, "http://127.0.0.1:1", "k", 5, CancellationToken.None);
        Assert.False(snap.Available);
        Assert.Equal("unreachable", snap.Reason);
    }

    [Fact]
    public void Parse_EmptyListHasNoActiveModel()
    {
        var snap = GatewaySessions.Parse("{\"object\":\"list\",\"data\":[]}");
        Assert.True(snap.Available);
        Assert.Empty(snap.Recent);
        Assert.Null(snap.ActiveModel);
    }

    // Tunis is a fixed UTC+1 zone with no DST, so "today" starts at local midnight in that offset.
    private static readonly DateTimeOffset Now = DateTimeOffset.Parse("2026-12-09T12:00:00+01:00");
    private static long Midnight(int daysAgo) =>
        new DateTimeOffset(Now.Date.AddDays(-daysAgo), TimeSpan.FromHours(1)).ToUnixTimeSeconds();

    [Fact]
    public void TokenTotals_SumInputAndOutputBySessionLastActiveInTunisDays()
    {
        var tokens = "{\"object\":\"list\",\"data\":[" +
            $"{{\"id\":\"a\",\"input_tokens\":100,\"output_tokens\":50,\"last_active\":{Now.ToUnixTimeSeconds() - 3600}}}," +   // today: 150
            $"{{\"id\":\"b\",\"input_tokens\":10,\"output_tokens\":5,\"last_active\":{Midnight(0)}}}," +                  // exactly midnight: today, 15
            $"{{\"id\":\"c\",\"input_tokens\":900,\"output_tokens\":100,\"last_active\":{Midnight(1) + 20 * 3600}}}," +    // yesterday: 1000
            $"{{\"id\":\"d\",\"input_tokens\":7,\"output_tokens\":0,\"last_active\":{Midnight(1) + 1}}}," +               // yesterday: 7
            $"{{\"id\":\"e\",\"input_tokens\":999999,\"output_tokens\":1,\"last_active\":{Midnight(2) - 1}}}," +          // two days ago: ignored
            "{\"id\":\"f\",\"input_tokens\":5,\"output_tokens\":5}" +                                                       // no last_active: ignored
            "]}";
        var snap = GatewaySessions.Parse(tokens, Now);
        Assert.Equal(165, snap.TokensToday);
        Assert.Equal(1007, snap.TokensYesterday);
    }

    [Fact]
    public void TokenTotals_AreNullWhenUnavailable()
    {
        var snap = GatewaySessions.Parse("not json", Now);
        Assert.Null(snap.TokensToday);
        Assert.Null(snap.TokensYesterday);
    }
}
