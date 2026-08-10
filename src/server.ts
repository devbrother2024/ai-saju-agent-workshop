import "dotenv/config";

import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const app = createApp(config);

app.listen(config.port, "127.0.0.1", () => {
  console.info(`AI Saju Agent Workshop: http://localhost:${config.port}`);
});

