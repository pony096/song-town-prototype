const songTownPlateTile = 56;
const songTownPlateBaseInset = .15;

function fitSongTownSprite(item, rectangles, {assetId = item.id} = {}) {
  const [, , spriteW, spriteH] = rectangles[assetId];
  const availableWidth = Math.min(item.w - .20, item.w * .89);
  const availableHeight = item.h - .10 - songTownPlateBaseInset;
  let width = Math.min(availableWidth, availableHeight * spriteW / spriteH);
  if (/^house[123]$/.test(item.id)) {
    const [, , tallW, tallH] = rectangles.house3;
    width = Math.min(width, availableHeight * tallW / tallH);
  }
  return {width, height: width * spriteH / spriteW};
}

function placeSongTownSprite(item, rectangles, options = {}) {
  const {width, height} = fitSongTownSprite(item, rectangles, options);
  return {
    x: item.x + (item.w - width) / 2,
    y: item.y + item.h - songTownPlateBaseInset - height,
    width,
    height,
  };
}
