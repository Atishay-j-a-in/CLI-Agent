import "dotenv/config";

export function requireApiKey() {
    const key = process.env.ANTHROPIC_AUTH_TOKEN;
    if (!key) {
        throw new Error("API_KEY is not set in the environment variables.");
    }
    return key;
}