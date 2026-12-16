---
title: Overall Architecture
---

# Overall Architecture

Immersive Data Center Management (IDCM) investigates how digital twins can connect facility infrastructure, hardware systems, and virtualised services. The architecture brings together structured asset information, 3D content, and interactive visualisation to support exploration of infrastructure and its dependencies.

These technologies have distinct roles:

- **Asset Administration Shell (AAS):** structures asset data for use by digital-twin applications.
- **Universal Scene Description (USD):** represents 3D scenes and their composition.
- **Extended Reality (XR):** provides an immersive interface for exploring the digital twin.

The components described below address different parts of this workflow: preparing infrastructure data, preparing and distributing 3D assets, and building interactive applications.

## Overview

The architecture separates asset information from 3D content while providing mechanisms to connect them. AAS representations can reference hosted USD resources, and visualisation applications can load those resources for interactive use.

<ZoomableImage
  src="/architecture/big-picture.svg"
  alt="Overall IDCM architecture, showing component relationships and integration paths"
  title="Overall architecture"
/>

### Prepare Infrastructure Data

The **[AAS Plugin for NetBox](/documentation/pilots/aas-plugin-for-netbox)** maps selected infrastructure records and attributes into AAS representations. It supports automated updates from NetBox to AAS when source records change.

The plugin is actively developed and acts as an example how we envision an existing data center asset management system can be used to prepare the data layer for the digital twin used by IDCM.

The plugin's mappings and configuration determine which infrastructure information becomes available to digital-twin applications.

### Prepare 3D Content

**[IDTX Forge](/documentation/pilots/idtx-forge)** is being developed to prepare USD content through layer optimisation, semantic annotation, and content generation. Its intended place in the workflow is between modelling tools and asset distribution.

### Host and distribute Assets

**[IDTX Core](/documentation/pilots/idtx-core)** hosts USD files for download by visualisation applications and digital content creation tools. Stable resource URLs allow AAS representations and other systems to reference the hosted assets.

USD file serving is documented as operational. Concurrent authoring and shared immersive runtime capabilities remain under development.

### Build interactive Applications

**[IDTX Flow](/documentation/pilots/idtx-flow)** is a plugin for Godot 4.5 or later. It converts supported USD scene elements into native Godot nodes and loads resources from local or remote locations.

Custom USD dataflow schemas provide a mechanism for connecting scene properties to external data sources. The documented example uses a mock datasource; operational integrations require configured connections to the relevant systems.

Together, Flow, Core, and Forge form components of the **Immersive Digital Twin Experience (IDTX) Toolbox**.
