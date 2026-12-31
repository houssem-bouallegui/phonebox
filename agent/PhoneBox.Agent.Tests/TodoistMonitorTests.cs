using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using PhoneBox.Agent;
using Xunit;

/// <summary>Todoist API v1 as a source of the Task board widget (docs/TODOIST.md).</summary>
public sealed class TodoistMonitorTests : IDisposable
{
    private const string Token = "todoist_secret_token_0123456789";
    private readonly string _dir = Directory.CreateTempSubdirectory("pb-todoist-").FullName;
    private readonly FakeTime _time = new(DateTimeOffset.Parse("2026-12-29T12:00:00Z"));
    private readonly FakeTodoist _todoist = new();
    private readonly ListLogger<TodoistMonitor> _log = new();
    private static int _saves;

    public void Dispose() { try { Directory.Delete(_dir, true); } catch { } }

    private static string Json(bool enabled = true, string? token = Token, string source = "todoist", bool pageEnabled = true,
        string view = "inbox", bool complete = false, bool open = false) =>
        JsonSerializer.Serialize(new
        {
            todoist = new { enabled, token },
            pages = new[]
            {
                new { id = "home", title = "Home", enabled = true, widgets = Array.Empty<object>() },
                new { id = "p", title = "P", enabled = pageEnabled, widgets = new object[]
                {
                    new { id = "t", type = "trello", x = 0, y = 0, w = 5, h = 5, options = new { source, todoistView = view, completeTodoist = complete, openTodoist = open } },
                    new { id = "other", type = "trello", x = 5, y = 0, w = 5, h = 5, options = new { source, todoistView = "all" } },
                } },
            },
        });

    private (ConfigStore Store, TodoistMonitor Monitor, List<Uri> Opened) Start(string json)
    {
        var path = Path.Combine(_dir, Guid.NewGuid().ToString("N") + ".json");
        File.WriteAllText(path, json);
        var store = new ConfigStore(path);
        var opened = new List<Uri>();
        return (store, new TodoistMonitor(store, _log, _todoist, _time) { Opener = opened.Add }, opened);
    }

    private static void Save(ConfigStore store, string json)
    {
        File.WriteAllText(store.Path, json);
        File.SetLastWriteTimeUtc(store.Path, DateTime.UtcNow.AddSeconds(5 * Interlocked.Increment(ref _saves)));
    }

    private static Task Tick(TodoistMonitor monitor) => monitor.Tick(CancellationToken.None);
    private static TodoistSnapshot Shown(TodoistMonitor monitor, string widget = "p/t") => monitor.Board(null, widget)!.Snapshot;

    private static string Project(string id, string name, bool inbox = false) =>
        JsonSerializer.Serialize(new { id, name, inbox_project = inbox });

    private static string TaskItem(string id, string content, string projectId = "p-inbox", string? due = null, int priority = 1, bool recurring = false, bool isChecked = false, bool deleted = false) =>
        JsonSerializer.Serialize(new
        {
            id,
            content,
            project_id = projectId,
            priority,
            @checked = isChecked,
            is_deleted = deleted,
            due = due is null ? null : new { date = due, is_recurring = recurring }
        });

    private static string Page(IEnumerable<string> items, string? next = null) =>
        $$"""{"results":[{{string.Join(',', items)}}],"next_cursor":{{JsonSerializer.Serialize(next)}}}""";

    private sealed class FakeTime(DateTimeOffset now) : TimeProvider
    {
        public DateTimeOffset Now { get; set; } = now;
        public TimeZoneInfo Zone { get; set; } = TimeZoneInfo.Utc;
        public override DateTimeOffset GetUtcNow() => Now;
        public override TimeZoneInfo LocalTimeZone => Zone;
    }

