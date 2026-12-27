import "dotenv/config";

export type NvidiaProxyConfig = {
    proxyApiKey: string;
};

export function requireNvidiaProxyConfig(): NvidiaProxyConfig {
    const nvidiaApiKey = process.env.NVIDIA_API_KEY;
    if (!nvidiaApiKey) {
        throw new Error("NVIDIA_API_KEY is not set in the environment variables.");
    }

    const proxyApiKey = process.env.LITELLM_MASTER_KEY;
    if (!proxyApiKey) {
        throw new Error("LITELLM_MASTER_KEY is not set in the environment variables.");
    }

    return {
        proxyApiKey,
    };
}