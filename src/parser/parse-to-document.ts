import { type CstToken, type Document, type Node, type Trivia } from '@zokugun/docon-document';
import { type DResult, err, ok } from '@zokugun/xtry';
import { lexer } from '../lexer.js';
import { parseArray } from './array/parse-array.js';
import { detectIndent } from './dectection.js';
import { parseScalar } from './node/parse-scalar.js';
import { parseObject } from './object/parse-object.js';
import { type ParseOptions, resolveLeadingSeparator, resolveLexerOption, resolveTrailingSeparator } from './options.js';
import { commit, lookup, type ParserState } from './state.js';
import { isTrivia } from './trivia/is-trivia.js';
import { parseEdges } from './trivia/parse-edges.js';
import { toTrivias } from './trivia/to-trivias.js';
import { gcd } from './utils/gcd.js';

export function parseToDocument(source: string, options?: ParseOptions): DResult<Document> { // {{{
	const analyseAll = resolveLexerOption(options);

	const state: ParserState = {
		tokens: [],
		index: 0,
		iterator: lexer(source, analyseAll),
		done: false,
		sourceLength: source.length,
		leadingOnNewLine: resolveLeadingSeparator(options),
		trailingOnNewLine: resolveTrailingSeparator(options),
	};

	if(options?.detectIndentAndNewline) {
		state.detect = {
			indent: 'none',
			indentations: new Set(),
			newline: 'none',
		};
	}

	let leading: Trivia[] | undefined;
	let token: DResult<CstToken>;
	let root: Node | undefined;
	let tokens: CstToken[] = [];
	let eof = false;
	let newline = false;
	let onlyNL = true;

	// eslint-disable-next-line no-constant-condition
	while(true) {
		if((token = lookup(state)).fails) {
			return token;
		}

		const { kind, text } = token.value;

		if(kind === 'comment') {
			tokens.push(token.value);

			commit(state);

			newline = false;
			onlyNL = false;
		}
		else if(kind === 'eof') {
			eof = true;
			break;
		}
		else if(kind === 'indent') {
			if(state.detect) {
				detectIndent(token.value, state.detect);
			}

			tokens.push(token.value);

			onlyNL = false;

			commit(state);
		}
		else if(kind === 'newline') {
			tokens.push(token.value);

			commit(state);

			if(newline) {
				leading = toTrivias(tokens, leading, state);

				tokens = [];
				newline = false;
				onlyNL = true;
			}
			else {
				newline = true;
			}
		}
		else if(kind === 'punctuation') {
			if(text === '[') {
				if(onlyNL) {
					leading = toTrivias(tokens, leading, state);
				}

				// eslint-disable-next-line @typescript-eslint/no-loop-func
				const result = parseEdges(onlyNL ? null : tokens, () => parseArray(token.value!, state), state);
				if(result.fails) {
					return result;
				}

				root = result.value;

				break;
			}
			else if(text === '{') {
				if(onlyNL) {
					leading = toTrivias(tokens, leading, state);
				}

				// eslint-disable-next-line @typescript-eslint/no-loop-func
				const result = parseEdges(onlyNL ? null : tokens, () => parseObject(token.value!, state), state);
				if(result.fails) {
					return result;
				}

				root = result.value;

				break;
			}
			else {
				return err(`Unsupported punctuation "${token.value.text}"`);
			}
		}
		else if(kind === 'whitespace') {
			tokens.push(token.value);

			onlyNL = false;

			commit(state);
		}
		else {
			if(onlyNL) {
				leading = toTrivias(tokens, leading, state);
			}

			// eslint-disable-next-line @typescript-eslint/no-loop-func
			const result = parseEdges(onlyNL ? null : tokens, () => parseScalar(token.value!, state), state);
			if(result.fails) {
				return result;
			}

			root = result.value;

			break;
		}
	}

	if(!root) {
		return err('Unexpected');
	}

	tokens = [];

	if(!eof) {
		// eslint-disable-next-line no-constant-condition
		while(true) {
			const token = lookup(state);
			if(token.fails) {
				return token;
			}

			if(token.value.kind === 'eof') {
				eof = true;
				break;
			}

			if(isTrivia(token.value)) {
				tokens.push(token.value);

				commit(state);
			}
			else {
				break;
			}
		}
	}

	if((token = lookup(state)).fails) {
		return token;
	}

	if(token.value.kind !== 'eof') {
		return err(`Unexpected unprocessed token '${token.value.text}'`);
	}

	const document: Document = {
		dialect: 'jsonc',
		root,
	};

	if(analyseAll) {
		if(leading && leading.length > 0) {
			document.leading = leading;
		}

		if(tokens.length > 0) {
			document.trailing = toTrivias(tokens, null, state);
		}
	}
	else {
		document.trivias = false;
	}

	if(state.detect) {
		const { indent, indentations, newline } = state.detect;

		if(newline === '\n') {
			document.newline = 'lf';
		}
		else if(newline === '\r') {
			document.newline = 'cr';
		}
		else if(newline === '\r\n') {
			document.newline = 'crlf';
		}
		else {
			document.newline = newline;
		}

		if(indent === ' ') {
			const sorted = [...indentations].sort((a, b) => a - b);

			const diffs: number[] = [];
			for(let i = 1; i < sorted.length; i++) {
				const d = sorted[i] - sorted[i - 1];
				if(d > 0) {
					diffs.push(d);
				}
			}

			let indent = sorted[0];

			if(diffs.length > 0) {
				indent = diffs.shift()!;

				for(const value of diffs) {
					indent = gcd(indent, value);
				}
			}

			if(!indent || indent === 0) {
				indent = sorted[0];
			}

			document.indent = indent;
		}
		else if(indent === '\t') {
			document.indent = 'tab';
		}
		else {
			document.indent = indent;
		}
	}

	return ok(document);
} // }}}
