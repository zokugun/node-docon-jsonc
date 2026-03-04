import { type CstToken, type Node } from '@zokugun/docon-document';
import { type DResult, err } from '@zokugun/xtry';
import { parseArray } from '../array/parse-array.js';
import { parseObject } from '../object/parse-object.js';
import { type ParserState } from '../state.js';
import { parseScalar } from './parse-scalar.js';

export function parseNode(token: CstToken, state: ParserState): DResult<Node> { // {{{
	const { kind, text } = token;

	if(kind === 'punctuation') {
		if(text === '[') {
			return parseArray(token, state);
		}
		else if(text === '{') {
			return parseObject(token, state);
		}
		else {
			return err(`Unexpected punctuation "${text}"`);
		}
	}
	else {
		return parseScalar(token, state);
	}
} // }}}
