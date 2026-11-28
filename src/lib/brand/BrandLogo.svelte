<script lang="ts">
  import { bounds, canvas, finalCenter, parts, placement, verticalCenter } from "./geometry";

  const uid = $props.id();
  const space = `${uid}-space`;
  const k = `${uid}-k`;
  const u = `${uid}-u`;
  const r = `${uid}-r`;
</script>

<svg
  viewBox={`0 0 ${canvas.width} ${canvas.height}`}
  width="100%"
  height="100%"
  role="img"
  aria-label="AKUR"
>
  <g transform={placement} fill="currentColor" fill-rule="evenodd">
    <g transform={`translate(0,${-verticalCenter})`}>
      <g transform={`translate(${-finalCenter},0)`} data-stage>
        <defs>
          <clipPath id={r} clipPathUnits="userSpaceOnUse">
            <rect data-r-reveal x={bounds.r.x - 1} width={bounds.r.width + 2} height="1000" />
          </clipPath>
          <clipPath id={space} clipPathUnits="userSpaceOnUse">
            <rect data-space x="-2000" y="0" width={bounds.r.x + 1988} height="1000" />
          </clipPath>
          <clipPath id={k} clipPathUnits="userSpaceOnUse">
            <rect data-k-reveal x={bounds.k.x - 1} width={bounds.k.width + 2} height="1000" />
          </clipPath>
          <clipPath id={u} clipPathUnits="userSpaceOnUse">
            <rect data-u-reveal x={bounds.u.x - 1} width={bounds.u.width + 2} height="1000" />
          </clipPath>
        </defs>

        <path d={parts.body}></path>
        <g data-arrow>
          <path d={parts.arrow}></path>
        </g>
        <g clip-path={`url(#${space})`}>
          <g clip-path={`url(#${k})`}>
            <path d={parts.k}></path>
          </g>
          <g clip-path={`url(#${u})`}>
            <path d={parts.u}></path>
          </g>
        </g>
        <g data-r clip-path={`url(#${r})`}>
          <path data-r-shape d={parts.r}></path>
        </g>
      </g>
    </g>
  </g>
</svg>
