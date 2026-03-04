import { type CstToken, type ObjectNode } from '@zokugun/docon-document';
import { type DResult, err, ok } from '@zokugun/xtry';
import { commit, lookup, type ParserState } from '../state.js';
import { parseObjectGroup } from './parse-object-group.js';

export function parseObject(firstToken: CstToken, state: ParserState): DResult<ObjectNode> { // {{{
	commit(state);

	const objectNode: ObjectNode = {
		kind: 'object',
		groups: [],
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
		else if(kind === 'punctuation' && text === '}') {
			break;
		}
		else {
			const group = parseObjectGroup(objectNode, state);
			if(group.fails) {
				return group;
			}
		}
	}

	if(token.value.kind !== 'punctuation' || token.value.text !== '}') {
		return err(`Unexpected unprocessed token '${token.value.text}'`);
	}

	commit(state);

	objectNode.range.end = token.value.end;

	return ok(objectNode);
} // }}}
