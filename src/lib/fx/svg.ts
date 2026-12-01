/** On-screen length of a path, which is what a non-scaling stroke dashes along. */
export function screenLength(path: SVGPathElement, samples = 48) {
	const total = path.getTotalLength();
	const matrix = path.getScreenCTM();
	if (!matrix || total === 0) return total || 1;
	let length = 0;
	let previous: DOMPoint | null = null;
	for (let i = 0; i <= samples; i++) {
		const p = path.getPointAtLength((total * i) / samples);
		const screen = new DOMPoint(p.x, p.y).matrixTransform(matrix);
		if (previous)
			length += Math.hypot(screen.x - previous.x, screen.y - previous.y);
		previous = screen;
	}
	return Math.max(1, length);
}
