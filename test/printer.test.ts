import path from 'node:path';
import process from 'node:process';
import fse from '@zokugun/fs-extra-plus/async';
import { isRecord } from '@zokugun/is-it-type';
import { globby } from 'globby';
import { expect, it } from 'vitest';
import { doconToJsonc, type Document, type PrintOptions } from '../src/index.js';
import { parseWithSentinel } from './utils/sentinel.js';

const CWD = path.join('.', 'test', 'fixtures');
const DEBUG = process.env.DEBUG === '1' || process.env.DEBUG === 'true' || process.env.DEBUG === 'on';

const okFiles = await globby('**/ok/*.document.json', { cwd: CWD, absolute: true });
for(const file of okFiles) {
	const name = path.basename(file, '.document.json');

	it(`printer - ok - ${name}`, async () => {
		const contentData = await fse.readFile(file, 'utf8');
		expect(contentData.fails).to.be.false;

		let options: PrintOptions = {};

		let filePath = file.replace('.document.json', '.options.json');
		let exists = await fse.isExisting(filePath);
		if(exists) {
			const result = await fse.readJSON(filePath);
			expect(result.fails).to.be.false;

			if(isRecord(result.value) && 'printer' in result.value && isRecord(result.value.printer)) {
				options = result.value.printer;
			}
		}

		const content = parseWithSentinel(contentData.value!);
		expect(content.fails).to.be.false;

		const actual = doconToJsonc(content.value as Document, options);
		if(DEBUG && actual.fails) {
			console.log(actual.error);
		}

		filePath = file.replace('.document.json', '.output.json');
		exists = await fse.isExisting(filePath);
		if(!exists) {
			filePath = file.replace('.document.json', '.input.json');
		}

		const expected = await fse.readFile(filePath, 'utf8');
		if(DEBUG && (expected.fails || actual.value !== expected.value)) {
			console.log(actual.value);
		}

		expect(expected.fails).to.be.false;

		expect(actual.fails).to.be.false;
		expect(actual.value).to.eql(expected.value);
	});
}
