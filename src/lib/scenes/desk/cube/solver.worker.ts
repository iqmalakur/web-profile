import Cube from "cubejs";
import url from "./kociemba.bin?url";
import { solve } from "./kociemba";
import { loadTables } from "./tables.js";
import type { Cubie } from "./model";

async function prepare() {
  // Production asset URLs contain the content hash, so cached tables are versioned.
  const response = await fetch(url, { cache: import.meta.env.PROD ? "force-cache" : "default" });
  if (!response.ok) throw new Error("Could not load Kociemba tables");
  loadTables(Cube, await response.arrayBuffer());

  self.onmessage = ({ data }: MessageEvent<Cubie[]>) => {
    try {
      postMessage(solve(data));
    } catch {
      postMessage(null);
    }
  };
  postMessage("ready");
}

prepare().catch(() => postMessage(null));
