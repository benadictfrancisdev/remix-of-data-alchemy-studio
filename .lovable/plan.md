

## SQL Forge Enhancement Plan

### Current State Analysis
After reviewing the codebase, I found two SQL-related components:

1. **SQLInjector** (`src/components/data-agent/SQLInjector.tsx`) - Basic schema generator
   - Generates `CREATE TABLE` and `INSERT` statements
   - Shows column mapping table
   - Client-side only (no AI)

2. **SQLQueryBuilder** (`src/components/data-agent/SQLQueryBuilder.tsx`) - NL→SQL engine
   - Uses edge function `data-agent` with action `nl_to_sql`
   - Simulates query results client-side
   - Has query history and export features

### Issues Identified
1. **SQLInjector is too basic** - lacks advanced features like:
   - Behavioral SQL templates (RFM, Cohort, Funnel, Churn)
   - Window functions toggle
   - Index suggestions
   - Schema customization options

2. **Missing unified SQL Forge experience** - two separate tabs instead of a unified tool

3. **No validation/error handling** for edge cases (empty data, special characters)

---

## Implementation Plan

### 1. Create Enhanced SQL Forge Component
Replace basic SQLInjector with a comprehensive SQL Forge panel that combines:

**Tab 1: Schema Generator**
- CREATE TABLE with customizable options (indexes, constraints, primary key choice)
- Batch INSERT generator with configurable batch size
- Full data export to SQL file
- Index recommendations based on column analysis

**Tab 2: Behavioral Templates**
Pre-built analytical SQL patterns:
- **RFM Analysis** - Recency, Frequency, Monetary segmentation
- **Cohort Analysis** - User retention by signup period
- **Funnel Analysis** - Multi-step conversion tracking
- **Churn Detection** - At-risk customer identification
- **YoY/MoM Growth** - Period-over-period comparisons

**Tab 3: NL→SQL Query Builder**
- Integrate existing SQLQueryBuilder functionality
- Add window function examples
- Dual explanation mode (technical + business)

**Tab 4: Query Runner** (simulated)
- Execute queries against in-memory data
- Display results in sortable table
- Export results to CSV

### 2. Update DataAgent Integration
- Replace `sql_forge` tab to use new enhanced component
- Keep `sql_query` as alias pointing to same unified tool
- Add proper error boundaries

### 3. Key Technical Details

**Files to create/modify:**
```text
CREATE: src/components/data-agent/SQLForge.tsx (main unified component)
CREATE: src/components/data-agent/sql/BehavioralTemplates.tsx
CREATE: src/components/data-agent/sql/SchemaGenerator.tsx  
CREATE: src/components/data-agent/sql/QueryRunner.tsx
MODIFY: src/pages/DataAgent.tsx (update imports and tabs)
```

**Behavioral Template Structure:**
```typescript
interface SQLTemplate {
  name: string;
  description: string;
  category: "segmentation" | "retention" | "growth" | "funnel";
  requiredColumns: { type: "date" | "numeric" | "categorical"; role: string }[];
  generateSQL: (mapping: Record<string, string>, tableName: string) => string;
}
```

**Schema Generator Features:**
- Column type overrides (user can change inferred types)
- Add indexes checkbox per column
- NOT NULL constraints toggle
- DEFAULT value input
- Primary key selection

### 4. Error Handling
- Validate dataset exists before rendering
- Handle empty columns/data gracefully
- Escape special characters in SQL strings
- Show clear error states with recovery options

