

## Plan: Enhanced Dashboard Editor with AI Edit, Real-Time Insights, and Advanced Charting

### Current State
The Power BI Dashboard already has:
- Drag-and-drop tile reordering (via dnd-kit)
- Tile Editor dialog (change chart type, columns, size, color)
- AI Generate and AI Explain per-tile
- Quick generation with templates
- Data Editor panel with transformations

What's missing based on the request:
1. **Edit Mode toggle** — a clear "Edit Dashboard" mode where tiles show resize handles, move handles, and inline edit controls persistently (not just on hover)
2. **AI Edit command** — a text input where users describe dashboard changes in natural language (e.g., "add a moving average line to the trend chart", "make the KPI cards smaller")
3. **Real-time data scientist insights** — auto-generated AI insights panel that streams live analysis as data changes, similar to having a data scientist watching the dashboard
4. **Advanced chart types** inspired by the reference image — stock-chart-style with moving averages, annotations, and volume sub-charts

### Implementation Steps

#### 1. Add Dashboard Edit Mode with persistent controls
- Add an `editMode` boolean state to `PowerBIDashboard.tsx`
- When `editMode` is true: show persistent drag handles, resize controls (S/M/L buttons), edit/delete buttons on every tile without requiring hover
- Add a floating toolbar at the top with "Edit Mode" toggle, "Add Tile" button, and "Done" button
- Update `DraggableTile.tsx` to accept `editMode` prop and always show action buttons when active

#### 2. Add AI Dashboard Edit feature
- Create a new component `src/components/data-agent/powerbi/AIDashboardEditor.tsx`
- Shows a text input + "Apply" button where users type natural language instructions like "add moving averages to the line chart" or "change bar chart to show top 5 only"
- Calls the `data-agent` edge function with a new action `ai_edit_dashboard`
- The AI receives current tiles config + user instruction, returns modified tiles array
- Add the `ai_edit_dashboard` action to `supabase/functions/data-agent/index.ts` with a prompt that understands the tile schema

#### 3. Add Real-Time AI Insights Panel
- Create `src/components/data-agent/powerbi/RealtimeInsightsPanel.tsx`
- A collapsible side panel that auto-generates data scientist-style insights when dashboard is generated or data changes
- Calls `data-agent` with action `realtime_insights` passing current tiles and data
- Displays streaming insights: trend observations, anomaly alerts, correlation findings, statistical summaries
- Add auto-refresh capability (on data change, on tile edit) with debouncing
- Add the `realtime_insights` action to the edge function

#### 4. Add Advanced Stock-Chart Style Tile Type
- Add `stock_chart` to the `DashboardTile` type union
- Implements a ComposedChart with: main price/value line, 50-period and 200-period moving averages, area fill, reference annotations (like "ATH", "Low" markers), and a volume sub-chart below
- Add rendering in both `DraggableTile.tsx` and the main `renderTile` in `PowerBIDashboard.tsx`
- AI Generate can produce this type when time-series data is detected

#### 5. Wire everything together in PowerBIDashboard.tsx
- Add the Edit Mode toggle button to the header toolbar
- Add the AI Edit input bar (visible in edit mode)
- Add the Real-Time Insights panel as a collapsible right sidebar or bottom panel
- Ensure responsive layout: on mobile the insights panel stacks below, edit controls remain accessible

### Files to Create
- `src/components/data-agent/powerbi/AIDashboardEditor.tsx`
- `src/components/data-agent/powerbi/RealtimeInsightsPanel.tsx`

### Files to Modify
- `src/components/data-agent/PowerBIDashboard.tsx` — add edit mode, AI edit bar, insights panel, stock chart rendering
- `src/components/data-agent/powerbi/DraggableTile.tsx` — add `editMode` prop, stock chart rendering, persistent controls
- `src/components/data-agent/powerbi/TileEditor.tsx` — add stock_chart to CHART_TYPES
- `supabase/functions/data-agent/index.ts` — add `ai_edit_dashboard` and `realtime_insights` actions

### Technical Details

**AI Edit Dashboard prompt** receives the current tiles config (type, title, size, columns) and the user's instruction. Returns a modified tiles array with the same schema. This allows operations like: rearranging, resizing, changing chart types, adding computed fields (moving averages), adding/removing tiles.

**Real-Time Insights** uses `google/gemini-2.5-flash` for speed, called with debounce (2s after last change). Returns structured insights: `{ insights: [{ type: "trend"|"anomaly"|"correlation"|"summary", title, description, severity }] }`.

**Stock Chart** uses Recharts `ComposedChart` with multiple `Line` components for moving averages, `Area` for the fill, `ReferenceDot` for annotations, and a second small `BarChart` for volume — stacked vertically using flexbox.

