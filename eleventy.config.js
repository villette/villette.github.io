import { EleventyI18nPlugin } from '@11ty/eleventy';
import { readdirSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import * as sass from 'sass';
import { build } from 'esbuild';

export default async function (eleventyConfig) {
  eleventyConfig.setServerOptions({
    port: 8000,
  });

  eleventyConfig.addPlugin(EleventyI18nPlugin, {
    defaultLanguage: 'en',
  });

  eleventyConfig.addTemplateFormats('scss');
  eleventyConfig.addExtension('scss', {
    compile: async function (inputContent, inputPath) {
      let parsed = path.parse(inputPath);

      // Don’t compile file names that start with an underscore
      if (parsed.name.startsWith('_')) {
        return;
      }

      let { css, sourceMap, loadedUrls } = sass.compileString(inputContent, {
        loadPaths: ['./node_modules', parsed.dir || '.'],
        url: pathToFileURL(path.resolve(inputPath)),
        sourceMap: process.env.NODE_ENVIRONMENT != 'production',
        sourceMapIncludeSources: true,
        style: 'compressed',
      });

      // Map dependencies for incremental builds
      this.addDependencies(inputPath, loadedUrls);

      return async (data) => {
        if (!sourceMap) {
          return css;
        }

        const outputPath = data.page.outputPath;
        const mapPath = `${outputPath}.map`;
        const mapName = path.basename(mapPath);

        sourceMap.file = path.basename(outputPath);

        // Make source paths relative to the map so DevTools shows readable paths
        sourceMap.sources = sourceMap.sources.map((src) =>
          src.startsWith('file:')
            ? path.relative(path.dirname(mapPath), fileURLToPath(src))
            : src
        );

        await mkdir(path.dirname(mapPath), { recursive: true });
        await writeFile(mapPath, JSON.stringify(sourceMap));

        return `${css}\n/*# sourceMappingURL=${mapName} */`;
      };
    },

    compileOptions: {
      permalink: () => {
        return (data) => {
          return data.page.filePathStem.replace(/^\/_sass\//, '/css/') + '.css';
        };
      },
    },
  });

  readdirSync('./public').forEach((file) => {
    eleventyConfig.addPassthroughCopy({ [`public/${file}`]: file });
  });

  eleventyConfig.on('afterBuild', () => {
    return build({
      entryPoints: ['src/_js/language.js', 'src/_js/script.js'],
      outdir: 'dist/js',
      bundle: true,
      minify: true,
      sourcemap: process.env.NODE_ENVIRONMENT != 'production',
    });
  });
  eleventyConfig.addWatchTarget('./src/_js/');

  return {
    dir: {
      input: 'src',
      output: 'dist',
      includes: '_includes',
      layouts: '_layouts',
    },
  };
};
