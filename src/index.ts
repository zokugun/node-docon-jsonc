import { type Document } from '@zokugun/docon-document';
import { type DResult } from '@zokugun/xtry';
import { parseToDocument, type ParseOptions } from './parser/index.js';
import { printDocument, type PrintOptions } from './printer/index.js';

function jsoncToDocon(source: string, options?: ParseOptions): DResult<Document> {
	return parseToDocument(source, options);
}

function doconToJsonc(document: Document, options?: PrintOptions): DResult<string> {
	return printDocument(document, options);
}

/* eslint-disable unicorn/prefer-export-from */
export * from '@zokugun/docon-document';
export {
	type ParseOptions,
	type PrintOptions,
	jsoncToDocon,
	doconToJsonc,
};
/* eslint-enable unicorn/prefer-export-from */
