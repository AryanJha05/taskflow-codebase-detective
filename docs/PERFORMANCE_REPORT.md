# Performance Analysis Report

## Findings
- **TF-10:** unescaped user regex was interpreted by MongoDB; now escaped and truncated to 100 characters.
- **TF-11:** unbounded task list; now page/limit controls, max 50 per response, total metadata.
- **TF-14:** dashboard loaded and filtered task documents in Node; now counts using MongoDB countDocuments and project IDs.

## Added indexes
- Task: `{project:1,createdAt:-1}` and `{project:1,status:1}`.
- Comment: `{task:1,createdAt:1}`.
- Project: `{owner:1}`, `{members:1}`.

## Frontend behaviour
Search requests are debounced by 250ms. Task listing is paginated. Write actions refresh the relevant summaries.

## Measurement limitations
No benchmark numbers are claimed because this environment has not connected to a local MongoDB benchmark dataset. Capture Chrome Network timings and `explain()` measurements for comparable before/after results when available. Unindexed case-insensitive regex search still may require collection scanning; consider text indexing in a future iteration.
