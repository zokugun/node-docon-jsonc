#!/usr/bin/env node

import path from 'node:path';
import url from 'node:url';
import { jsoncToDocon } from '@zokugun/docon-jsonc';
import fse from '@zokugun/fs-extra-plus/async';
import { type AsyncDResult, err, ok, stringifyError } from '@zokugun/xtry';
import fg from 'fast-glob';
import { parseToValue as parseJsoncMorph } from 'jsonc-morph';
import { parse as parseJsoncParser } from 'jsonc-parser';
import { Bench } from 'tinybench';
import { parse_jsonc as parseYyjj } from 'yyjj';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

async function runFile(file: string): AsyncDResult<Bench> {
	const content = await fse.readFile(file, 'utf8');
	if(content.fails) {
		return err(stringifyError(content.error));
	}

	const name = path.basename(file, '.json');
	const bench = new Bench({ name, time: 1000 });

	bench
		.add('docon', async () => {
			jsoncToDocon(content.value);
		})
		.add('docon - no-trivias', async () => {
			jsoncToDocon(content.value, { commentsAndWhitespaces: 'ignore' });
		})
		.add('jsonc-parser', async () => {
			parseJsoncParser(content.value);
		})
		.add('jsonc-morph', async () => {
			parseJsoncMorph(content.value);
		})
		.add('yyjj', async () => {
			parseYyjj(content.value);
		});

	await bench.run();

	return ok(bench);
}

async function run() {
	const files = await fg.glob('*.json', {
		cwd: path.join(__dirname, 'samples'),
		absolute: true,
	});

	for(const file of files) {
		const result = await runFile(file);

		if(result.fails) {
			console.log(`${path.basename(file, '.json')}: ${result.error}`);
		}
		else {
			console.log(result.value.name);
			console.table(result.value.table());
		}
	}
}

await run();
