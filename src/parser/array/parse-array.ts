import { type CstToken, type ArrayNode } from '@zokugun/docon-document';
import { type DResult, err, ok } from '@zokugun/xtry';
import { commit, lookup, type ParserState } from '../state.js';
import { parseArrayGroup } from './parse-array-group.js';

export function parseArray(firstToken: CstToken, state: ParserState): DResult<ArrayNode> { // {{{
	commit(state);

	const arrayNode: ArrayNode = {
		kind: 'array',
		groups: [],
		length: 0,
		range: { start: firstToken.start, end: 0 },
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
		else if(kind === 'punctuation' && text === ']') {
			break;
		}
		else {
			const group = parseArrayGroup(arrayNode, state);
			if(group.fails) {
				return group;
			}
		}
	}

	if(token.value.kind !== 'punctuation' || token.value.text !== ']') {
		return err(`Unexpected unprocessed token '${token.value.text}'`);
	}

	commit(state);

	arrayNode.range.end = token.value.end;

	return ok(arrayNode);
} // }}}
