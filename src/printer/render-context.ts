export type RenderContext = {
	dialectal: boolean;
	reformat: boolean;
	indent: string | false;
	newline: string;
	output: string[];
	trailingComma: 'preserve' | 'always' | 'never';
	// commaDangle: PrintOptions['commaDangle'];
};
