using PhoneBox.Agent;
using Xunit;

namespace PhoneBox.Agent.Tests;

// Parses the Hermes /api/sessions list for the phone's Sessions widget. Fixture uses the real field names with made-up values.
public class HermesSessionsTests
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
        var snap = HermesSessions.Parse(Fixture);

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
        var snap = HermesSessions.Parse("not json");
        Assert.False(snap.Available);
        Assert.Equal("bad_response", snap.Reason);
        Assert.Empty(snap.Recent);
        Assert.Null(snap.ActiveModel);
    }

    [Fact]
    public async Task Fetch_UnreachableGatewayIsUnavailableNotAnException()
    {
        var snap = await HermesSessions.FetchAsync(HermesStatus.Http, "http://127.0.0.1:1", "k", 5, CancellationToken.None);
        Assert.False(snap.Available);
        Assert.Equal("unreachable", snap.Reason);
    }

    [Fact]
    public void Parse_EmptyListHasNoActiveModel()
    {
        var snap = HermesSessions.Parse("{\"object\":\"list\",\"data\":[]}");
        Assert.True(snap.Available);
        Assert.Empty(snap.Recent);
        Assert.Null(snap.ActiveModel);
    }
}
