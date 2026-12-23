// Run from the repository root with sharp installed. Keep both original PNGs intact.
const sharp = require('sharp');
const fs = require('node:fs');
const root = 'assets/logo/';
async function build() {
  for (const theme of ['light','dark']) {
    const source = root+'fox-transparent-'+theme+'.png';
    await sharp(source).resize(120).webp({quality:94,alphaQuality:100}).toFile(root+'header-'+theme+'.webp');
  }
  const light = root+'light-theme.png';
  for (const size of [32,64]) {
    await sharp(root+'fox-transparent-light.png').resize(size).png().toFile(root+'favicon-'+size+'.png');
  }
  for (const size of [180,192,512]) {
    await sharp(light).resize(size).png().toFile(root+'fox-'+size+'.png');
  }
  await sharp(light).resize(512).flatten({background:'white'}).png().toFile(root+'fox-maskable.png');
  const social = fs.readFileSync(root+'og-image.svg','utf8');
  const mark = await sharp(root+'dark-theme.png').resize(154).png().toBuffer();
  await sharp(Buffer.from(social.replace('dark-theme.png','data:image/png;base64,'+mark.toString('base64'))))
    .png().toFile(root+'og-image.png');
}
build().catch(error=>{console.error(error);process.exitCode=1});
