import { type CstToken } from '@zokugun/docon-document';
import { type DResult, err, ok } from '@zokugun/xtry';
import { commit, lookup, type ParserState } from '../state.js';

export function parseObjectSeparator(state: ParserState): DResult<{ leading: CstToken[]; trailing: CstToken[] }> { // {{{
	const leading: CstToken[] = [];
	const trailing: CstToken[] = [];

	let found = false;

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
		else if(kind === 'comment' || kind === 'indent' || kind === 'newline' || kind === 'whitespace') {
			commit(state);

			if(found) {
				trailing.push(token.value);
			}
			else {
				leading.push(token.value);
			}
		}
		else if(kind === 'punctuation') {
			if(found) {
				break;
			}
			else if(text === ':') {
				commit(state);

				found = true;
			}
			else {
				return err(`Unexpected punctuation "${text}"`);
			}
		}
		else {
			if(found) {
				break;
			}
			else {
				return err(`Unexpected token "${text}"`);
			}
		}
	}

	return ok({ leading, trailing });
} // }}}
