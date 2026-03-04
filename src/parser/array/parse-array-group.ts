import { type CstToken, type ArrayNode, type ArrayElement } from '@zokugun/docon-document';
import { type DResult, err, OK } from '@zokugun/xtry';
import { type Dectection, detectIndent } from '../dectection.js';
import { commit, lookup, type ParserState } from '../state.js';
import { toElementLeading } from '../trivia/to-element-leading.js';
import { toTrivias } from '../trivia/to-trivias.js';
import { parseArrayElement } from './parse-array-element.js';
import { type ArrayContext } from './types.js';

export function parseArrayGroup(array: ArrayNode, state: ParserState): DResult { // {{{
	const context: ArrayContext = {
		array,
		group: {
			elements: [],
		},
		tokens: [],
		newline: state.leadingOnNewLine,
		onlyNL: true,
		adding: true,
	};
	let token: DResult<CstToken>;

	// eslint-disable-next-line no-constant-condition
	while(true) {
		if((token = lookup(state)).fails) {
			return token;
		}

		const { kind, text } = token.value;

		if(kind === 'eof') {
			return err('Unexpected EOF');
		}
		else if(kind === 'comment') {
			commit(state);

			context.tokens.push(token.value);

			context.newline = state.leadingOnNewLine;
			context.onlyNL = false;
		}
		else if(kind === 'indent') {
			if(state.detect) {
				detectIndent(token.value, state.detect);
			}

			context.tokens.push(token.value);

			context.onlyNL = false;

			commit(state);
		}
		else if(kind === 'newline') {
			commit(state);

			if(context.element) {
				context.tokens.push(token.value);

				if(context.newline || state.trailingOnNewLine) {
					context.element.trailing = toTrivias(context.tokens, context.element.trailing, state);
					context.element.range.end = context.element.trailing!.at(-1)!.range.end;

					context.element = undefined;
					context.tokens = [];
					context.newline = state.leadingOnNewLine;
					context.onlyNL = true;
				}
				else {
					context.newline = !state.trailingOnNewLine;
				}
			}
			else if(context.group.elements.length > 0) {
				if(context.newline) {
					if(context.tokens.length > 0) {
						context.group.trailing = toTrivias(context.tokens, context.group.trailing, state);
					}

					context.group = {
						elements: [],
					};
					context.element = undefined;
					context.tokens = [token.value];
					context.newline = state.leadingOnNewLine;
					context.onlyNL = true;
					context.adding = true;
				}
				else {
					context.tokens.push(token.value);
					context.newline = true;
				}
			}
			else {
				context.tokens.push(token.value);

				if(context.newline) {
					context.group.leading = toTrivias(context.tokens, context.group.leading, state);

					context.tokens = [];
					context.newline = state.leadingOnNewLine;
					context.onlyNL = true;
				}
				else {
					context.newline = true;
				}
			}

			if(state.detect && token.value.text !== state.detect.newline) {
				if(state.detect.newline === 'none') {
					state.detect.newline = token.value.text as Dectection['newline'];
				}
				else {
					state.detect.newline = 'mixed';
				}
			}
		}
		else if(kind === 'punctuation') {
			if(text === ']') {
				if(context.commaToken) {
					const element: ArrayElement = {
						empty: true,
						range: {
							start: context.commaToken.end,
							end: context.commaToken.end,
						},
					};

					context.group.elements.push(element);
					context.array.length += 1;

					context.commaToken = undefined;
				}

				const trailing = toTrivias(context.tokens, null, state);

				if(trailing) {
					context.group.trailing = trailing;
				}

				break;
			}
			else if(text === ',') {
				commit(state);

				const leading = toElementLeading(context, state);

				const element: ArrayElement = {
					empty: true,
					range: {
						start: token.value.end,
						end: token.value.end,
					},
				};

				if(leading) {
					element.leading = leading;
					element.range.start = leading[0].range.start;
				}

				context.group.elements.push(element);
				context.array.length += 1;
			}
			else {
				const result = parseArrayElement(token.value, context, state);
				if(result.fails) {
					return result;
				}

				context.newline = state.leadingOnNewLine;
				context.onlyNL = false;
			}
		}
		else if(kind === 'whitespace') {
			context.tokens.push(token.value);

			context.onlyNL = false;

			commit(state);
		}
		else {
			const result = parseArrayElement(token.value, context, state);
			if(result.fails) {
				return result;
			}

			context.newline = state.leadingOnNewLine;
			context.onlyNL = false;
		}
	}

	if(context.adding) {
		context.array.groups.push(context.group);
	}

	return OK;
} // }}}
