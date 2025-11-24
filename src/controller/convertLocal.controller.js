// src/controller/convertLocal.controller.js
import { fileURLToPath } from "url";
import { unwrapDrawioImages } from "../utils/unwrapDrawio.js";
import path from "path";
import fs from "fs";
import { exec } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const convertLocal = (req, res) => {
  const inputPath = path.join(__dirname, "../input/sample.md");
  const processedPath = path.join(__dirname, "../input/processed.md");
  const outputPath = path.join(__dirname, "../output/output.docx");
  const referenceDocxcss = path.join(__dirname, "../styles/referencecss.docx");

  // Read the markdown file
  let md = fs.readFileSync(inputPath, "utf8");

  // Unwrap draw.io images and process images to proper markdown
  let processed = unwrapDrawioImages(md);

  // this is to test the if the generated md file with proper image mapping
  fs.writeFileSync(processedPath, processed, "utf8");

  const command = `pandoc "${processedPath}" -f markdown+raw_html -t docx --reference-doc="${referenceDocxcss}" -o "${outputPath}"`;

  exec(command, (error) => {
    if (error) {
      return res.status(500).json({
        message: "Pandoc conversion failed",
        error: error.toString(),
      });
    }

    return res.download(outputPath);
  });
};

