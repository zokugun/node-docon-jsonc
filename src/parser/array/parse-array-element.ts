import { type CstToken, type ArrayElement } from '@zokugun/docon-document';
import { type DResult, OK } from '@zokugun/xtry';
import { parseNode } from '../node/parse-node.js';
import { type ParserState } from '../state.js';
import { toElementLeading } from '../trivia/to-element-leading.js';
import { toTrivias } from '../trivia/to-trivias.js';
import { parseArraySeparator } from './parse-array-separator.js';
import { type ArrayContext } from './types.js';

export function parseArrayElement(token: CstToken, context: ArrayContext, state: ParserState): DResult { // {{{
	const leading = toElementLeading(context, state);

	const value = parseNode(token, state);
	if(value.fails) {
		return value;
	}

	const separator = parseArraySeparator(state);
	if(separator.fails) {
		return separator;
	}

	const element: ArrayElement = {
		empty: false,
		value: value.value,
		range: {
			start: token.start,
			end: value.value.range.end,
		},
	};

	if(leading) {
		element.leading = leading;
		element.range.start = leading[0].range.start;
	}

	if(separator.value.leading.length > 0) {
		element.separator = toTrivias(separator.value.leading, null, state);
	}

	context.group.elements.push(element);
	context.array.length += 1;

	if(context.adding) {
		context.array.groups.push(context.group);

		context.adding = false;
	}

	context.element = element;
	context.commaToken = separator.value.commaToken;
	context.tokens = [];
	context.newline = false;
	context.onlyNL = true;

	return OK;
} // }}}
