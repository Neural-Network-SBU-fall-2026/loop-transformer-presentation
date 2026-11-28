# Production specification

The live deck is a 16:9, 24-slide English seminar. Its first 18 slides run to 19:55, including the closing prompt. Slides 19–20 cite the primary preprint and five supporting papers. Slides 21–24 cover model configurations, the rank-eight gate, grouped-query attention and evaluation metrics. [Running order](../content/STORYLINE.md)

## Visual system

The 1280 × 720 drawing surface uses a pale paper ground, ink and navy text, blue data paths and restrained gold highlights. Grid texture is confined to the architecture bookends. Liberation Serif carries editorial headlines and equations, Liberation Sans carries explanations and Liberation Mono identifies units, coordinates and sources. Tables preserve row alignment. Charts use labelled axes, series-specific marker shapes and explicit units. Every numbered page has a source line. Cover and Q&A carry the supplied university mark. [Artwork and typography](../src/art) · [Brand attribution](../public/assets/brand/ATTRIBUTION.md)

## Live behavior

There are 55 distinct views counting every slide and reveal. Named steps support direct selection and both directions of keyboard traversal. The block-to-component transition tracks the same attention and MLP operations into their execution trace. Dependency edges move from same-token to shifted predecessors. The stack renderer turns four groups into one set of physical weights, then highlights the repeated execution passes. It uses a depth buffer, on-demand drawing and drag or focused-key rotation. A vector projection remains available when a WebGL context is unavailable or lost. The reduced-motion setting suppresses animated travel and presents each selected state directly. [Web player](../src/App.tsx) · [3D renderer](../src/SpatialStack.tsx)

Desktop fullscreen fits the 16:9 slide inside the display. Move the pointer to the bottom edge or focus a control to reveal the toolbar. A portrait reading view exposes the current takeaway, step and a pannable enlargement. The slide index, notes and source links are keyboard accessible. Autoplay divides each slide’s time across its steps and stops on arrival at Q&A. [Navigation](../src/deck/navigation.ts)

## Shared output contract

One storyboard supplies the page sequence, timing, citations and speaker script. The drawing functions express the selected view as text, shapes, paths, and a 3D geometry instruction. Web SVG and native PowerPoint share that representation. The PowerPoint selects a complete view of each scene, retains individually editable objects and embeds a short optional clip in the stack scene. Impress renders a temporary PowerPoint copy to a vector PDF, selecting the underlying stack geometry on the movie slide. The HTML is also available as a self-contained file. [Export instructions](EXPORT.md) · [Decisions](DECISIONS.md)
