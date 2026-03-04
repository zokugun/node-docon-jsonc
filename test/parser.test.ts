import path from 'node:path';
import process from 'node:process';
import fse from '@zokugun/fs-extra-plus/async';
import { isRecord } from '@zokugun/is-it-type';
import { globby } from 'globby';
import { expect, it } from 'vitest';
import { jsoncToDocon, type ParseOptions } from '../src/index.js';
import { parseWithSentinel, stringifyWithSentinel } from './utils/sentinel.js';

const CWD = path.join('.', 'test', 'fixtures');
const DEBUG = process.env.DEBUG === '1' || process.env.DEBUG === 'true' || process.env.DEBUG === 'on';

const okFiles = await globby('**/ok/*.input.json', { cwd: CWD, absolute: true });
for(const file of okFiles) {
	const name = path.basename(file, '.input.json');

	it(`parser - ok - ${name}`, async () => {
		const content = await fse.readFile(file, 'utf8');
		expect(content.fails).to.be.false;

		let options: ParseOptions = {};

		const filePath = file.replace('.input.json', '.options.json');
		const exists = await fse.isExisting(filePath);
		if(exists) {
			const result = await fse.readJSON(filePath);
			expect(result.fails).to.be.false;

			if(isRecord(result.value) && 'parser' in result.value && isRecord(result.value.parser)) {
				options = result.value.parser;
			}
		}

		const actual = jsoncToDocon(content.value!, options);
		if(DEBUG && actual.fails) {
			console.log(actual.error);
		}

		const expectedData = await fse.readFile(file.replace('.input.json', '.document.json'), 'utf8');
		if(DEBUG && expectedData.fails) {
			console.log(stringifyWithSentinel(actual.value, '\t'));
		}

		expect(expectedData.fails).to.be.false;

		const expected = parseWithSentinel(expectedData.value!);
		if(DEBUG && (expected.fails || JSON.stringify(actual.value) !== JSON.stringify(expected.value))) {
			console.log(stringifyWithSentinel(actual.value, '\t'));
		}

		expect(expected.fails).to.be.false;

		expect(actual.fails).to.be.false;
		expect(actual.value).to.eql(expected.value);
	});
}
