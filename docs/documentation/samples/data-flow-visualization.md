---
title: "Data Flow Visualization: Making Connections Visible"
---

# Data Flow Visualization: Making Connections Visible

**IDCM Research Team · December 2026**

## Overview

IDCM's fourth experiment explores how to make data flow visible between assets in a server rack. It combines a Godot prototype that animates particles along OpenUSD curves with an interaction concept for inspecting network connections.

<img src="/samples/data-flow-visualization/curve-particles.gif" alt="Godot prototype animating white particles along a curved path between components in a 3D rack" width="600" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 1. Particle animation in the Godot prototype._

## What Problem Does It Solve?

Data center operators often rely on separate monitoring tools to understand network connections, bandwidth, and data transfer rates. This information is rarely visible in the physical environment, so operators must relate the measurements to the equipment themselves.

The experiment explores placing that information alongside the connected assets, helping operators see where data flows and which devices are involved.

## Key Findings

Imported curve geometry can drive a particle system with configurable spacing and speed. The port-selection workflow and the mapping of network measurements to visual properties remain an interaction concept. The sample does not demonstrate live network monitoring, and operator interpretation of the visualization has not been evaluated in the supplied material.

## What We Built

### Representing Connections with OpenUSD Curves

The experiment uses a custom [IDTX Flow](/documentation/pilots/idtx-flow) build that supports OpenUSD `BasisCurves`, a scene primitive for describing curves. Importing a stage creates `UsdPathNode3D` nodes that the Godot scripts can process as paths. Connection geometry and rack assets can therefore share the same scene format.

### Turning a Path into Particle Motion

The `CurveBaker` samples positions and up vectors along each imported path and saves them as textures. The particle assembler then creates an emitter, deriving its particle count from the path length and chosen spacing. A shader reads the position texture and interpolates between samples to move particles at the configured speed.

### Exploring Bandwidth and Utilization in Context

In the proposed interface, an operator selects a device port to reveal its connection. Three visual properties describe the traffic:

- **Path width** represents the connection's available bandwidth.
- **Particle density** represents utilization in the upload and download directions.
- **Particle movement speed** represents upload and download speed.

<img src="/samples/data-flow-visualization/connection-concept.png" alt="Concept illustration linking switch tor-sw-01 at U30 to storage array stor-arr-02 at U08, with blue paths and white particles showing traffic in two directions" width="500" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 2. The concept links a switch at U30 to a storage array at U08, with separate paths for each direction of traffic._

### Showing a Broken Connection

The fault concept removes the particles and marks the path and endpoint ports in red. Keeping the path visible preserves the relationship between the affected assets even when no traffic is shown.

<img src="/samples/data-flow-visualization/broken-connection.png" alt="Concept illustration of the switch-to-storage connection with red paths and red endpoint ports, without data particles" width="500" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 3. The same connection in the proposed fault state._

## Getting Started

The documented setup requires Windows and Godot 4.7.2. The required IDTX Flow build is included.

1. Open the experiment's Godot project and the `scenes/usd_import.tscn` scene.
2. Click **IDTXFlow** above the viewport and import a stage containing a curve from the supplied `usd` folder.
3. Select the **CurveBaker** node and click **Bake path3D positions** to generate the textures and create the particle emitter.

See the [requirements and setup instructions](https://github.com/Immersive-Data-Center-Management/samples/tree/experiment_5/Experiment_5#requirements-and-setup) for the accompanying walkthrough.

## Why It Matters

The sample gives developers a starting point for exploring relationships between assets in an immersive interface. Applying it to operations would require connecting port identities, network measurements, and fault status to the visual parameters, then testing whether operators can interpret those signals correctly. The sample is intended for demonstration only.

---

_This experiment is open source and part of the Immersive Data Center Management project._

<GitHubButton href="https://github.com/Immersive-Data-Center-Management/samples/tree/experiment_5/Experiment_5" label="View Sample on GitHub" />
