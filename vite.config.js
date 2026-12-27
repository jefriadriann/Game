import { readFileSync } from "node:fs";
import { viteSingleFile } from "vite-plugin-singlefile";
export default {
  plugins: [
    viteSingleFile(),
    {
      name: "licenses",
      transformIndexHtml(html) {
        return html.replace(
          "</html>",
          "<!--" +
            readFileSync("THIRD_PARTY.txt", "utf8").replaceAll("--", "—") +
            "--></html>",
        );
      },
    },
  ],
};
