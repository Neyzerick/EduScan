import next from '@next/eslint-plugin-next';
import ts from 'typescript-eslint';
export default [
  {
    ignores: [
      '**/.next/**',
      '**/dist/**',
      '**/generated/**',
      '**/next-env.d.ts',
    ],
  },
  ...ts.configs.recommended.map((config) => ({
    ...config,
    files: ['apps/**/*.{ts,tsx}'],
  })),
  {
    files: ['apps/web/**/*.{ts,tsx,mjs}'],
    plugins: { '@next/next': next },
    rules: {
      ...next.configs.recommended.rules,
      ...next.configs['core-web-vitals'].rules,
    },
    settings: { next: { rootDir: 'apps/web/' } },
  },
];
