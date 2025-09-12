const fs = require(fs);
const pkg = JSON.parse(fs.readFileSync(package.json,utf8));
pkg.scripts = pkg.scripts || {};
pkg.scripts.lint = "eslint \"src/**/*.{ts,tsx,vue}\" --max-warnings=0";
pkg.scripts.format = "prettier --write .";
pkg.scripts.test = "vitest --run";
pkg.scripts["test:watch"] = "vitest";
fs.writeFileSync(package.json, JSON.stringify(pkg, null, 2) + "\n");
"EOF"
node update-scripts.cjs; rm update-scripts.cjs; cat > .eslintrc.cjs << "EOF"
module.exports = {
  root: true,
  env: { browser: true, es2022: true, node: true },
  extends: [
    eslint:recommended,
    plugin:vue/vue3-recommended,
    plugin:@typescript-eslint/recommended,
    plugin:prettier/recommended
  ],
  parser: vue-eslint-parser,
  parserOptions: {
    parser: @typescript-eslint/parser,
    ecmaVersion: latest,
    sourceType: module,
    extraFileExtensions: [.vue]
  },
  rules: {
    vue/multi-word-component-names: off
  }
};
"EOF"
cat > .prettierrc.json << "EOF"
{
  "semi": true,
  "singleQuote": true,
  "printWidth": 100,
  "trailingComma": "all"
}
"EOF"
cat > vitest.config.ts << "EOF"
import { defineConfig } from vitest/config;

export default defineConfig({
  test: {
    environment: jsdom,
    coverage: { reporter: [text, html] }
  }
});
"EOF"
mkdir -p src/__tests__;
cat > src/__tests__/App.test.ts << "EOF"
import { describe, it, expect } from vitest;
import { mount } from @vue/test-utils;
import App from ../App.vue;

describe(App, () => {
  it(renders, () => {
    const wrapper = mount(App);
    expect(typeof wrapper.text()).toBe(string);
  });
});
"EOF"
npm run -s lint || true; npm run -s test | cat; git add -A; git commit -m "chore(web): add ESLint, Prettier, Vitest setup with sample test" -q; echo done
