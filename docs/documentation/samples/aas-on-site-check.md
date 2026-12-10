---
title: "AAS On-site Check: From Asset Identification to Inspection Report"
---

# AAS On-site Check: From Asset Identification to Inspection Report

**IDCM Research Team · November 2026**

## Overview

An IDCM demonstrator connects mobile asset identification and inspection reporting through the **Asset Administration Shell (AAS)**. Using simulated operational data, an Android app flags an unreachable server, shows its position in a 3D rack, and checks a scanned QR identifier against the target component. The technician can then inspect the server and write a finding back to its AAS record.

The app uses Godot for its interface and ARCore for the camera feed. It loads OpenUSD models through [IDTX Flow](/documentation/pilots/idtx-flow).

<img src="/samples/aas-on-site-check/task.png" alt="Inspection task with DemoServer02 highlighted in the 3D rack" width="300" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 1. The task screen highlights DemoServer02 in the 3D rack and directs the technician to Rack 01, rack unit U3._

## What Problem Does It Solve?

An inspection task needs enough context for a technician to locate the right rack, distinguish the target server from adjacent components, and record what they find.

This experiment uses the AAS to connect the server's identity, rack position, and operational data with a report of the technician's observation. A QR label on the component provides the link to its digital record.

## Key Findings

The demonstrator uses AAS data throughout the inspection workflow, from deriving the task and assembling the rack view to storing the latest report. QR scanning checks the component's identity and provides directions when the technician scans another part.

BaSyx enforces write access limited to the inspection report. Submitting a report updates the asset's latest inspection record while the simulator continues to mark the server as unreachable.

## What We Built

### Locating the Server

The workflow begins when the technician signs in. The app reads the components of `DemoRack01` and their operational data. In the demo environment, a simulator keeps `DemoServer02` unreachable, prompting the app to display an inspection task and highlight the server in the 3D rack. The component's status determines the task displayed by the app.

### Connecting Asset Data and the 3D Rack

The app reads four AAS submodels to assemble the rack view and supply inspection details.

- `HierarchicalStructures` identifies the rack's components and their slots.
- `Models3D` provides URLs for the OpenUSD models, which IDTX Flow loads at runtime.
- `Nameplate` supplies product and serial-number information.
- `OperationalData` supplies the simulated status and measurements. Its `LastInspection` property stores the report.

The AAS supplies the component relationships and model references, while OpenUSD provides the 3D representation.

### Identifying the Correct Component

At the rack, the technician scans QR labels using ML Kit barcode scanning on the ARCore camera feed. Each label contains the component's AAS shell identifier. If the technician scans another component, the app explains where the target is relative to it. Scanning the correct server displays a button that opens the inspection screen.

<img src="/samples/aas-on-site-check/scan-wrong-part.png" alt="QR scan identifying DemoServer01 and directing the technician one rack unit above" width="300" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 2. Scanning another component displays its identity and guidance to the target server._

### Recording an Inspection Finding

The inspection screen combines the camera view with nameplate information and simulated operational values, polled every three seconds. To submit a report, the technician must select a visual finding and take a photo.

<img src="/samples/aas-on-site-check/inspection.png" alt="Desktop inspection preview with server details, a finding selector, and report controls" width="300" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 3. The desktop preview shows AAS data and reporting controls. A placeholder occupies the area used for the camera view on Android._

The app writes the timestamp, technician name, finding, and a flag confirming that a photo was taken into `LastInspection`. **The photo itself is not uploaded.** The report then appears on the task screen and is available to the next person who opens the app.

The `technician_1` account can read the demo data but write only `LastInspection`. BaSyx enforces that restriction.

<img src="/samples/aas-on-site-check/task-with-report.png" alt="Task screen displaying the latest inspection report for DemoServer02" width="300" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 4. After submission, the task screen shows the latest report with its timestamp, technician, finding, and photo status._

## Getting Started

The documented requirements specify Windows, Godot 4.7.2, and the shared demo stack. Camera-based scanning requires an ARCore-compatible Android phone with an arm64 architecture and network access to the stack's login, AAS, and model-serving endpoints.

For a desktop check, the scan screen provides a text field for the QR identifier. To try camera scanning with a phone, display the supplied rack image on a monitor or print the included labels. Reseeding the demo stack clears the inspection reports.

See the [requirements and setup instructions](https://github.com/Immersive-Data-Center-Management/samples/tree/main/Experiment_2#requirements-and-setup) for installation and connection details.

## Why It Matters

The sample extends asset visualization into inspection reporting. Technicians can record an on-site observation against the same component record used to identify the hardware. It builds on the approach demonstrated in the [AAS + OpenUSD Viewer](/documentation/samples/aas-openusd-viewer).

For infrastructure architects, the demonstrator shows how asset identifiers, rack relationships, model references, and a restricted report-writing operation support one mobile workflow. The sample is intended for demonstration only.

---

_This experiment is open source and part of the Immersive Data Center Management project._

<GitHubButton href="https://github.com/Immersive-Data-Center-Management/samples/tree/main/Experiment_2" label="View Sample on GitHub" />
