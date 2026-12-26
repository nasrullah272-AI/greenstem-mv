/**
 * Runs before every test file.
 *
 * Tests never call a real AI: Vercel builds run the tests with the deployment's
 * environment variables, so a Preview with GEMINI_API_KEY set would otherwise
 * send test requests to Google (cost, flaky results, sample data leaving the
 * build). Tests that need Gemini use makeGeminiProvider with a stubbed fetch.
 */
delete process.env.GEMINI_API_KEY;
delete process.env.AI_MODEL;
