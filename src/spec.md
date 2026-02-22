# Specification

## Summary
**Goal:** Add date tracking and date range filtering to the Retail Account module to allow users to record and filter income/expense entries by date.

**Planned changes:**
- Add date field (nanosecond timestamp) to RetailEntry data model in backend
- Add date picker to RetailEntryDialog that defaults to today's date
- Display dates alongside each income and expense entry in chronological order (most recent first)
- Add "From" and "To" date range filters above income/expense tabs
- Implement client-side filtering to show entries within selected date range
- Update backend methods to accept and store date field, defaulting to Time.now() if not provided

**User-visible outcome:** Users can assign dates to income and expense entries (defaulting to today), view entries with their dates in chronological order, and filter entries by selecting a date range using "From" and "To" date pickers.
