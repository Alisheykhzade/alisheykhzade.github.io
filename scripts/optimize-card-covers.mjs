import { execFileSync } from 'node:child_process';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const portfolioPath = path.join(root, 'src', 'portfolio.json');
const publicDir = path.join(root, 'public');
const portfolio = JSON.parse(readFileSync(portfolioPath, 'utf8'));

const mobileProjects = new Set(['simcartel-mobile', 'operator-mobile', 'helpical-mobile']);

let totalBeforeBytes = 0;
let totalAfterBytes = 0;

for (const project of portfolio.projects) {
  if (mobileProjects.has(project.id)) {
    const mobileCards = [];
    for (let i = 0; i < Math.min(2, project.images.length); i += 1) {
      const img = project.images[i];
      const srcPath = path.join(publicDir, img.src);
      const outRel = `/assets/work/${project.id}/card-mobile-${i}.webp`;
      const outPath = path.join(publicDir, outRel);

      const targetHeight = Math.min(img.height, 960);
      const targetWidth = Math.round((img.width * targetHeight) / img.height);
      const args = ['-quiet', '-sharp_yuv', '-q', '86', '-m', '6'];
      if (targetHeight < img.height) {
        args.push('-resize', String(targetWidth), String(targetHeight));
      }
      args.push(srcPath, '-o', outPath);
      execFileSync('cwebp', args);

      totalBeforeBytes += statSync(srcPath).size;
      totalAfterBytes += statSync(outPath).size;
      mobileCards.push({ src: outRel, width: targetWidth, height: targetHeight });
    }
    project.cardMobileCovers = mobileCards;
    delete project.cardCover;
    delete project.cardCoverWidth;
    delete project.cardCoverHeight;
    continue;
  }

  const srcPath = path.join(publicDir, project.cover);
  const outRel = `/assets/work/${project.id}/card-cover.webp`;
  const outPath = path.join(publicDir, outRel);

  const origW = project.coverWidth;
  const origH = project.coverHeight;
  const isTallPage = origH > origW * 1.35;

  const cropH = isTallPage ? Math.min(origH, Math.round(origW * 1.15)) : origH;
  const maxWidth = project.id === 'notiman' ? 1920 : 1280;
  const targetW = Math.min(origW, maxWidth);
  const targetH = Math.round((cropH * targetW) / origW);

  const args = ['-quiet', '-sharp_yuv', '-q', project.id === 'notiman' ? '88' : '86', '-m', '6'];
  if (isTallPage) {
    args.push('-crop', '0', '0', String(origW), String(cropH));
  }
  if (targetW < origW) {
    args.push('-resize', String(targetW), String(targetH));
  }
  args.push(srcPath, '-o', outPath);
  execFileSync('cwebp', args);

  const beforeSize = statSync(srcPath).size;
  const afterSize = statSync(outPath).size;
  totalBeforeBytes += beforeSize;
  totalAfterBytes += afterSize;

  project.cardCover = outRel;
  project.cardCoverWidth = targetW;
  project.cardCoverHeight = targetH;

  console.log(
    `${project.id.padEnd(28)} ${String(Math.round(beforeSize / 1024)).padStart(5)} KB -> ${String(Math.round(afterSize / 1024)).padStart(4)} KB (${targetW}x${targetH})`,
  );
}

writeFileSync(portfolioPath, `${JSON.stringify(portfolio, null, 2)}\n`);

const beforeMB = (totalBeforeBytes / (1024 * 1024)).toFixed(2);
const afterMB = (totalAfterBytes / (1024 * 1024)).toFixed(2);
const savedPct = (((totalBeforeBytes - totalAfterBytes) / totalBeforeBytes) * 100).toFixed(1);
console.log(`\nTotal gallery cover payload: ${beforeMB} MB -> ${afterMB} MB (-${savedPct}%)`);
