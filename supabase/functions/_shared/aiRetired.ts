// Every AI feature now runs through the `ai` function. The older AI entry points
// answer with this instead of calling a model, so nothing can skip the shared
// sign-in, ownership, credit and validation checks.
export const AI_RETIRED = {
  success: false,
  ok: false,
  code: "AI_RETIRED",
  error: "This AI feature has been retired. Use Ask or Insights instead.",
  message: "This AI feature has been retired. Use Ask or Insights instead.",
};
export const aiRetired = (cors: Record<string, string>) =>
  new Response(JSON.stringify(AI_RETIRED), { status: 410, headers: { ...cors, "Content-Type": "application/json" } });
/** Typed as boolean so the retired code below each check still type-checks and stays in place. */
export const LEGACY_AI_RETIRED: boolean = true;
