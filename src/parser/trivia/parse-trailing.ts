import { createNewLineTrivia, createWhitespaceTrivia, type CstToken, type Node } from '@zokugun/docon-document';
import { type DResult, OK } from '@zokugun/xtry';
import { commit, lookup, type ParserState } from '../state.js';

export function parseTrailing(node: Node, state: ParserState): DResult { // {{{
	let token: DResult<CstToken>;

	// eslint-disable-next-line no-constant-condition
	while(true) {
		if((token = lookup(state)).fails) {
			return token;
		}

		const { kind } = token.value;

		if(kind === 'eof') {
			break;
		}
		else if(kind === 'newline') {
			node.trailing ??= [];
			node.trailing.push(createNewLineTrivia(token.value));

			commit(state);

			break;
		}
		else if(kind === 'punctuation') {
			break;
		}
		else if(kind === 'whitespace') {
			node.trailing ??= [];
			node.trailing.push(createWhitespaceTrivia(token.value));

			commit(state);
		}
		else {
			break;
		}
	}

	if(node.trailing) {
		node.range.end = node.trailing[0].range.end;
	}

	return OK;
} // }}}
