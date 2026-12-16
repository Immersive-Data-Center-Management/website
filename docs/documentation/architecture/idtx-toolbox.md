---
title: IDTX Toolbox
---

# IDTX Toolbox

The **Immersive Digital Twin Experience (IDTX) Toolbox** connects 3D content preparation, asset distribution, and interactive visualisation. It uses **Universal Scene Description (USD)** as a shared scene format across three documented components: IDTX Forge, IDTX Core, and IDTX Flow.

Each component has a distinct responsibility:

- **IDTX Forge** prepares and transforms USD content.
- **IDTX Core** hosts USD assets and provides backend services.
- **IDTX Flow** imports USD scenes into Godot for interactive applications.

This separation allows content preparation and application development to use the same scene format without placing every responsibility in a single tool.

## Overview

The toolbox follows a content workflow from preparation to distribution and visualisation. IDTX Forge processes USD files, IDTX Core makes hosted assets available to clients, and IDTX Flow converts supported USD scene elements into native Godot nodes.

<ZoomableImage
  src="/architecture/idtx-overview-no-idp.svg"
  alt="IDTX Toolbox architecture diagram"
  title="IDTX Toolbox"
  caption="The details for the current publicly available tools can be found in the pilots section."
/>

### IDTX Flow: bring USD into Godot

IDTX Flow is a plugin for **Godot 4.5 or later**. It converts supported USD scene elements into Godot nodes, including geometry, materials, skeletal structures, and physics colliders. It supports local and remote resource loading, including remote imports from IDTX Core.

Custom USD dataflow schemas provide a mechanism for connecting scene properties to external data sources. The documented mock datasource demonstrates this pattern; connections to operational systems require their own datasource implementations and configuration.

[Explore IDTX Flow](/documentation/pilots/idtx-flow)

### IDTX Core: host Assets and provide Backend Services

IDTX Core is the toolbox's central server component. It serves USD files for download and remote import into applications such as IDTX Flow. External systems, including Asset Administration Shells (AAS), can reference hosted assets through stable resource URLs.

IDTX Core also provides the backend foundation for concurrent USD authoring and shared immersive experiences. The supplied component overview identifies these collaboration capabilities as under development, separately from operational file serving.

[Explore IDTX Core](/documentation/pilots/idtx-core)

### IDTX Forge: prepare USD Content

IDTX Forge is a command-line tool for USD layer optimisation, annotation, and content generation. Its subcommands process one or more input files and write transformed results to an output directory.

IDTX Forge sits upstream of distribution and visualisation: its output can be uploaded to IDTX Core or loaded into a compatible application. The component remains under active development; consult its documentation for available commands and supported transformations.

[Explore IDTX Forge](/documentation/pilots/idtx-forge)
