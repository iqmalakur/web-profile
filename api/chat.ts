import { handleChat } from "../src/lib/server/assistant.ts";

export default {
  fetch(request: Request) {
    return handleChat(request, process.env);
  },
};
