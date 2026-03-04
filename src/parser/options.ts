import { isString } from '@zokugun/is-it-type';

export type ParseOptions = {
	detectIndentAndNewline?: boolean;
	elementLeadingCommentSeparator?: 'empty-line' | 'new-line';
	elementTrailingCommentSeparator?: 'empty-line' | 'new-line';
	commentsAndWhitespaces?: 'ignore' | 'preserve';
};

export function resolveLeadingSeparator(options?: ParseOptions): boolean { // {{{
	if(isString(options?.elementLeadingCommentSeparator)) {
		return options.elementLeadingCommentSeparator === 'new-line';
	}

	return false;
} // }}}

export function resolveTrailingSeparator(options?: ParseOptions): boolean { // {{{
	if(isString(options?.elementTrailingCommentSeparator)) {
		return options.elementTrailingCommentSeparator === 'new-line';
	}

	return true;
} // }}}

export function resolveLexerOption(options?: ParseOptions): boolean { // {{{
	if(isString(options?.commentsAndWhitespaces)) {
		return options.commentsAndWhitespaces === 'preserve';
	}

	return true;
} // }}}
