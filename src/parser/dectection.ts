import { type CstToken } from '@zokugun/docon-document';

export type Dectection = {
	indent: 'mixed' | 'none' | ' ' | '\t';
	indentations: Set<number>;
	newline: '\n' | '\r' | '\r\n' | 'mixed' | 'none';
};

export function detectIndent(token: CstToken, detect: Dectection): void { // {{{
	const { text } = token;

	if(/^\t+$/.test(text)) {
		if(detect.indent !== '\t') {
			if(detect.newline === 'none') {
				detect.indent = '\t';
			}
			else {
				detect.indent = 'mixed';
			}
		}
	}
	else if(/^ +$/.test(text)) {
		if(detect.indent === ' ') {
			detect.indentations.add(text.length);
		}
		else {
			if(detect.indent === 'none') {
				detect.indent = ' ';
				detect.indentations.add(text.length);
			}
			else {
				detect.indent = 'mixed';
			}
		}
	}
	else {
		detect.indent = 'mixed';
	}
} // }}}
