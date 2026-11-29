import { parseForESLint } from '@typescript-eslint/parser';
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { sys } from 'typescript';
import { execFileSync } from 'node:child_process';
import { execPath } from 'node:process';

test('the compiled VDXF prefix initializes without a global Buffer', () => {
  execFileSync(
    execPath,
    [
      '-e',
      `delete globalThis.Buffer;
       const { VERUS_DATA_SIGNATURE_PREFIX } = require(require('node:process').argv[1]);
       require('node:assert/strict').equal(
         VERUS_DATA_SIGNATURE_PREFIX.toString('hex'),
         '135665727573207369676e656420646174613a0a'
       );`,
      require.resolve('../../dist/constants/vdxf'),
    ],
    { stdio: 'inherit' }
  );
});

test('source files bind Buffer and process explicitly', () => {
  const src = join(__dirname, '..');
  const unbound: string[] = [];
  for (const file of sys.readDirectory(src, ['.ts', '.tsx', '.js', '.jsx'])) {
    const { scopeManager } = parseForESLint(readFileSync(file, 'utf8'), {
      filePath: file,
      sourceType: 'module',
      range: true,
      loc: true,
      lib: [],
    });
    for (const { identifier } of scopeManager.globalScope.through) {
      if (identifier.name === 'Buffer' || identifier.name === 'process') {
        unbound.push(`${relative(src, file)}:${identifier.loc.start.line} ${identifier.name}`);
      }
    }
  }
  expect(unbound).toEqual([]);
});
