import { type CstToken } from '@zokugun/docon-document';
import { type DResult, ok, type Success } from '@zokugun/xtry';
import { type Dectection } from './dectection.js';

export type ParserState = {
	tokens: CstToken[];
	index: number;
	iterator: Iterator<DResult<CstToken>>;
	done: boolean;
	sourceLength: number;
	detect?: Dectection;
	leadingOnNewLine: boolean;
	trailingOnNewLine: boolean;
};

export function lookup(state: ParserState): DResult<CstToken> { // {{{
	if(!state.done) {
		while(state.tokens.length <= state.index) {
			const next = state.iterator.next();
			if(next.done) {
				state.done = true;
				break;
			}

			if(next.value.fails) {
				return next.value;
			}

			state.tokens.push(next.value.value);

			if(next.value.value.kind === 'eof') {
				state.done = true;
				break;
			}
		}
	}

	state.tokens[state.index] ??= {
		kind: 'eof',
		text: '',
		start: state.sourceLength,
		end: state.sourceLength,
	};

	return ok(state.tokens[state.index]);
} // }}}

export function peek(state: ParserState): Success<CstToken> { // {{{
	return ok(state.tokens[state.index]);
} // }}}

export function commit(state: ParserState): void { // {{{
	state.index += 1;
} // }}}

