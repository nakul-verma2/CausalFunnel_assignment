const fs = require('fs');
const { minify } = require('terser');

(async () => {
  const src = fs.readFileSync('./dist/tracker.js', 'utf-8');
  const result = await minify(src, {
    compress: true,
    mangle: true,
  });
  if (!fs.existsSync('./dist')) fs.mkdirSync('./dist', { recursive: true });
  fs.writeFileSync('./dist/tracker.min.js', result.code);
  console.log('Minified tracker.min.js written');
})();
