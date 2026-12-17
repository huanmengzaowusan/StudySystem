import globals from 'globals';

export default [
  { ignores: ['node_modules/**', 'coverage/**', 'client.js', '.workbuddy/**'] },
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      // 先拦住"变量名打错 / 忘 import"这类硬伤；风格类规则只保留能查错的几条。
      'no-undef': 'error',
      'no-redeclare': 'error',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-const-assign': 'error',
      'no-func-assign': 'error',
      // 未使用变量保持 warn：有些是平台差异留下的参数或暂时保留的分支。
      'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }],
      // 允许 `== null` 这种同时排除 null / undefined 的惯用写法，其余必须严格比较。
      eqeqeq: ['error', 'smart'],
      'no-shadow': 'error',
      'prefer-const': 'error',
    },
  },
  {
    // 浏览器端源码：由 esbuild 打包成根目录 client.js（构建产物，见 tools/build-client.mjs）。
    // React 走 import；各科目 / 模块面板会有意复用 React / h / accentStyle 等名字，属于命名空间用法。
    files: ['client/**/*.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      'no-shadow': 'off',
    },
  },
];
