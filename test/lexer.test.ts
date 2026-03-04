import path from 'node:path';
import process from 'node:process';
import { type CstToken } from '@zokugun/docon-document';
import fse from '@zokugun/fs-extra-plus/async';
import { globby } from 'globby';
import { expect, it } from 'vitest';
import { lexer } from '../src/lexer.js';

const CWD = path.join('.', 'test', 'fixtures');
const DEBUG = process.env.DEBUG === '1' || process.env.DEBUG === 'true' || process.env.DEBUG === 'on';

const okFiles = await globby('**/ok/*.lexer.json', { cwd: CWD, absolute: true });
for(const file of okFiles) {
	const name = path.basename(file, '.lexer.json');

	it(`lexer - ok - ${name}`, async () => {
		const content = await fse.readFile(file.replace('.lexer.json', '.input.json'), 'utf8');
		expect(content.fails).to.be.false;

		const iterator = lexer(content.value!, true);
		const actual: CstToken[] = [];

		for(const token of iterator) {
			expect(token.fails).to.be.false;

			actual.push(token.value!);
		}

		const expected = await fse.readJSON(file);

		if(DEBUG && (expected.fails || JSON.stringify(actual) !== JSON.stringify(expected.value))) {
			console.log(JSON.stringify(actual, null, '\t'));
		}

		expect(expected.fails).to.be.false;

		expect(actual).to.eql(expected.value);
	});
}

const errFiles = await globby('**/lexerr/*.json', { cwd: CWD, absolute: true });
for(const file of errFiles) {
	const name = path.basename(file, '.json');

	it(`lexer - err - ${name.slice(7)}`, async () => {
		const content = await fse.readFile(file, 'utf8');
		expect(content.fails).to.be.false;

		const iterator = lexer(content.value!, true);

		const expected = await fse.readFile(file.replace('.json', '.error'), 'utf8');
		expect(expected.fails).to.be.false;

		let errored = false;

		for(const token of iterator) {
			if(token.fails) {
				if(DEBUG && token.error !== expected.value) {
					console.log(token.error);
				}

				expect(token.error).to.eql(expected.value);

				errored = true;
			}
		}

		expect(errored).to.be.true;
	});
}

it('lexer - handles CRLF as a newline token', () => {
	const tokens = [...lexer('\r\n', true)];

	expect(tokens).to.have.length(2);
	expect(tokens[0].fails).to.be.false;
	expect(tokens[0].value!.kind).to.eql('newline');
	expect(tokens[0].value!.text).to.eql('\r\n');
	expect(tokens[1].fails).to.be.false;
	expect(tokens[1].value!.kind).to.eql('eof');
});

it('lexer - handles a standalone CR as a newline token', () => {
	const tokens = [...lexer('\r', true)];

	expect(tokens).to.have.length(2);
	expect(tokens[0].fails).to.be.false;
	expect(tokens[0].value!.kind).to.eql('newline');
	expect(tokens[0].value!.text).to.eql('\r');
	expect(tokens[1].fails).to.be.false;
	expect(tokens[1].value!.kind).to.eql('eof');
});
