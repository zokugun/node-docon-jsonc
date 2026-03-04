import { type Document } from '@zokugun/docon-document';
import { isNumber } from '@zokugun/is-it-type';

export type PrintOptions = {
	newline?: 'auto' | 'cr' | 'crlf' | 'lf';
	indent?: number | 'auto' | 'tab';
	trailingComma?: 'preserve' | 'always' | 'never';
	// commaDangle: 'always' | 'always-multiline' | 'ignore' | 'never' | 'only-multiline';
};

export function resolveIndentOption(document: Document, options?: PrintOptions): string | false { // {{{
	if(options?.indent) {
		if(isNumber(options.indent)) {
			return ' '.repeat(options.indent);
		}
		else if(options.indent === 'tab') {
			return '\t';
		}
	}

	if(document.indent) {
		if(isNumber(document.indent)) {
			return ' '.repeat(document.indent);
		}
		else if(document.indent === 'tab') {
			return '\t';
		}
	}

	return false;
} // }}}

export function resolveNewlineOption(document: Document, options?: PrintOptions): string { // {{{
	if(options?.newline) {
		if(options.newline === 'crlf') {
			return '\r\n';
		}
		else if(options.newline === 'lf') {
			return '\n';
		}
		else if(options.newline === 'cr') {
			return '\r';
		}
	}

	if(document.newline) {
		if(document.newline === 'crlf') {
			return '\r\n';
		}
		else if(document.newline === 'lf') {
			return '\n';
		}
		else if(document.newline === 'cr') {
			return '\r';
		}
	}

	return '\n';
} // }}}
