import globals from 'globals';

export default [
  { ignores: ['node_modules/**', 'coverage/**'] },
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
    // 浏览器端单文件：由 DSH 模块加载器注入，require 来自工厂参数；
    // 不做 import/export，按 script 解析。
    files: ['client.js'],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'script',
      globals: { ...globals.browser, require: 'readonly' },
    },
    rules: {
      // 各科目 / 模块面板 IIFE 会有意复用 React / h 等名字，属于单文件内的命名空间。
      'no-shadow': 'off',
    },
  },
];
