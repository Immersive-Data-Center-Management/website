import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitepress"
import { getBlogSidebarItems } from "./utils/blogPosts";

const base = process.env.VITE_BASE_PATH || "/";
// Ensure a single trailing slash so asset hrefs below concatenate cleanly.
const baseWithSlash = base.endsWith("/") ? base : `${base}/`;

// https://vitepress.dev/reference/site-config
export default defineConfig({
  base,

  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: `${baseWithSlash}favicon.svg` }],
    ["link", { rel: "icon", type: "image/x-icon", href: `${baseWithSlash}favicon.ico` }],
    ["link", { rel: "apple-touch-icon", sizes: "180x180", href: `${baseWithSlash}apple-touch-icon.png` }],
  ],

  vue: {
    template: {
      compilerOptions: {
        isCustomElement: (tag) => tag.startsWith('ui5-')
      }
    }
  },

  title: "Immersive Data Center Management",
  description: "An ApeiroRA Project",

  srcExclude: ["**/README.md"],

  cleanUrls: true,

  vite: {
    server: {
      watch: {
        usePolling: true
      }
    },
    resolve: {
      alias: [
        {
          find: /^.*\/VPFooter\.vue$/,
          replacement: fileURLToPath(
            new URL("theme/components/VPFooter.vue", import.meta.url),
          ),
        }
      ],
    },
  },

  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: '/IDCM_logo.svg',
    siteTitle: "Immersive Data Center Management",

    nav: [
      { text: "Home", link: "/" },
      { text: "Overview", link: "/overview", activeMatch: "/overview", activeMatch: "/overview" },
      { text: "Documentation", link: "/documentation/pilots/idtx-flow", activeMatch: "/documentation" },
      { text: "Publications", link: "/publications/xr-for-complex-datacenter-environments", activeMatch: "/publications" },
      { text: "News", link: "/news", activeMatch: "/news", activeMatch: "/news" },
    ],

    sidebar: {
      "overview": [
        {
          text: "Overview",
          link: "/overview",
          items: [
            {
              text: "Data Center",
              link: "/overview/data-center"
            },
            {
              text: "Extended Reality",
              link: "/overview/xr"
            },
            {
              text: "Digital Twin & Asset Administration Shell",
              link: "/overview/digital-twin-aas"
            }
          ]
        },
      ],
      "documentation": [
        {
          text: '<ui5-icon name="Chart-Tree-Map" class="sidebar-section-icon"></ui5-icon><span>Architecture</span>',
          items: [
            { text: "Overall Architecture", link: "/documentation/architecture/overall-architecture" },
            { text: "IDTX Toolbox", link: "/documentation/architecture/idtx-toolbox" },
          ]
        },
        {
          text: '<ui5-icon name="flag-2" class="sidebar-section-icon"></ui5-icon><span>Pilots</span>',
          items: [
            { text: "IDTX Flow", link: "/documentation/pilots/idtx-flow" },
            { text: "IDTX Core", link: "/documentation/pilots/idtx-core" },
            { text: "IDTX Forge", link: "/documentation/pilots/idtx-forge" },
            { text: "AAS Plugin for NetBox", link: "/documentation/pilots/aas-plugin-for-netbox" },
          ]
        },
        {
          text: '<ui5-icon name="lab" class="sidebar-section-icon"></ui5-icon><span>Samples</span>',
          items: [
            { text: "AAS + OpenUSD Viewer", link: "/documentation/samples/aas-openusd-viewer" },
            { text: "AAS + AR On-site Check", link: "/documentation/samples/aas-on-site-check" },
            { text: "AR Rack Explorer", link: "/documentation/samples/ar-rack-explorer" },
            { text: "Data Flow Visualization", link: "/documentation/samples/data-flow-visualization" },
          ]
        },
      ],
      "publications": [
        {
          text: '<ui5-icon name="education" class="sidebar-section-icon"></ui5-icon><span>Publications</span>',
          items: [
            {
              text: "XR for Complex Datacenter Environments",
              link: "/publications/xr-for-complex-datacenter-environments"
            },
            {
              text: "Building Immersive Digital Twins",
              link: "/publications/building-immersive-digital-twins"
            },
            {
              text: "ApeiroUI – a Visual Interface for Cloud Infrastructure",
              link: "/publications/apeiro-ui-nordichi"
            },
            {
              text: "AI-Assisted XR for Data-Center Operations",
              link: "/publications/ai-assisted-xr-for-data-center-operations"
            }
          ]
        },
      ],
      "news": [
        {
          text: "News",
          items: getBlogSidebarItems().map(post => ({
            text: post.title,
            link: post.url
          }))
        },
      ]
    },

    search: {
      provider: 'local'
    },

    socialLinks: [
      { icon: "github", link: "https://github.com/Immersive-Data-Center-Management" }
    ],
  },

  lastUpdated: true,
  sitemap: {
    hostname: "https://idcm.cloud"
  }
})
