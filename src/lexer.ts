import { type CstToken, type CstTokenKind } from '@zokugun/docon-document';
import { type DResult, err, ok, parseJSON, stringifyError } from '@zokugun/xtry';

const PUNCTUATIONS = new Set(['{', '}', '[', ']', ':', ',']);

export function * lexer(source: string, analyseAll: boolean): Generator<DResult<CstToken>, void, undefined> { // {{{
	let index = 0;
	let newline = true;

	while(index < source.length) {
		const start = index;
		const character = source[index];

		if(isWhitespace(character)) {
			index += 1;
			while(index < source.length && isWhitespace(source[index])) {
				index += 1;
			}

			if(analyseAll) {
				yield ok({
					kind: newline ? 'indent' : 'whitespace',
					text: source.slice(start, index),
					start,
					end: index,
				});

				newline = false;
			}
		}
		else if(character === '\n' || character === '\r') {
			if(character === '\r' && source[index + 1] === '\n') {
				index += 2;
			}
			else {
				index += 1;
			}

			if(analyseAll) {
				yield ok({
					kind: 'newline',
					text: source.slice(start, index),
					start,
					end: index,
				});

				newline = true;
			}
		}
		else if(character === '/' && source[index + 1] === '/') {
			index = readLineComment(source, start);

			if(analyseAll) {
				yield ok({
					kind: 'comment',
					text: source.slice(start, index),
					start,
					end: index,
				});

				newline = false;
			}
		}
		else if(character === '/' && source[index + 1] === '*') {
			const result = readBlockComment(source, start);

			if(result.fails) {
				yield result;
				return;
			}

			index = result.value;

			if(analyseAll) {
				yield ok({
					kind: 'comment',
					text: source.slice(start, index),
					start,
					end: index,
				});

				newline = false;
			}
		}
		else if(PUNCTUATIONS.has(character)) {
			index += 1;

			yield ok({
				kind: 'punctuation',
				text: character,
				start,
				end: index,
			});

			newline = false;
		}
		else if(character === '"') {
			const result = readString(source, start);

			if(result.fails) {
				yield result;
				return;
			}
			else {
				index = result.value;

				const text = parseJSON(source.slice(start, index));
				if(text.fails) {
					yield err(stringifyError(text.fails));
					return;
				}

				yield ok({
					kind: 'string',
					text: text.value as string,
					start,
					end: index,
				});
			}

			newline = false;
		}
		else if(character === '-' || isDigit(character)) {
			const result = readNumber(source, start);

			if(result.fails) {
				yield result;
				return;
			}
			else {
				index = result.value;

				yield ok({
					kind: 'number',
					text: source.slice(start, index),
					start,
					end: index,
				});
			}

			newline = false;
		}
		else if(isIdentifierStart(character)) {
			index = readIdentifier(source, start);

			const text = source.slice(start, index);
			let kind: CstTokenKind = 'identifier';

			if(text === 'true' || text === 'false') {
				kind = 'boolean';
			}
			else if(text === 'null') {
				kind = 'null';
			}

			yield ok({
				kind,
				text,
				start,
				end: index,
			});

			newline = false;
		}
		else {
			yield err(`Unexpected token '${character}' at ${index}`);
			return;
		}
	}

	yield ok({
		kind: 'eof',
		text: '',
		start: source.length,
		end: source.length,
	});
} // }}}

function isDigit(character: string): boolean { // {{{
	return character >= '0' && character <= '9';
} // }}}

function isIdentifierPart(character: string): boolean { // {{{
	return isIdentifierStart(character) || isDigit(character);
} // }}}

function isIdentifierStart(character: string): boolean { // {{{
	return (character >= 'a' && character <= 'z') || (character >= 'A' && character <= 'Z') || character === '_';
} // }}}

function isWhitespace(character: string): boolean { // {{{
	return character === ' ' || character === '\t';
} // }}}

function readBlockComment(source: string, start: number): DResult<number> { // {{{
	let index = start + 2;

	while(index < source.length - 1) {
		if(source[index] === '*' && source[index + 1] === '/') {
			return ok(index + 2);
		}

		index += 1;
	}

	return err(`Unterminated block comment starting at ${start}`);
} // }}}

function readIdentifier(source: string, start: number): number { // {{{
	let index = start + 1;

	while(index < source.length && isIdentifierPart(source[index])) {
		index += 1;
	}

	return index;
} // }}}

function readLineComment(source: string, start: number): number { // {{{
	let index = start + 2;

	while(index < source.length && source[index] !== '\n' && source[index] !== '\r') {
		index += 1;
	}

	return index;
} // }}}

function readNumber(source: string, start: number): DResult<number> { // {{{
	let index = start;

	if(source[index] === '-') {
		index += 1;
	}

	if(source[index] === '0') {
		index += 1;
	}
	else {
		if(!isDigit(source[index])) {
			return err(`Invalid number at ${start}`);
		}

		while(index < source.length && isDigit(source[index])) {
			index += 1;
		}
	}

	if(source[index] === '.') {
		index += 1;

		if(!isDigit(source[index])) {
			return err(`Invalid number at ${start}`);
		}

		while(index < source.length && isDigit(source[index])) {
			index += 1;
		}
	}

	if(source[index] === 'e' || source[index] === 'E') {
		index += 1;

		if(source[index] === '+' || source[index] === '-') {
			index += 1;
		}

		if(!isDigit(source[index])) {
			return err(`Invalid number exponent at ${start}`);
		}

		while(index < source.length && isDigit(source[index])) {
			index += 1;
		}
	}

	return ok(index);
} // }}}

function readString(source: string, start: number): DResult<number> { // {{{
	let index = start + 1;

	while(index < source.length) {
		const character = source[index];

		if(character === '\\') {
			index += 2;
			continue;
		}

		if(character === '"') {
			return ok(index + 1);
		}

		index += 1;
	}

	return err(`Unterminated string starting at ${start}`);
} // }}}
