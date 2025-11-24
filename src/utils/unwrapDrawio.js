export const unwrapDrawioImages = (mdContent) => {
  const drawioBlockRegex = /<div class="geDiagramContainer[\s\S]*?<\/div>/g;

  return mdContent.replace(drawioBlockRegex, (block) => {
    const images = extractImagesFromDrawio(block);

    // We can skip this block if no images found and render ''
    if (images.length === 0) {
      return "> **[draw.io diagram skipped — no valid images detected]**";
    }

    return images
      .map((src, idx) => `![](${src})`)
      .join("\n\n");
  });
};

function extractImagesFromDrawio(htmlBlock) {
  const imageList = [];

  // regex for any image tag
  const imgTagRegex = /<image[^>]*>/gi;

  const tags = htmlBlock.match(imgTagRegex) || [];

  for (let tag of tags) {
    let src = null;

    // Try xlink:href
    const xlinkMatch = tag.match(/xlink:href=["']([^"']+)["']/i);
    if (xlinkMatch) src = xlinkMatch[1];

    // Try normal src=""
    const srcMatch = tag.match(/src=["']([^"']+)["']/i);
    if (!src && srcMatch) src = srcMatch[1];

    // Clean and normalize
    if (!src) continue;

    src = normalizeSource(src);

    imageList.push(src);
  }

  return imageList;
}


function normalizeSource(src) {
  // If base64 PNG or JPEG → valid as-is
  if (src.startsWith("data:image/")) return src;

  // If starts with //example.com → add https
  if (src.startsWith("//")) return "https:" + src;

  // If relative path `/images/...` → leave untouched (Pandoc resolves)
  if (src.startsWith("/")) return src;

  // If looks like relative `./xyz.png` → keep
  if (src.startsWith("./")) return src;

  // If URL missing protocol (example.com/img.png)
  if (/^[\w.-]+\.[a-z]{2,6}\//i.test(src)) {
    return "https://" + src;
  }

  return src;
}