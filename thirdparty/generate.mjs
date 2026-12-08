import { runLicenseCheck } from "@lizenz/checker";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { build } from "vitepress";

const root = join(import.meta.dirname, "..");
const output = join(root, "THIRDPARTY.txt");

// Discover packages from client chunks, including dynamic imports, and assets.
// Keeping this temporary build inside the project allows SSR to resolve packages.
const scanDirectory = await mkdtemp(join(root, "node_modules/.license-scan-"));
const bundledFiles = new Set();
try {
  await build(join(root, "docs"), {
    onAfterConfigResolve(config) {
      config.outDir = join(scanDirectory, "dist");
      config.tempDir = join(scanDirectory, "ssr");
      config.cacheDir = join(scanDirectory, "cache");
      let isSSR = false;
      config.vite ??= {};
      config.vite.plugins = [
        ...(config.vite.plugins ?? []),
        {
          name: "collect-license-packages",
          enforce: "pre",
          configResolved(resolved) {
            isSSR = Boolean(resolved.build.ssr);
          },
          // The notice page contains only the generated report. Stub it during
          // discovery so generation also works before THIRDPARTY.txt exists.
          load(id) {
            if (id.split("?")[0] === join(root, "docs/third-party-licenses.md"))
              return "# Third-party notices\n";
          },
          generateBundle(options, bundle) {
            if (isSSR) return;
            for (const item of Object.values(bundle)) {
              if (item.type === "chunk") {
                for (const [id, module] of Object.entries(item.modules)) {
                  if (module.renderedLength > 0) bundledFiles.add(id);
                }
              } else {
                for (const file of item.originalFileNames ?? [])
                  bundledFiles.add(resolve(config.root, file));
              }
            }
          },
        },
      ];
    },
  });
} finally {
  await rm(scanDirectory, { recursive: true, force: true });
}

const runtimePackages = new Set();
for (const file of bundledFiles) {
  if (!file.replaceAll("\\", "/").includes("/node_modules/")) continue;
  let directory = dirname(file.replace(/^\0/, "").split("?")[0]);
  while (directory !== dirname(directory)) {
    const manifest = join(directory, "package.json");
    if (existsSync(manifest)) {
      const pkg = JSON.parse(readFileSync(manifest, "utf8"));
      if (pkg.name && pkg.version) {
        runtimePackages.add(pkg.name + "@" + pkg.version);
        break;
      }
    }
    directory = dirname(directory);
  }
}
if (!runtimePackages.size)
  throw new Error("No client packages found in the build.");

const packages = await runLicenseCheck({
  start: root,
  includePackages: [...runtimePackages].join(";"),
  excludePrivatePackages: true,
  customFormat: { licenseText: "" },
});

const groups = new Map();
function addNotice(component, text, notice) {
  const key = component.license + "\n" + text;
  if (!groups.has(key)) {
    groups.set(key, {
      number: groups.size + 1,
      license: component.license,
      text,
      components: [],
      notices: new Set(),
    });
  }
  const group = groups.get(key);
  group.components.push(component);
  if (notice) group.notices.add(notice.trim());
}

const found = new Set();
for (const [id, pkg] of Object.entries(packages).sort(([a], [b]) =>
  a.localeCompare(b, "en"),
)) {
  found.add(id);
  const license = Array.isArray(pkg.licenses)
    ? pkg.licenses.join(" OR ")
    : pkg.licenses;
  const text = pkg.licenseText?.trim();
  if (!license || /UNKNOWN|UNLICENSED/.test(license) || !text) {
    throw new Error(
      "Missing license information for " +
        id +
        "; review its upstream notices.",
    );
  }
  const versionSeparator = id.lastIndexOf("@");
  addNotice(
    {
      name: id.slice(0, versionSeparator),
      version: id.slice(versionSeparator + 1),
      license,
      source: pkg.repository || pkg.url,
    },
    text,
    pkg.noticeFile ? await readFile(pkg.noticeFile, "utf8") : undefined,
  );
}
for (const name of runtimePackages) {
  if (!found.has(name))
    throw new Error(
      "Expected runtime package " + name + " is missing from the installation.",
    );
}

