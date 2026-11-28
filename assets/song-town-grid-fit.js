const songTownPlateTile = 56;
const songTownPlateBaseInset = .15;

function fitSongTownSprite(item, rectangles, {assetId = item.id} = {}) {
  const [, , spriteW, spriteH] = rectangles[assetId];
  const cart = assetId === 'cart';
  const baseInset = cart ? .04 : songTownPlateBaseInset;
  const availableWidth = cart ? item.w - .04 : Math.min(item.w - .20, item.w * .89);
  const housing = /^house[123]$/.test(assetId);
  const availableHeight = (housing ? Math.max(2, item.h) : item.h) - (cart ? .04 : .10) - baseInset;
  let width = Math.min(availableWidth, availableHeight * spriteW / spriteH);
  if (housing) {
    const [, , tallW, tallH] = rectangles.house3;
    width = Math.min(width, availableHeight * tallW / tallH);
  }
  const height = width * spriteH / spriteW;
  // Keep the two-cell frontage, but fit a one-storey roof inside its single row.
  return {width, height: assetId === 'house1' ? Math.min(height, item.h - .10 - baseInset) : height, baseInset};
}

function placeSongTownSprite(item, rectangles, options = {}) {
  const {width, height, baseInset} = fitSongTownSprite(item, rectangles, options);
  return {
    x: item.x + (item.w - width) / 2,
    y: item.y + item.h - baseInset - height,
    width,
    height,
  };
}
