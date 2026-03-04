import { type CstToken, type Node } from '@zokugun/docon-document';
import { type DResult, ok } from '@zokugun/xtry';
import { type ParserState } from '../state.js';
import { parseTrailing } from './parse-trailing.js';
import { toTrivias } from './to-trivias.js';

export function parseEdges<T extends Node>(leadingTokens: CstToken[] | null, parseNode: () => DResult<T>, state: ParserState): DResult<T> { // {{{
	const result = parseNode();
	if(result.fails) {
		return result;
	}

	const node = result.value;
	const leading = toTrivias(leadingTokens, null, state);

	if(leading) {
		node.leading = leading;
		node.range.start = leading[0].range.start;
	}

	const trailing = parseTrailing(node, state);
	if(trailing.fails) {
		return trailing;
	}

	return ok(node);
} // }}}
