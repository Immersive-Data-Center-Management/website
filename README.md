[![REUSE status](https://api.reuse.software/badge/github.com/Immersive-Data-Center-Management/website)](https://api.reuse.software/info/github.com/Immersive-Data-Center-Management/website)

# website

## About this project

Website for the Immersive Data Center Management project

## Requirements and Setup

Install the dependencies via npm. Start the local server using `npm run docs:dev`.

Create the static website using `npm run docs:build`.

## Zoomable images

Use the globally registered `ZoomableImage` component in Markdown for images
that need a larger view. Raster images and SVG files use the same component:

```vue
<ZoomableImage
  src="/architecture/idtx-overview.svg"
  alt="IDTX Toolbox architecture diagram"
  title="IDTX Toolbox"
  caption="Figure 1. IDTX Toolbox architecture."
/>
```

`src`, `alt`, and `title` are required. `alt` describes the image's content
for screen readers and labels the expand button with an "Enlarge:" prefix;
`title` is the short viewer heading. Supply both rather than using one as a
substitute for the other.

`caption` is optional. An optional `zoomSrc` can provide a higher-resolution
original for the popup. Local paths respect the configured VitePress base path.

The viewer supports drag, touch pinch, trackpad scrolling, and Ctrl/Cmd + wheel
zoom. Keyboard controls are `+`/`−` for zoom, arrow keys for movement, `0` to fit,
and Escape to close. Small screens use the full viewport.

## Third-party notices

`THIRDPARTY.txt` at the repo root contains copyright and license notices for all
runtime packages and fonts. The footer links to a page that renders it and offers
a download. `docs/third-party-licenses.data.mts` is the VitePress data loader
that parses it.

`thirdparty/` holds the generator:

- `generate.mjs` builds the site in a temp directory, then uses `@lizenz/checker`
  to collect package versions and license texts. It also pulls Inter's font notice
  from VitePress.

After dependency updates, run `npm run licenses:generate` and commit the result.
Run `npm run licenses:check` to verify it's current. Client packages — including
transitive and dynamically loaded ones — are detected automatically. Notices
embedded inside packages (Preact, Inter) still need manual review when they
change. Update `REUSE.toml` if any licenses change; REUSE reads copyright holders
directly from the notice files.

## Support, Feedback, Contributing

This project is provided as-is and will only be maintained by SAP employees. However, we are open to bug reports via [GitHub issues](https://github.com/Immersive-Data-Center-Management/website/issues).

--- This project is open to feature requests/suggestions, bug reports etc. via [GitHub issues](https://github.com/Immersive-Data-Center-Management/website/issues). Contribution and feedback are encouraged and always welcome. For more information about how to contribute, the project structure, as well as additional contribution information, see our [Contribution Guidelines](CONTRIBUTING.md).

## Security / Disclosure
If you find any bug that may be a security problem, please follow our instructions at [in our security policy](https://github.com/Immersive-Data-Center-Management/website/security/policy) on how to report it. Please do not create GitHub issues for security-related doubts or problems.

## Code of Conduct

We as members, contributors, and leaders pledge to make participation in our community a harassment-free experience for everyone. By participating in this project, you agree to abide by its [Code of Conduct](https://github.com/Immersive-Data-Center-Management/.github/blob/main/CODE_OF_CONDUCT.md) at all times.

## Licensing

Copyright 2026 SAP SE or an SAP affiliate company and website contributors. Please see our [LICENSE](LICENSE) for copyright and license information. Detailed information including third-party components and their licensing/copyright information is available [via the REUSE tool](https://api.reuse.software/info/github.com/Immersive-Data-Center-Management/website).
