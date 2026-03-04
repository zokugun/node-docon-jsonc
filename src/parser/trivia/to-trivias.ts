import { type CommentBlockLine, createBlockCommentTrivia, createIndentTrivia, createLineCommentTrivia, createNewLineTrivia, createWhitespaceTrivia, type CstToken, type Trivia } from '@zokugun/docon-document';
import { isNonEmptyString } from '@zokugun/is-it-type';
import { type ParserState } from '../state.js';

export function toTrivias(tokens: CstToken[] | null, trivias: Trivia[] | undefined | null, state: ParserState): Trivia[] | undefined { // {{{
	if(!tokens || tokens.length === 0) {
		return trivias ?? undefined;
	}

	trivias ??= [];

	for(const token of tokens) {
		const { kind, text } = token;

		if(kind === 'comment') {
			if(text.startsWith('//')) {
				const trimmed = token.text.slice(2);

				trivias.push(createLineCommentTrivia(trimmed, token));
			}
			else {
				const commentLines: CommentBlockLine[] = [];
				const lines = token.text.replaceAll('\r\n', '\n').replaceAll('\r', '\n').split('\n');

				if(lines.length === 1) {
					const match = /^(\/\*+)(.*)(\*+\/)$/.exec(lines[0])!;

					commentLines.push({ leading: match[1], text: match[2], trailing: match[3] });
				}
				else {
					let match = /^(\/\*+)(.*)(\**\\?)$/.exec(lines.shift()!)!;

					let comment: CommentBlockLine = { leading: match[1], text: match[2] };
					if(isNonEmptyString(match[3])) {
						comment.trailing = match[3];
					}

					commentLines.push(comment);

					const lastLine = lines.pop()!;

					for(const line of lines) {
						const match = /^([/\\]?\**)(.*)(\**\\?)$/.exec(line)!;
						const comment: CommentBlockLine = { text: match[2] };

						if(isNonEmptyString(match[1])) {
							comment.leading = match[1];
						}

						if(isNonEmptyString(match[3])) {
							comment.trailing = match[3];
						}

						commentLines.push(comment);
					}

					match = /^(\/?\**)(.*)(\*+\/)$/.exec(lastLine)!;

					comment = { text: match[2], trailing: match[3] };
					if(isNonEmptyString(match[1])) {
						comment.leading = match[1];
					}

					commentLines.push(comment);
				}

				trivias.push(createBlockCommentTrivia(commentLines, token));
			}
		}
		else if(kind === 'indent') {
			trivias.push(createIndentTrivia(token));
		}
		else if(kind === 'newline') {
			trivias.push(createNewLineTrivia(token));
		}
		else if(kind === 'whitespace') {
			trivias.push(createWhitespaceTrivia(token));
		}
	}

	return trivias;
} // }}}
