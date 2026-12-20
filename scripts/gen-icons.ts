import sharp from "sharp";

const SOURCE = "public/logo.svg";

const OUTPUTS = [
  { file: "public/logo.png", size: 512 },
  { file: "public/apple-touch-icon.png", size: 180 },
];

for (const output of OUTPUTS) {
  await sharp(SOURCE, { density: 384 }).resize(output.size, output.size).png().toFile(output.file);
  console.log(`generated ${output.file} (${output.size}px)`);
}
