// Keep the static export usable offline, both in the checkout and the ZIP.
const fs = require('node:fs')
const path = require('node:path')
const output = fs.existsSync('dist/index.html') ? 'dist/vendor' : 'vendor'
const src = path.dirname(require.resolve('gsap/dist/gsap.min.js'))
for (const name of ['gsap','ScrollTrigger','Flip','SplitText','DrawSVGPlugin']) {
  fs.copyFileSync(path.join(src, name + '.min.js'), path.join(output, name + '.js'))
}
