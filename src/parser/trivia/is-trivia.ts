import { type CstToken } from '@zokugun/docon-document';

export function isTrivia(token: CstToken): boolean { // {{{
	return token.kind === 'comment' || token.kind === 'indent' || token.kind === 'newline' || token.kind === 'whitespace';
} // }}}