    private sealed class FakeTodoist : HttpMessageHandler
    {
        public readonly List<(HttpMethod Method, string Uri, string? Auth)> Calls = [];
        public Func<HttpRequestMessage, int, HttpResponseMessage> Answer = (req, _) =>
        {
            var path = req.RequestUri!.AbsolutePath;
            if (path.EndsWith("/projects")) return Ok(Page([Project("p-inbox", "Inbox", inbox: true), Project("p-work", "Work")]));
            if (path.EndsWith("/tasks")) return Ok(Page([TaskItem("taskA1", "Buy milk")]));
            if (path.EndsWith("/close")) return new HttpResponseMessage(HttpStatusCode.NoContent);
            return new HttpResponseMessage(HttpStatusCode.NotFound);
        };

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken ct)
        {
            var auth = r.Headers.Authorization is { } a ? $"{a.Scheme} {a.Parameter}" : null;
            Calls.Add((r.Method, r.RequestUri!.AbsoluteUri, auth));
            return Task.FromResult(Answer(r, Calls.Count - 1));
        }
    }

    private static HttpResponseMessage Ok(string body, HttpStatusCode status = HttpStatusCode.OK) =>
        new(status) { Content = new StringContent(body, Encoding.UTF8, "application/json") };

    // ---------------------------------------------------------------- reading & views

    [Fact]
    public async Task ReadsProjectsAndTasksWithPaginationAndBearerAuth()
    {
        _todoist.Answer = (req, _) =>
        {
            var u = req.RequestUri!.AbsoluteUri;
            if (u.Contains("/projects") && !u.Contains("cursor=")) return Ok(Page([Project("p1", "Inbox", inbox: true)], "pc1"));
            if (u.Contains("/projects") && u.Contains("cursor=pc1")) return Ok(Page([Project("p2", "Work")]));
            if (u.Contains("/tasks") && !u.Contains("cursor=")) return Ok(Page([TaskItem("t1", "First", "p1")], "tc1"));
            if (u.Contains("/tasks") && u.Contains("cursor=tc1")) return Ok(Page([TaskItem("t2", "Second", "p2")]));
            return new HttpResponseMessage(HttpStatusCode.NotFound);
        };

        var (_, monitor, _) = Start(Json(view: "all"));
        await Tick(monitor);

        Assert.Equal(4, _todoist.Calls.Count);
        Assert.All(_todoist.Calls, c =>
        {
            Assert.Equal(HttpMethod.Get, c.Method);
            Assert.StartsWith("https://api.todoist.com/api/v1/", c.Uri);
            Assert.Equal("Bearer " + Token, c.Auth);
        });
        var shown = Shown(monitor);
        Assert.True(shown.Connected);
        Assert.Equal(["First", "Second"], shown.Cards.Select(c => c.Name));
        Assert.Equal(["Inbox", "Work"], shown.Cards.Select(c => c.List));
    }

    [Fact]
    public async Task FiltersViewsSortsByDueThenPriorityAndHidesIdsByDefault()
    {
        _todoist.Answer = (req, _) =>
        {
            if (req.RequestUri!.AbsolutePath.EndsWith("/projects"))
                return Ok(Page([Project("p-inbox", "Inbox", inbox: true), Project("p-work", "Work")]));
            return Ok(Page([
                TaskItem("t-nodate", "Undated inbox", "p-inbox", priority: 1),
                TaskItem("t-done", "Already done", "p-inbox", isChecked: true),
                TaskItem("t-del", "Deleted", "p-inbox", deleted: true),
                TaskItem("t-over", "Overdue work", "p-work", due: "2026-12-28", priority: 2),
                TaskItem("t-today-low", "Today normal", "p-inbox", due: "2026-12-29T18:00:00Z", priority: 1),
                TaskItem("t-today-p1", "Today urgent", "p-inbox", due: "2026-12-29", priority: 4),
                TaskItem("t-future", "Next week", "p-work", due: "2027-01-05", priority: 3),
            ]));
        };

        var (store, monitor, _) = Start(Json(view: "inbox"));
        await Tick(monitor);

        // Inbox view: excludes Work tasks and checked/deleted tasks, orders by due then priority desc
        var inbox = Shown(monitor, "p/t");
        Assert.Equal(["Today urgent", "Today normal", "Undated inbox"], inbox.Cards.Select(c => c.Name));
        Assert.True(inbox.Cards[0].Star);
        Assert.False(inbox.Cards[1].Star);
        Assert.Equal("2026-12-29", inbox.Cards[1].Date);
        Assert.All(inbox.Cards, c => Assert.Null(c.Task)); // read-only: no handles leak

        // All view on sibling widget
        var all = Shown(monitor, "p/other");
        Assert.Equal(["Overdue work", "Today urgent", "Today normal", "Next week", "Undated inbox"], all.Cards.Select(c => c.Name));

        // Today view: overdue + today across all projects
        Save(store, Json(view: "today"));
        Assert.Equal(["Overdue work", "Today urgent", "Today normal"], Shown(monitor, "p/t").Cards.Select(c => c.Name));

        // Planned view: all dated tasks
        Save(store, Json(view: "planned"));
        Assert.Equal(["Overdue work", "Today urgent", "Today normal", "Next week"], Shown(monitor, "p/t").Cards.Select(c => c.Name));

        // Never leaks Todoist IDs, URLs or token
        var wire = JsonSerializer.Serialize(monitor.Board(null, "p/t"));
        Assert.DoesNotContain("t-today-p1", wire);
        Assert.DoesNotContain("todoist.com", wire);
        Assert.DoesNotContain(Token, wire);
        Assert.Null(monitor.Board(null, "home/t"));
    }

    [Fact]
    public async Task NothingIsSentWhileOffUnusedOrWithoutValidToken()
    {
        foreach (var json in new[] { Json(enabled: false), Json(source: "trello"), Json(pageEnabled: false) })
            await Tick(Start(json).Monitor);
        foreach (var bad in new[] { null, "", "two words", "short" })
        {
            var (_, monitor, _) = Start(Json(token: bad));
            await Tick(monitor);
            Assert.Equal("setup", Shown(monitor).ErrorKind);
        }
        Assert.Empty(_todoist.Calls);
    }

    // ---------------------------------------------------------------- failures & rate limits

    [Theory]
    [InlineData(HttpStatusCode.Unauthorized)]
    [InlineData(HttpStatusCode.Forbidden)]
    public async Task RefusedTokenStopsPollingUntilChangedAndNeverLogsSecrets(HttpStatusCode status)
    {
        var (store, monitor, _) = Start(Json());
        await Tick(monitor);
        _time.Now += TodoistMonitor.PollEvery;
        _todoist.Answer = (_, _) => Ok("""{"error":"Invalid token"}""", status);
        await Tick(monitor);
        Assert.Equal(("refused", 0), (Shown(monitor).ErrorKind, Shown(monitor).Cards.Count));

        var countAfterRefusal = _todoist.Calls.Count;
        Save(store, Json(enabled: false));
        await Tick(monitor);
        Save(store, Json(enabled: true));
        _time.Now += TimeSpan.FromDays(1);
        await Tick(monitor);
        Assert.Equal((countAfterRefusal, "refused"), (_todoist.Calls.Count, Shown(monitor).ErrorKind));

        _todoist.Answer = (req, _) => req.RequestUri!.AbsolutePath.EndsWith("/projects")
            ? Ok(Page([Project("p-inbox", "Inbox", inbox: true)]))
            : Ok(Page([TaskItem("t1", "Back online")]));
        Save(store, Json(token: Token + "new"));
        await Tick(monitor);
        Assert.True(Shown(monitor).Connected);
        Assert.DoesNotContain(_log.Lines, l => l.Contains(Token) || l.Contains("Buy milk") || l.Contains("Invalid token"));
    }

    [Fact]
    public async Task KeepsLastTasksOnTransientErrorAndRespectsRetryAfter()
    {
        var (_, monitor, _) = Start(Json());
        await Tick(monitor);
        _time.Now += TodoistMonitor.PollEvery;
        _todoist.Answer = (_, _) =>
        {
            var r = Ok("", HttpStatusCode.TooManyRequests);
            r.Headers.RetryAfter = new(TimeSpan.FromMinutes(10));
            return r;
        };
        await Tick(monitor);
        var failed = Shown(monitor);
        Assert.Equal((false, "failed", 1), (failed.Connected, failed.ErrorKind, failed.Cards.Count));

        var callsBefore = _todoist.Calls.Count;
        _time.Now += TimeSpan.FromMinutes(9);
        await Tick(monitor);
        Assert.Equal(callsBefore, _todoist.Calls.Count);
        _time.Now += TimeSpan.FromMinutes(1);
        await Tick(monitor);
        Assert.True(_todoist.Calls.Count > callsBefore);
    }

    // ---------------------------------------------------------------- opt-in completion

    [Fact]
    public async Task CompletesOnlyWhenWidgetOptionIsOnWithValidHandleAndList()
    {
        var (_, monitor, _) = Start(Json(complete: true));
        await Tick(monitor);
        var board = monitor.Board(null, "p/t")!;
        Assert.True(board.CanComplete);
        var handle = Assert.NotNull(board.Snapshot.Cards[0].Task);

        static int? StatusOf(IResult r) => (r as IStatusCodeHttpResult)?.StatusCode;

        // Sibling widget without completeTodoist is rejected
        Assert.Equal(StatusCodes.Status404NotFound, StatusOf(await monitor.CompleteAsync(null, "p/other", handle, board.List, CancellationToken.None)));
        // Wrong list or unknown handle is rejected
        Assert.Equal(StatusCodes.Status404NotFound, StatusOf(await monitor.CompleteAsync(null, "p/t", handle, "wrong-list", CancellationToken.None)));
        Assert.Equal(StatusCodes.Status404NotFound, StatusOf(await monitor.CompleteAsync(null, "p/t", Guid.NewGuid(), board.List, CancellationToken.None)));

        // Valid completion calls POST /api/v1/tasks/taskA1/close and removes it from snapshot
        var ok = await monitor.CompleteAsync(null, "p/t", handle, board.List, CancellationToken.None);
        Assert.Equal(StatusCodes.Status200OK, StatusOf(ok));
        Assert.Contains(_todoist.Calls, c => c.Method == HttpMethod.Post && c.Uri == "https://api.todoist.com/api/v1/tasks/taskA1/close");
        Assert.Empty(Shown(monitor, "p/t").Cards);
    }

    [Fact]
    public async Task RecurringTaskCompletionTriggersRefresh()
    {
        var closeCalls = 0;
        _todoist.Answer = (req, _) =>
        {
            var path = req.RequestUri!.AbsolutePath;
            if (path.EndsWith("/projects")) return Ok(Page([Project("p-inbox", "Inbox", inbox: true)]));
            if (path.EndsWith("/close")) { closeCalls++; return new HttpResponseMessage(HttpStatusCode.NoContent); }
            return Ok(Page([TaskItem("t-rec", "Daily standup", due: closeCalls == 0 ? "2026-12-29" : "2026-12-30", recurring: true)]));
        };

        var (_, monitor, _) = Start(Json(complete: true));
        await Tick(monitor);
        var board = monitor.Board(null, "p/t")!;
        var handle = board.Snapshot.Cards[0].Task!.Value;
        Assert.Equal("2026-12-29", board.Snapshot.Cards[0].Date);

        await monitor.CompleteAsync(null, "p/t", handle, board.List, CancellationToken.None);
        var refreshed = monitor.Board(null, "p/t")!;
        Assert.Single(refreshed.Snapshot.Cards);
        Assert.Equal("2026-12-30", refreshed.Snapshot.Cards[0].Date);
        Assert.NotEqual(handle, refreshed.Snapshot.Cards[0].Task); // due date is part of the HMAC handle
    }

    [Fact]
    public async Task RecurringTaskCompletionInvalidatesHandleWhenRefreshFails()
    {
        var closeCalls = 0;
        _todoist.Answer = (req, _) =>
        {
            var path = req.RequestUri!.AbsolutePath;
            if (path.EndsWith("/close")) { closeCalls++; return new HttpResponseMessage(HttpStatusCode.NoContent); }
            if (closeCalls > 0) return new HttpResponseMessage(HttpStatusCode.InternalServerError);
            if (path.EndsWith("/projects")) return Ok(Page([Project("p-inbox", "Inbox", inbox: true)]));
            return Ok(Page([TaskItem("t-rec", "Daily standup", due: "2026-12-29", recurring: true)]));
        };

        var (_, monitor, _) = Start(Json(complete: true));
        await Tick(monitor);
        var board = monitor.Board(null, "p/t")!;
        var handle = board.Snapshot.Cards[0].Task!.Value;

        static int? StatusOf(IResult r) => (r as IStatusCodeHttpResult)?.StatusCode;

        var first = await monitor.CompleteAsync(null, "p/t", handle, board.List, CancellationToken.None);
        Assert.Equal(StatusCodes.Status200OK, StatusOf(first));
        Assert.Empty(Shown(monitor, "p/t").Cards);

        var repeat = await monitor.CompleteAsync(null, "p/t", handle, board.List, CancellationToken.None);
        Assert.Equal(StatusCodes.Status404NotFound, StatusOf(repeat));
        Assert.Equal(1, closeCalls);
    }

    [Fact]
    public async Task RecurringTaskCompletionInvalidatesHandleDuringRetryAfterWindow()
    {
        var closeCalls = 0;
        _todoist.Answer = (req, _) =>
        {
            var path = req.RequestUri!.AbsolutePath;
            if (path.EndsWith("/projects")) return Ok(Page([Project("p-inbox", "Inbox", inbox: true)]));
            return Ok(Page([TaskItem("t-rec", "Daily standup", due: "2026-12-29", recurring: true)]));
        };

        var (_, monitor, _) = Start(Json(complete: true));
        await Tick(monitor);
        var board = monitor.Board(null, "p/t")!;
        var handle = board.Snapshot.Cards[0].Task!.Value;

        // Trigger a 429 with Retry-After: 10 minutes while keeping the task published
        _time.Now += TodoistMonitor.PollEvery;
        _todoist.Answer = (req, _) =>
        {
            if (req.RequestUri!.AbsolutePath.EndsWith("/close"))
            {
                closeCalls++;
                return new HttpResponseMessage(HttpStatusCode.NoContent);
            }
            var r = Ok("", HttpStatusCode.TooManyRequests);
            r.Headers.RetryAfter = new(TimeSpan.FromMinutes(10));
            return r;
        };
        await Tick(monitor);
        Assert.Single(Shown(monitor, "p/t").Cards);

        var callsBeforeComplete = _todoist.Calls.Count;
        static int? StatusOf(IResult r) => (r as IStatusCodeHttpResult)?.StatusCode;

        var first = await monitor.CompleteAsync(null, "p/t", handle, board.List, CancellationToken.None);
        Assert.Equal(StatusCodes.Status200OK, StatusOf(first));
        Assert.Equal(callsBeforeComplete + 1, _todoist.Calls.Count); // only POST /close; refresh skipped by Retry-After
        Assert.Empty(Shown(monitor, "p/t").Cards);

        var repeat = await monitor.CompleteAsync(null, "p/t", handle, board.List, CancellationToken.None);
        Assert.Equal(StatusCodes.Status404NotFound, StatusOf(repeat));
        Assert.Equal(1, closeCalls);
    }

    [Fact]
    public async Task IntradayRecurringTaskGetsDistinctHandleOnSameCalendarDay()
    {
        var closeCalls = 0;
        _todoist.Answer = (req, _) =>
        {
            var path = req.RequestUri!.AbsolutePath;
            if (path.EndsWith("/projects")) return Ok(Page([Project("p-inbox", "Inbox", inbox: true)]));
            if (path.EndsWith("/close")) { closeCalls++; return new HttpResponseMessage(HttpStatusCode.NoContent); }
            return Ok(Page([TaskItem("t-intra", "Drink water", due: closeCalls == 0 ? "2026-12-29T10:00:00Z" : "2026-12-29T12:00:00Z", recurring: true)]));
        };

        var (_, monitor, _) = Start(Json(complete: true));
        await Tick(monitor);
        var board = monitor.Board(null, "p/t")!;
        var oldHandle = board.Snapshot.Cards[0].Task!.Value;
        Assert.Equal("2026-12-29", board.Snapshot.Cards[0].Date);

        static int? StatusOf(IResult r) => (r as IStatusCodeHttpResult)?.StatusCode;

        Assert.Equal(StatusCodes.Status200OK, StatusOf(await monitor.CompleteAsync(null, "p/t", oldHandle, board.List, CancellationToken.None)));
        var refreshed = monitor.Board(null, "p/t")!;
        Assert.Single(refreshed.Snapshot.Cards);
        Assert.Equal("2026-12-29", refreshed.Snapshot.Cards[0].Date);
        Assert.NotEqual(oldHandle, refreshed.Snapshot.Cards[0].Task);

        Assert.Equal(StatusCodes.Status404NotFound, StatusOf(await monitor.CompleteAsync(null, "p/t", oldHandle, board.List, CancellationToken.None)));
        Assert.Equal(1, closeCalls);
    }

    [Fact]
    public async Task ParseDueAndTodayFilterConvertFixedUtcToLocalZoneWhilePreservingDateOnlyAndFloating()
    {
        var utcMinus3 = TimeZoneInfo.CreateCustomTimeZone("UTC-3", TimeSpan.FromHours(-3), "UTC-3", "UTC-3");
        var utcPlus9 = TimeZoneInfo.CreateCustomTimeZone("UTC+9", TimeSpan.FromHours(9), "UTC+9", "UTC+9");

        // Fixed-time UTC / offset conversions
        Assert.Equal("2026-12-29", TodoistMonitor.ParseDue("2026-12-30T01:00:00Z", utcMinus3));
        Assert.Equal("2026-12-29", TodoistMonitor.ParseDue("2026-12-30T01:00:00.000000Z", utcMinus3));
        Assert.Equal("2026-12-29", TodoistMonitor.ParseDue("2026-12-30T01:00:00+00:00", utcMinus3));
        Assert.Equal("2026-12-30", TodoistMonitor.ParseDue("2026-12-29T16:00:00Z", utcPlus9));

        // Date-only and floating times remain unchanged across timezones
        foreach (var zone in new[] { utcMinus3, utcPlus9 })
        {
            Assert.Equal("2026-12-29", TodoistMonitor.ParseDue("2026-12-29", zone));
            Assert.Equal("2026-12-29", TodoistMonitor.ParseDue("2026-12-29T23:30:00", zone));
            Assert.Equal("2026-12-29", TodoistMonitor.ParseDue("2026-12-29T00:15:00.500000", zone));
        }

        // Invalid strings return null
        foreach (var invalid in new[] { null, "", "not-a-date", "2026-12-29T25:00:00Z", "2026-99-99" })
            Assert.Null(TodoistMonitor.ParseDue(invalid, utcMinus3));

        // End-to-end today view in UTC-3 at 2026-12-29T23:00:00Z (local 2026-12-29 20:00)
        _time.Zone = utcMinus3;
        _time.Now = DateTimeOffset.Parse("2026-12-29T23:00:00Z");
        _todoist.Answer = (req, _) => req.RequestUri!.AbsolutePath.EndsWith("/projects")
            ? Ok(Page([Project("p-inbox", "Inbox", inbox: true)]))
            : Ok(Page([TaskItem("t-late-utc", "Late UTC task", due: "2026-12-30T01:00:00Z")]));

        var (_, monitorMinus3, _) = Start(Json(view: "today"));
        await Tick(monitorMinus3);
        var todayMinus3 = Shown(monitorMinus3).Cards;
        Assert.Single(todayMinus3);
        Assert.Equal("Late UTC task", todayMinus3[0].Name);
        Assert.Equal("2026-12-29", todayMinus3[0].Date);

        // End-to-end today view in UTC+9 at 2026-12-29T14:00:00Z (local 2026-12-29 23:00)
        _time.Zone = utcPlus9;
        _time.Now = DateTimeOffset.Parse("2026-12-29T14:00:00Z");
        _todoist.Answer = (req, _) => req.RequestUri!.AbsolutePath.EndsWith("/projects")
            ? Ok(Page([Project("p-inbox", "Inbox", inbox: true)]))
            : Ok(Page([
                TaskItem("t-tomorrow-local", "Tomorrow in Tokyo", due: "2026-12-29T16:00:00Z"),
                TaskItem("t-date-only", "Date only", due: "2026-12-29"),
                TaskItem("t-floating", "Floating evening", due: "2026-12-29T23:30:00"),
            ]));

        var (_, monitorPlus9, _) = Start(Json(view: "today"));
        await Tick(monitorPlus9);
        var todayPlus9 = Shown(monitorPlus9).Cards;
        Assert.Equal(["Date only", "Floating evening"], todayPlus9.Select(c => c.Name));
        Assert.All(todayPlus9, c => Assert.Equal("2026-12-29", c.Date));
    }

    // ---------------------------------------------------------------- opt-in open on PC

    [Fact]
    public async Task OpensTodoistInboxOrSpecificTaskOnlyWhenOptionIsOn()
    {
        var (store, monitor, opened) = Start(Json(open: true));
        await Tick(monitor);
        var board = monitor.Board(null, "p/t")!;
        var handle = Assert.NotNull(board.Snapshot.Cards[0].Task);

        // Header button (task == null) opens Inbox even with no list/task
        Assert.True(monitor.Open(null, "p/t", null, null));
        Assert.Equal(new Uri("https://app.todoist.com/app/inbox"), opened[^1]);

        // Specific task opens https://app.todoist.com/app/task/{id}
        Assert.True(monitor.Open(null, "p/t", handle, board.List));
        Assert.Equal(new Uri("https://app.todoist.com/app/task/taskA1"), opened[^1]);

        // Sibling widget with openTodoist off cannot open either
        Assert.False(monitor.Open(null, "p/other", null, null));
        Assert.False(monitor.Open(null, "p/other", handle, board.List));

        // Wrong list or stale account rejected for task open
        Assert.False(monitor.Open(null, "p/t", handle, "stale"));
        Save(store, Json(token: Token + "2", open: true));
        await Tick(monitor);
        Assert.False(monitor.Open(null, "p/t", handle, board.List));
        Assert.Equal(2, opened.Count);
    }

    // ---------------------------------------------------------------- settings & wiring

    [Fact]
    public void TokenIsWriteOnlyAndBoardNeedsNoTrello()
    {
        var config = JsonNode.Parse(Json())!.AsObject();
        TodoistConfig.Redact(config);
        Assert.Equal("""{"enabled":true,"tokenSet":true}""", config["todoist"]!.ToJsonString());

        var stored = new TodoistConfig { Token = Token };
        var left = new AgentConfig();
        Assert.True(TodoistConfig.KeepSecrets(left, stored));
        Assert.Equal(Token, left.Todoist.Token);

        var cleared = new AgentConfig { Todoist = new() { Token = "" } };
        Assert.False(TodoistConfig.KeepSecrets(cleared, stored));
        Assert.Null(TodoistConfig.Normalized(cleared.Todoist).Token);

        Assert.True(Lan.AllowedOverLan("/api/todoist"));
        Assert.True(Lan.AllowedOverLan("/api/todoist/complete"));
        Assert.True(Lan.AllowedOverLan("/api/todoist/open"));
        Assert.False(Lan.AllowedOverLan("/api/todoist/test")); // Settings test stays local-only

        var path = Path.Combine(_dir, "t.json");
        File.WriteAllText(path, Json());
        var cfg = new ConfigStore(path).Get();
        Assert.False(TrelloMonitor.Wanted(cfg));
        Assert.True(TodoistMonitor.Wanted(cfg));
    }

    [Fact]
    public async Task SettingsTestChecksTypedOrStoredTokenAndReportsCountsOrErrors()
    {
        var (_, monitor, _) = Start(Json());

        // Uses stored token when sent token is omitted
        var ok = await monitor.TestAsync(new TodoistConfig(), CancellationToken.None);
        Assert.Equal(new TodoistTestResult(true, null, 2, 1, 1, 200), ok);

        // Explicit empty string (after clicking Remove) reports setup without calling Todoist
        var calls = _todoist.Calls.Count;
        var empty = await monitor.TestAsync(new TodoistConfig { Token = "" }, CancellationToken.None);
        Assert.Equal("setup", empty.ErrorKind);
        Assert.Equal(calls, _todoist.Calls.Count);

        // Typed token overrides stored token and surfaces 401/429 errors
        _todoist.Answer = (_, _) => Ok("""{"error":"Invalid"}""", HttpStatusCode.Unauthorized);
        var refused = await monitor.TestAsync(new TodoistConfig { Token = "typed_token_12345678" }, CancellationToken.None);
        Assert.Equal(new TodoistTestResult(false, "refused", StatusCode: 401), refused);
        Assert.Equal("Bearer typed_token_12345678", _todoist.Calls[^1].Auth);

        _todoist.Answer = (_, _) => Ok("", HttpStatusCode.TooManyRequests);
        var limited = await monitor.TestAsync(new TodoistConfig { Token = "typed_token_12345678" }, CancellationToken.None);
        Assert.Equal(new TodoistTestResult(false, "rateLimit", StatusCode: 429), limited);
    }

    [Fact]
    public async Task FirstBoardRequestFetchesImmediatelyWithoutWaitingForBackgroundLoop()
    {
        var (_, monitor, _) = Start(Json());
        var board = await monitor.BoardAsync(null, "p/t", force: false, CancellationToken.None);
        Assert.NotNull(board);
        Assert.True(board!.Snapshot.Connected);
        Assert.Single(board.Snapshot.Cards);
        Assert.Equal("Buy milk", board.Snapshot.Cards[0].Name);
    }
}
