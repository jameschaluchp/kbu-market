export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureUserSchema } = await import("./lib/db");
    await ensureUserSchema().catch(error => {
      console.error("Failed to ensure user schema on boot:", error);
    });
  }
}
