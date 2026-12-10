---
title: "AR Rack Explorer: Take the Rack with You"
---

# AR Rack Explorer: Take the Rack with You

**IDCM Research Team · December 2026**

## Overview

IDCM's third experiment lets a technician continue exploring a server rack after lowering the phone or walking away from it. The Android app uses **augmented reality (AR)** to align 3D rack components with an image target, highlights a server with a simulated overheating warning, and displays component details. The technician can freeze the view or switch to an interactive 3D view while the simulated values keep updating.

Built with Godot and ARCore, the sample uses a printed rack image as its tracking target and a local script to generate temperature readings. It loads OpenUSD models through [IDTX Flow](/documentation/pilots/idtx-flow).

<img src="/samples/ar-rack-explorer/rack-warning.png" alt="Preview of rack models aligned with the image target, with an orange server highlight and one warning" width="300" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 1. The supplied preview shows the rack target and overlaid models. An orange highlight and warning marker identify the server with a simulated overheating condition._

## What Problem Does It Solve?

A technician may want to keep examining a rack's components after moving the phone away from the equipment, returning to a desk, or approaching a colleague. That interaction needs to preserve the rack's spatial context and access to component details.

The experiment provides two ways to continue. Freeze holds the camera image and model positions for further selection. The 3D view lets the technician orbit, zoom, and pan around the rack independently of the camera image.

## Key Findings

Component selection and simulated data updates continue across live AR, frozen AR, and the 3D view. Freezing holds the displayed image and pose while ARCore continues tracking underneath. Closing the 3D view returns to the live or frozen AR mode from which it was opened.

The example demonstrates these interactions using local component data and simulated temperatures. The [AAS On-site Check](/documentation/samples/aas-on-site-check) sample demonstrates a related workflow with data read from the Asset Administration Shell (AAS).

## What We Built

### Aligning the Rack with an Image Target

The app prompts the technician to point the camera at the rack target. Once ARCore recognizes the image, it places the rack and component models relative to that target. IDTX Flow loads the OpenUSD files supplied with the experiment.

Tracking uses the middle portion of the rack image, from the power distribution unit to the power supplies. This lets the technician frame the relevant components at close range. The target's physical size must match the configured dimensions to keep the models aligned.

### Selecting Components and Displaying Warnings

A local telemetry script updates temperatures once per second and gradually heats `Server_02` to the warning threshold of 55 °C. The server receives an orange tint and an exclamation mark, and a warning indicator appears on screen.

Tapping a component or the warning indicator opens its details in the bottom panel. The panel shows example identity and maintenance information alongside the changing temperature and status. In AR, selection uses ARCore's camera projection to map screen taps to the models.

<img src="/samples/ar-rack-explorer/selected-component.png" alt="Server_02 details showing its rack position, overheating status, and simulated temperature of 56.3 degrees Celsius" width="300" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 2. Selecting Server_02 opens its component details. The temperature and status come from the sample's local telemetry simulation._

### Freezing the View

The Freeze control holds the displayed camera image and model positions, allowing the technician to lower the phone and continue tapping components. The simulation continues updating the selected component's values. ARCore also continues tracking so the app can resume the live view when Freeze is turned off.

### Exploring the Rack in 3D

The 3D view displays the rack against a plain background. One finger orbits the view, a pinch zooms, and two fingers pan. The **Center on selected** control reframes the selected component.

The technician can continue selecting parts and watching simulated values while moving away from the target. Turning off the 3D view returns to the previous AR mode.

<img src="/samples/ar-rack-explorer/3d-view.png" alt="Angled 3D rack view with Server_02 selected, a Center on selected control, and simulated temperature data" width="300" style="display: block; max-width: 100%; height: auto; margin-inline: auto;" />

_Figure 3. The 3D view supports orbiting around the rack while keeping the selected component's details available._

## Getting Started

The documented setup requires Windows and Godot 4.7.2. Camera-based tracking requires an ARCore-compatible Android phone with arm64 support. Run the experiment's bootstrap script to install IDTX Flow and prepare the shared add-ons, then open the Godot project. F5 launches a desktop preview for trying selection, freezing, and mouse orbit controls. Export the Android preset to use the phone's camera and image tracking.

Print the full image target at **19 cm wide**, or display it on a monitor at that width. The tracked middle portion is then 9.27 cm wide, matching the configured physical width. A size mismatch can cause the models to drift. The target fits on A4 paper in portrait orientation.

The experiment includes its model assets and generates component data locally. Follow the [requirements and setup instructions](https://github.com/Immersive-Data-Center-Management/samples/tree/main/Experiment_3#requirements-and-setup) for the bootstrap commands, image target, and Android export details.

## Why It Matters

The sample gives AR application developers a concrete example of carrying component selection and changing data across camera-based and independent 3D views. It connects spatial recognition at the rack with continued exploration away from the target.

For infrastructure architects, the experiment illustrates how image tracking, OpenUSD models, selection, and data presentation can work together in a mobile interface. The sample is intended for demonstration only.

---

_This experiment is open source and part of the Immersive Data Center Management project._

<GitHubButton href="https://github.com/Immersive-Data-Center-Management/samples/tree/main/Experiment_3" label="View Sample on GitHub" />
