import { type CstToken } from '@zokugun/docon-document';
import { type DResult, err, ok } from '@zokugun/xtry';
import { commit, lookup, type ParserState } from '../state.js';
import { type ObjectTerminatorResult } from './types.js';

export function parseObjectTerminator(state: ParserState): DResult<ObjectTerminatorResult> { // {{{
	const alls: CstToken[] = [];
	const elements: CstToken[] = [];
	const groups: CstToken[] = [];
	let firstLine = true;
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
		else if(kind === 'comment' || kind === 'indent' || kind === 'whitespace') {
			commit(state);

			alls.push(token.value);

			if(firstLine) {
				elements.push(token.value);
			}
			else {
				groups.push(token.value);
			}
		}
		else if(kind === 'newline') {
			commit(state);

			alls.push(token.value);

			if(firstLine) {
				elements.push(token.value);

				firstLine = false;
			}
			else {
				groups.push(token.value);
			}
		}
		else if(kind === 'punctuation') {
			if(text === '}') {
				return ok({ terminated: false, elements, groups, token: token.value });
			}
			else if(text === ',') {
				commit(state);

				return ok({ terminated: true, terminators: alls, token: token.value });
			}
			else {
				return err(`Unexpected punctuation "${text}"`);
			}
		}
		else {
			return err(`Unexpected token "${text}"`);
		}
	}
} // }}}
