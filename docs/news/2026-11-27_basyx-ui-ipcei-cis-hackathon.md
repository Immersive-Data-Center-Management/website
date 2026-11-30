---
title: "IDCM Develops BaSyx UI Improvements at the IPCEI-CIS Hackathon in Potsdam"
date: 2026-11-27
excerpt: "Tabular operation results, a date-and-time range picker, local favourites and a first 3D placement prototype: at the hackathon in Potsdam, the IDCM team developed quality-of-life and user-experience improvements for the Eclipse BaSyx AAS Web UI. The next step is a planned pull request to the official project."
---

# IDCM Develops BaSyx UI Improvements at the IPCEI-CIS Hackathon in Potsdam

Tabular operation results, a date-and-time range picker, local favourites and a first 3D placement prototype: at the hackathon in Potsdam, the IDCM team developed quality-of-life and user-experience improvements for the Eclipse BaSyx AAS Web UI. The next step is a planned pull request to the official project.

The IDCM team participated in the **[IPCEI-CIS Hackathon “From Bare Metal Up”](https://apeirora.eu/content/news/apeirora-ipcei-cis-hackathon/)**, held from **24 to 26 November 2026 at the SAP Innovation Center in Potsdam**. The event brought together the IPCEI-CIS and NeoNephos community for three days of hands-on technical development.

As users of BaSyx, we value being part of its open-source community. Our motivation went beyond requirements specific to IDCM: we wanted to give something back by addressing everyday usability challenges that other BaSyx users encounter as well. These quality-of-life and UX improvements aim to make operation results easier to read, time ranges easier to enter and frequently needed assets easier to revisit.

Under the theme **“From workarounds to direct workflows”**, the team focused on four tasks: viewing operation results, entering a timespan, managing local favourites for asset selection and checking spatial placement. By the end of the hackathon, the team had working implementations of an operation-results table, a range picker and a favourites function, alongside a first proof of concept for a 3D placement tool.

## Reading Operation Results as a Table

The operation-results table addresses a practical question: how can users understand returned data directly within the UI?

The table brings returned records into a structured view, making it easier to compare values across records rather than inspect the response solely through its nested AAS structure. This moves the interface beyond displaying individual elements towards supporting the task of understanding an operation’s output.

The supplied `SensorExampleAAS` example illustrates this approach within the `ReadRecords` operation. Each record appears as a row, with columns for timestamps and sensor measurements such as temperature and humidity. The illustrated interface also presents controls for search, filtering, column selection, CSV export and pagination.

![ReadRecords operation results displayed as a table, with a temperature filter dialog, search, column selection, CSV export and pagination controls.](/news/basyx-ui-hackathon/operation-results-table.png)

The central improvement is direct access to readable results where the operation is executed, reducing the need to switch tools to inspect its response.

## Selecting Time Ranges Within the Operation View

The date-and-time range picker improves the input side of the same workflow.

Instead of treating start and end timestamps as isolated inputs, the picker presents them together as one interval. A visible summary helps users review the requested timespan before executing the operation.

The supplied example shows a dedicated picker within the `ReadRecords` operation view. It presents calendar-based date selection, separate start and end times, a fixed UTC-offset selector and quick ranges such as “Today”, “Last 24 hours” and “Last 7 days”.

![Date-and-time range picker in the ReadRecords operation view, showing a custom calendar range, start and end times, quick selections and a fixed UTC offset.](/news/basyx-ui-hackathon/timespan-picker.png)

Together, the picker and results table support a more direct workflow: **choose a timespan, run an operation and inspect the returned records within the UI**.

## Returning to Frequently Needed Assets

The team also developed a local favourites function for asset selection. It addresses another recurring task: returning to frequently needed assets without repeatedly navigating to them or maintaining a separate collection of URLs.

The kickoff concept centred on remembering assets locally in the browser, with adding, removing and reopening assets as the intended core workflow. Saved filters and display settings were identified separately as a possible later extension.

The practical benefit is faster access to the assets users work with repeatedly—a small usability improvement that can make everyday interaction with BaSyx more convenient.

## Inspecting Spatial Placement Visually

The spatial layout work reached **proof-of-concept stage**. The hackathon demonstration shows a spatial preview alongside an asset’s positional data, with controls for 3D, front, side and top views.

![Animated spatial layout demonstration showing an asset's position in a 3D reference layout, coordinate controls, mounting target information and save and cancel controls.](/news/basyx-ui-hackathon/spatial-layout.gif)

This adds visual context to numerical coordinates: users can inspect an asset’s position relative to reference geometry rather than interpreting coordinate values alone. The demonstrated interface also distinguishes an unsaved preview from stored coordinates and presents explicit save and cancel controls.

The prototype remains exploratory. Orientation is shown as read-only, and the demonstrated example has no defined mounting target. It therefore demonstrates an initial approach to visual placement editing, rather than complete mounting validation or a production-ready placement tool.

## Preparing an Upstream Contribution

The team plans to submit a pull request proposing the work for integration into the official [Eclipse BaSyx AAS Web UI repository](https://github.com/eclipse-basyx/basyx-aas-web-ui).

The hackathon developments currently reside in the team’s development branches. They have not yet been merged into the official `main` branch; upstream review and acceptance remain the next steps.

Our aim is to turn improvements developed from our experience as BaSyx users into a contribution that benefits the wider community.
