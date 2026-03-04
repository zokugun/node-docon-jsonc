export function gcd(a: number, b: number): number { // {{{
	while(b !== 0) {
		const t = a % b;
		a = b;
		b = t;
	}

	return Math.abs(a);
} // }}}
