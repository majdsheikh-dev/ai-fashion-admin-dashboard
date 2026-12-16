import { publicSchema } from "./environment";

const result = publicSchema.safeParse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
});

if (!result.success) {
  throw new Error("Invalid NEXT_PUBLIC_APP_NAME configuration.");
}

export const appName = result.data.NEXT_PUBLIC_APP_NAME;
