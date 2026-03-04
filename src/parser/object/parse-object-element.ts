import { type CstToken, type ObjectElement } from '@zokugun/docon-document';
import { type DResult, OK } from '@zokugun/xtry';
import { parseNode } from '../node/parse-node.js';
import { commit, type ParserState, peek } from '../state.js';
import { toElementLeading } from '../trivia/to-element-leading.js';
import { toTrivias } from '../trivia/to-trivias.js';
import { parseObjectSeparator } from './parse-object-separator.js';
import { parseObjectTerminator } from './parse-object-terminator.js';
import { type ObjectContext } from './types.js';

export function parseObjectElement(token: CstToken, context: ObjectContext, state: ParserState): DResult { // {{{
	const leading = toElementLeading(context, state);

	commit(state);

	const separator = parseObjectSeparator(state);
	if(separator.fails) {
		return separator;
	}

	const result = peek(state);

	const value = parseNode(result.value, state);
	if(value.fails) {
		return value;
	}

	const terminator = parseObjectTerminator(state);
	if(terminator.fails) {
		return terminator;
	}

	const element: ObjectElement = {
		key: token.text,
		value: value.value,
		terminated: terminator.value.terminated,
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
		element.separatorLeading = toTrivias(separator.value.leading, null, state);
	}

	if(separator.value.trailing.length > 0) {
		element.separatorTrailing = toTrivias(separator.value.trailing, null, state);
	}

	if(terminator.value.terminated) {
		if(terminator.value.terminators.length > 0) {
			element.terminator = toTrivias(terminator.value.terminators, null, state);
		}
	}
	else {
		if(terminator.value.elements.length > 0) {
			element.trailing = toTrivias(terminator.value.elements, null, state);
		}

		if(terminator.value.groups.length > 0) {
			context.group.trailing = toTrivias(terminator.value.groups, null, state);
		}
	}

	context.group.elements.push(element);

	if(context.adding) {
		context.object.groups.push(context.group);

		context.adding = false;
	}

	context.element = element;
	context.tokens = [];
	context.newline = false;
	context.onlyNL = true;

	return OK;
} // }}}
