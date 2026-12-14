# ai-raccoon decision records

ai-raccoon also keeps versioned decision records for each task. Every write takes four ids:

- `projectId`: the id `get_project_id` returns for this project.
- `taskId`: the `/task` id from the task tracker.
- `sessionId`: your own session id.
- `requestId`: a fresh UUID for each command. Send the same requestId again only to replay that
  command; the server then returns the first result and writes nothing new.

Write in this order. Run `register_decision_task` once, before the first decision of the task.
Then run `record_decision`. To change a decision later, use `amend_decision` (new content),
`transition_decision` (accepted, rejected or deprecated), `supersede_decision` (the only way to
make a supersedes edge) or `link_decisions` (depends_on, supports, contradicts). To read, use
`query_decisions`, `find_decision_precedents`, `get_decision_graph`, `preview_decisions` and
`export_decisions`.

```text
record_decision {"projectId": "<id>", "taskId": "aib-example", "sessionId": "<session id>",
  "requestId": "<fresh UUID>", "title": "Use SQLite for the cache", "category": "architecture",
  "scenario": "The cache must survive a restart", "outcome": "SQLite file per project",
  "reasoning": "No server to run; the stdlib reads it"}
```

**When the reply is rejected.** In ai-raccoon 2.6.0 and earlier, the decision tools commit the
write, but a host that validates the tool output schema (Claude Code is the one known host) can
reject the reply (null fields marked required). Do not retry. Check the write with
`racmem decisions preview --project-id <id> --task-id <taskId>`. If a retry is necessary, send the same sessionId and the same requestId,
so the server replays the first result. Where MCP is not available (pi), the CLI
`racmem decisions task register | record | get | query | export | preview` is the primary path.
