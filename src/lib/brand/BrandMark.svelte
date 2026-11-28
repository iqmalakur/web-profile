<script lang="ts">
  import { bounds, parts } from "./geometry";

  const { x, y, width, height } = bounds.all;
</script>

<svg
  width="90"
  height="24"
  viewBox={`${x} ${y} ${width} ${height}`}
  fill="currentColor"
  fill-rule="evenodd"
  aria-hidden="true"
>
  <path d={parts.body}></path>
  <path d={parts.arrow}></path>
  <path d={parts.k}></path>
  <path d={parts.u}></path>
  <path d={parts.r}></path>
</svg>
