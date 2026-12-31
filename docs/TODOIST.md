# Task board with Todoist

The **Task board** widget can show your open Todoist tasks using **Todoist API v1**: by due date, overdue ones first in red,
urgent (P1) tasks marked with a star, and each task's project name.

It is read-only by default. Completing tasks from the phone and opening Todoist on the PC are opt-in options on each widget.

## Set it up

1. In Todoist, open **Settings › Integrations › Developer** and copy your **API token**.
2. In PhoneBox desktop **Settings › Connections › Todoist**, turn on **Connect Todoist**, paste the token, and click **Test**
   to verify the connection and see your task/project counts.
3. Save, add a **Task board** widget (Web & data) to a page, set its **Source** to **Todoist**, and pick a **Task view**
   (**Inbox**, **Due today**, **Planned** or **All tasks**).

## Complete tasks and open Todoist on the PC

Both options are per-widget and off by default:

- **Complete tasks from the phone**: adds a checkbox beside each task. Tapping it sends `POST /api/v1/tasks/{id}/close`
  from the PC agent using an opaque per-session handle — Todoist task IDs stay on the computer.
- **Open Todoist on the PC**: adds an **↗** button in the widget header that opens Todoist Inbox
  (`https://app.todoist.com/app/inbox`) on the computer so you can create or manage tasks, and lets you tap any task to open
  that task (`https://app.todoist.com/app/task/{id}`) on the computer to edit it.

## What it reads, and what reaches the phone

- For polling, every 2 minutes (or when you tap **↻** on the widget, at most once every 5 seconds), only while Todoist is on
  and a Task board widget with Todoist as its source is on an enabled page, the agent sends `GET` requests to
  `https://api.todoist.com/api/v1/projects` and `https://api.todoist.com/api/v1/tasks` (redirects are not followed). One
  reading serves every phone and board. Separately, pressing **Test** in **Settings › Connections › Todoist** sends the same
  `GET` requests using the typed or stored token even when Todoist is off or no widget is placed, bypassing polling refusal
  and backoff.
- The token goes to `api.todoist.com` only. It is write-only: the settings page never shows it again, and it never reaches
  the phone, the log or an error message.
- The phone receives, for up to 200 matching tasks per board: the task title, project name, due date, priority, and — only
  when completion or opening is enabled on that widget — a temporary per-session handle. Never descriptions, comments,
  Todoist IDs or URLs.
- After Todoist refuses the token (`401`/`403`), tasks leave the phone and polling stops until you change the token (or
  restart the agent). After any other failure the agent backs off (1, 2, 4, 8 and 15 minutes, or longer if Todoist sends
  `Retry-After`).

## Turning it off

Before downgrading to a PhoneBox version without Todoist, remove the widget or choose another source for it: an older version
does not know this source and treats the widget as Trello.

Turn off **Connect Todoist**, remove the token, or remove the widget. The previous token stays in `config.json.bak` until the
next save, so to retire a token, regenerate it in Todoist's Developer settings.
