const fs = require(fs);
const path = package.json;
let pkg = { name: library-monorepo, private: true, scripts: {} };
if (fs.existsSync(path)) { pkg = JSON.parse(fs.readFileSync(path, utf8)); }
pkg.scripts = pkg.scripts || {};
pkg.scripts.dev = bash
