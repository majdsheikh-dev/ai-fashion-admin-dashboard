const port = process.env.TEST_PORT ?? "3000";
if (!/^\d{1,5}$/.test(port)) throw new Error("Invalid test port");
export const origin = `http://127.0.0.1:${port}`;