// Font assets are not separate npm dependencies. Retain their upstream notice.
const vitepressNotices = await readFile(
  join(root, "node_modules/vitepress/THIRD-PARTY-NOTICES.md"),
  "utf8",
);
const inter = vitepressNotices
  .match(/^## Inter\r?\n([\s\S]*?)(?=^## |$(?![\s\S]))/m)?.[1]
  ?.trim();
const interLicenseText = inter
  ?.match(/^> [\s\S]*/m)?.[0]
  .replace(/^> ?/gm, "")
  .trim();
if (
  !interLicenseText ||
  !interLicenseText.includes("SIL OPEN FONT LICENSE") ||
  !interLicenseText.includes("Copyright")
) {
  throw new Error(
    "Inter font notice not found; review the installed VitePress notices.",
  );
}
addNotice(
  {
    name: "Inter",
    version: "Bundled with VitePress",
    license: "OFL-1.1",
    source: "https://github.com/rsms/inter",
  },
  interLicenseText,
);

// Preact is vendored inside UI5 rather than installed as an npm dependency.
const preactVersion = await readFile(
  join(
    root,
    "node_modules/@ui5/webcomponents-base/src/thirdparty/preact/version.txt",
  ),
  "utf8",
);
if (preactVersion.trim() !== 'preact version: "10.25.1"') {
  throw new Error(
    "UI5 bundled Preact changed; review thirdparty/preact-LICENSE.txt and its version check.",
  );
}
addNotice(
  {
    name: "Preact (bundled by UI5)",
    version: "10.25.1",
    license: "MIT",
    source: "https://github.com/preactjs/preact",
  },
  (
    await readFile(join(import.meta.dirname, "preact-LICENSE.txt"), "utf8")
  ).trim(),
);

function projectUrl(source) {
  if (!source || !URL.canParse(source)) return "";
  const url = new URL(source);
  return ["http:", "https:"].includes(url.protocol) ? url.href : "";
}

// Indentation distinguishes verbatim upstream text from the report's headings.
function licenseBlock(text) {
  return text
    .split("\n")
    .map((line) => (line ? "    " + line : ""))
    .join("\n");
}

const entries = [];
const sections = [];
for (const { number, license, text, components, notices } of groups.values()) {
  for (const component of components) {
    entries.push(
      [
        "Dependency: " + component.name,
        "Version: " + component.version,
        "License: " + license,
        "Homepage: " + (projectUrl(component.source) || "Not provided"),
        "Notice: " + number,
      ].join("\n"),
    );
  }
  sections.push(
    [
      "Notice " + number,
      "--------------------",
      "License: " + license,
      "",
      "License text:",
      "",
      licenseBlock(text),
      ...[...notices].map(
        (notice) => "\nUpstream NOTICE:\n\n" + licenseBlock(notice),
      ),
    ].join("\n"),
  );
}

const text = [
  "Third-party notices",
  "===================",
  "",
  "This website uses the runtime components and font assets identified below.",
  "Their copyright notices and license terms are reproduced from upstream sources.",
  "",
  "Components",
  "----------",
  "",
  entries.join("\n\n"),
  "",
  "License notices",
  "---------------",
  "",
  sections.join("\n\n"),
  "",
].join("\n");

if (process.argv.includes("--check")) {
  const existing = await readFile(output, "utf8").catch((error) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (existing !== text) {
    throw new Error(
      "Third-party notices are missing or stale. Run npm run licenses:generate and commit THIRDPARTY.txt.",
    );
  }
  console.log("Third-party notices are up to date.");
} else {
  await writeFile(output, text, "utf8");
  console.log("Generated THIRDPARTY.txt.");
}
