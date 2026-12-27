Local catalogue dependencies

turn.min.js
  Turn.js 4.1.0 (FlipiBook customized build with Element.moveBefore / __fbeMove
  live-state preservation, 60fps GPU page curl, soft/hard sheet handling, and
  single/double display modes).

jquery.min.js
  jQuery 3.7.1 required by Turn.js 4.1.0.

Book engine styling and lifecycle in catalogue.css / catalogue.js mirror the
FlipiBook Frontend FlipBookEngine & TurnBook mechanics:
  - Animated cover-to-spread centering with real-time corner-drag nudge
  - FlipiBook inner-seam spine shadows (.fbe-inner::before/::after) & hairline-free
    spread compositing ([data-spread]::before)
  - Dynamic resting book drop-shadow & moving peel drop-shadow() filter swap
  - Single-page mobile backside curl preview and reverse/cover directional shading
