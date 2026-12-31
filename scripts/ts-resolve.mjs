// Lets `node --test` load a source file that imports its neighbour without an extension
// (`from './timezone'`), as the bundler and tsc do. Use: node --import ./scripts/ts-resolve.mjs --test ...
// https://nodejs.org/api/module.html#moduleregisterhooksoptions
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

registerHooks({
  resolve(specifier, context, next) {
    if (/^\.\.?\//.test(specifier) && !/\.\w+$/.test(specifier) && context.parentURL?.startsWith('file:')) {
      const url = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(fileURLToPath(url))) return next(url.href, context);
    }
    return next(specifier, context);
  },
});
