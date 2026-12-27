import "dotenv/config";
import { execa } from "execa";
import { resolve } from "node:path";
import { requireNvidiaProxyConfig } from "./config/env.js";

requireNvidiaProxyConfig();

await execa(
    "litellm",
    ["--config", resolve("litellm.config.yaml"), "--host", "127.0.0.1"],
    { stdio: "inherit" },
);
