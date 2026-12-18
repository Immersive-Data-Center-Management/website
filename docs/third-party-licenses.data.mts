import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface Component {
  name: string;
  version: string;
  license: string;
  homepage: string;
  noticeId: number;
}

interface Notice {
  id: number;
  license: string;
  text: string;
  upstreamNotices: string[];
}

interface ThirdPartyData {
  components: Component[];
  notices: Notice[];
}

export declare const data: ThirdPartyData;

const reportPath = fileURLToPath(new URL("../THIRDPARTY.txt", import.meta.url));

function readLicenseText(block: string): string {
  return block
    .trimEnd()
    .split("\n")
    .map((line) => {
      if (line && !line.startsWith("    ")) {
        throw new Error("THIRDPARTY.txt: expected indented license text.");
      }
      return line.slice(4);
    })
    .join("\n");
}

export default {
  watch: [reportPath],
  load(): ThirdPartyData {
    const report = readFileSync(reportPath, "utf8").replace(/\r\n/g, "\n");
    const noticeSections = report.split(/^License notices\n-+\n/m);
    const componentSections = noticeSections[0].split(/^Components\n-+\n/m);
    const componentText = componentSections[1];
    const noticeText = noticeSections[1];
    if (
      noticeSections.length !== 2 ||
      componentSections.length !== 2 ||
      !componentText?.trim() ||
      !noticeText?.trim()
    ) {
      throw new Error(
        "THIRDPARTY.txt: missing components or notices. Run npm run licenses:generate.",
      );
    }

    const components = componentText
      .trim()
      .split(/\n\n+/)
      .map((block) => {
        const fields = block.match(
          /^Dependency: (.+)\nVersion: (.+)\nLicense: (.+)\nHomepage: (.*)\nNotice: ([1-9]\d*)$/,
        );
        if (!fields)
          throw new Error("THIRDPARTY.txt: malformed dependency entry.");
        const [, name, version, license, homepage, noticeId] = fields;
        return {
          name,
          version,
          license,
          homepage:
            /^https?:\/\//.test(homepage) && URL.canParse(homepage)
              ? homepage
              : "",
          noticeId: Number(noticeId),
        };
      });

    const blocks = noticeText.split(/^Notice ([1-9]\d*)\n-+\n/m);
    if (blocks[0].trim() || blocks.length < 3) {
      throw new Error("THIRDPARTY.txt: malformed notice headings.");
    }
    const notices: Notice[] = [];
    for (let index = 1; index < blocks.length; index += 2) {
      const fields = blocks[index + 1]
        .trimEnd()
        .match(/^License: (.+)\n\nLicense text:\n\n([\s\S]+)$/);
      if (!fields)
        throw new Error(
          "THIRDPARTY.txt: missing license text in notice " + blocks[index],
        );
      const [, license, body] = fields;
      const [text, ...upstreamNotices] = body
        .split("\n\nUpstream NOTICE:\n\n")
        .map(readLicenseText);
      if (!text.trim()) throw new Error("THIRDPARTY.txt: empty license text.");
      notices.push({
        id: Number(blocks[index]),
        license,
        text,
        upstreamNotices,
      });
    }

    const noticeById = new Map(notices.map((notice) => [notice.id, notice]));
    if (noticeById.size !== notices.length)
      throw new Error("THIRDPARTY.txt: duplicate notice IDs.");
    for (const component of components) {
      if (noticeById.get(component.noticeId)?.license !== component.license) {
        throw new Error(
          "THIRDPARTY.txt: missing or mismatched notice for " + component.name,
        );
      }
    }
    return { components, notices };
  },
};
