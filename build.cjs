const fs = require('node:fs');
const path = require('node:path');

const file = name => path.join(__dirname, name);
const text = name => fs.readFileSync(file(name), 'utf8');
const data = name => JSON.parse(text(name));
const embed = (name, type) => `data:${type};base64,${fs.readFileSync(file(`assets/${name}`)).toString('base64')}`;
const swatches = data('assets/song-town-ref-textures.json').rects;
const textureRects = Object.fromEntries(Object.entries({road:'road', sand:'sand', water:'waterA',
  waterAlt:'waterB', grass:'lawnA', grassAlt:'lawnB'}).map(([key, source]) => {
  const {x,y,w,h} = swatches[source];
  return [key, [x,y,w,h]];
}));
const assets = {
  buildings: embed('song-town-building-sprites.webp','image/webp'),
  buildingRects: data('assets/song-town-building-sprites.json'),
  blueprints: embed('song-town-construction-blueprints.webp','image/webp'),
  blueprintRects: data('assets/song-town-construction-blueprints.json'),
  landscape: embed('song-town-city-landscape.webp','image/webp'),
  landscapeRects: data('assets/song-town-city-landscape.json'),
  textures: embed('song-town-ref-textures.webp','image/webp'),
  textureRects,
  colors: embed('song-town-city-colors.webp','image/webp'),
  colorRects: data('assets/song-town-city-colors.json'),
  people: embed('song-town-people.webp','image/webp'),
  peopleRects: data('assets/song-town-people.json'),
  peopleBack: embed('song-town-people-back-v13.webp','image/webp'),
  peopleBackRects: data('assets/song-town-people-back-v13.json'),
  seasonBackground: embed('solar-river-town.webp','image/webp'),
  music: {
    home: embed('music/home.mp3', 'audio/mpeg'),
    city: embed('music/city.mp3', 'audio/mpeg'),
    build: embed('music/build.mp3', 'audio/mpeg'),
    challenge: [1,2,3,4].map(index => embed(`music/challenge-${index}.mp3`, 'audio/mpeg')),
  },
};
const homeButtonLayout = data('assets/home-button-v16.json');
const palette = { 'home-button-art': 'home-button-v16', coin: 'hud-coin', person: 'hud-person', coins: 'hud-coins' };
const vars = [...Object.entries(palette).map(([key, name]) => `--${key}: url("${embed(`${name}.webp`,'image/webp')}");`),
  `--settings-gear: url("${embed('ui-settings-gear-v18.png','image/png')}");`,
  `--ui-ornament: url("${embed('ui-ornament-v13.svg','image/svg+xml')}");`,
  `--home-button-size: ${homeButtonLayout.size};`,
  `--home-button-position: ${homeButtonLayout.position};`].join('\n');
const fontStyles = [
  ['QingNiaoHuaGuangJianFangSong', 'fonts/qingniao-fangsong.ttf'],
  ['DaMengXiuKai', 'fonts/dameng-xiukai.ttf'],
].map(([family, asset]) => `@font-face { font-family: '${family}'; src: url('${embed(asset, 'font/ttf')}') format('truetype'); font-style: normal; font-weight: 400; font-display: swap; }`).join('\n');
const woffFontStyles = [
  ['Song Town Calligraphy', 'song-town-calligraphy.woff2', 'song-town-calligraphy-OFL.txt'],
  ['Song Town Reading', 'song-town-wenkai.woff2', 'song-town-wenkai-OFL.txt'],
  ['Song Challenge Verse', 'solar-running-script.woff2', 'solar-running-script-OFL.txt'],
  ['Kaushan Script', 'grade-kaushan-script.woff2', 'grade-kaushan-script-OFL.txt'],
].map(([family, asset, license]) => `/*\n${text(`assets/${license}`).replace(/[ \t]+$/gm, '')}\n*/\n@font-face { font-family: '${family}'; src: url('${embed(asset, 'font/woff2')}') format('woff2'); font-style: normal; font-weight: 400; font-display: swap; }`).join('\n');
const prototypeStyle = text('prototype.css').replace('__HOME_ART_ASSET__', () => embed('home-bianjing-wash-v21.png','image/png'));
const style = `${fontStyles}\n${woffFontStyles}\n:root {\n${vars}\n}\n${prototypeStyle}\n${text('challenge.css')}\n${text('ui-panels.css')}`;
const modules = [
  'assets/song-town-progressive-plan.js', 'assets/song-town-shoreline.js', 'assets/song-town-landscape.js',
  'assets/song-town-waterfront.js', 'assets/song-town-grid-fit.js', 'city-engine.js', 'city-map.js',
  'pendulum.js', 'sfx.js', 'music.js', 'achievements.js', 'challenge-motion.js', 'challenge.js', 'app.js',
];
const code = [`window.songPrototypeAssets = ${JSON.stringify(assets)};`, ...modules.map(name => `// ${name}\n${text(name)}`)]
  .join('\n;\n').replace(/<\/script/gi, '<\\/script');
const html = text('index.html').replace('__HOME_TITLE_ASSET__', () => embed('home-title-bianjing-brush-v21.png','image/png'))
  .replace('__HOME_SEAL_ASSET__', () => embed('home-seal-youju.svg','image/svg+xml'))
  .replace('<!-- GAME_STYLES -->', () => `<style>\n${style}\n</style>`)
  .replace('<!-- GAME_SCRIPTS -->', () => `<script>\n${code}\n</script>`);
const destination = file('dist/index.html');
fs.mkdirSync(path.dirname(destination), {recursive:true});
fs.writeFileSync(destination, html, 'utf8');
console.log(`${destination} · ${Buffer.byteLength(html)} 字节`);
