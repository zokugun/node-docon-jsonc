import { type CstToken } from '@zokugun/docon-document';
import { type DResult, err, ok } from '@zokugun/xtry';
import { commit, lookup, type ParserState } from '../state.js';

export function parseArraySeparator(state: ParserState): DResult<{ leading: CstToken[]; commaToken?: CstToken }> { // {{{
	const leading: CstToken[] = [];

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

			leading.push(token.value);
		}
		else if(kind === 'punctuation') {
			if(text === ',') {
				commit(state);

				return ok({ leading, commaToken: token.value });
			}
			else if(text === ']') {
				return ok({ leading });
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
