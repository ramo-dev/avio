export interface TileGridLayout {
	columns: number;
	rows: number;
	/** Zero until the container has been measured. */
	tileWidth: number;
	tileHeight: number;
}

const DEFAULT_GAP = 12;
const VIDEO_ASPECT = 16 / 9;
const MAX_TILE_WIDTH = 560;
const MIN_TILE_WIDTH = 120;

/**
 * Pick the column count that gives the largest 16:9 tile for a container.
 * Handles portrait and landscape stages without media queries.
 */
export function computeTileGrid({
	count,
	width,
	height,
	gap = DEFAULT_GAP,
	aspectRatio = VIDEO_ASPECT,
	maxTileWidth = MAX_TILE_WIDTH,
}: {
	count: number;
	width: number;
	height: number;
	gap?: number;
	aspectRatio?: number;
	maxTileWidth?: number;
}): TileGridLayout {
	const total = Math.max(1, Math.floor(count));
	if (width <= 0 || height <= 0) {
		return {
			columns: 1,
			rows: total,
			tileWidth: 0,
			tileHeight: 0,
		};
	}

	// Portrait stages look better with at least two columns: a single tall
	// column wastes horizontal space and reads as a list, not a gallery.
	const minColumns = height > width && total > 2 ? 2 : 1;
	let best: {
		columns: number;
		rows: number;
		tileWidth: number;
		tileHeight: number;
		score: number;
	} | null = null;

	for (let columns = minColumns; columns <= total; columns += 1) {
		const rows = Math.ceil(total / columns);
		const availableWidth = (width - gap * (columns - 1)) / columns;
		const availableHeight = (height - gap * (rows - 1)) / rows;
		if (availableWidth <= 0 || availableHeight <= 0) continue;

		const tileWidth = Math.min(
			availableWidth,
			availableHeight * aspectRatio,
			maxTileWidth,
		);
		const tileHeight = tileWidth / aspectRatio;

		// Prefer layouts without ragged empty cells, but never at the cost of
		// shrinking the tiles dramatically.
		const emptyCells = columns * rows - total;
		const score = tileWidth * tileHeight - emptyCells * gap * gap * 8;

		if (!best || score > best.score) {
			best = { columns, rows, tileWidth, tileHeight, score };
		}
	}

	if (!best) {
		return { columns: 1, rows: total, tileWidth: 0, tileHeight: 0 };
	}

	return {
		columns: best.columns,
		rows: best.rows,
		tileWidth: Math.floor(best.tileWidth),
		tileHeight: Math.floor(best.tileHeight),
	};
}

export interface VisibleTileGrid {
	layout: TileGridLayout;
	/** Participants rendered as tiles. */
	visibleCount: number;
	/** Participants folded into the "+N" tile. */
	overflowCount: number;
}

/**
 * Caps large galleries at a 3x3 grid, reserving the last slot for a "+N
 * others" tile. Very small stages shrink the visible count further so tiles
 * stay legible.
 */
export function fitTileGrid({
	count,
	width,
	height,
	gap = DEFAULT_GAP,
	aspectRatio = VIDEO_ASPECT,
	maxTileWidth = MAX_TILE_WIDTH,
	minTileWidth = MIN_TILE_WIDTH,
	maxSlots = 9,
}: {
	count: number;
	width: number;
	height: number;
	gap?: number;
	aspectRatio?: number;
	maxTileWidth?: number;
	minTileWidth?: number;
	maxSlots?: number;
}): VisibleTileGrid {
	const total = Math.max(1, Math.floor(count));
	const full = computeTileGrid({
		count: total,
		width,
		height,
		gap,
		aspectRatio,
		maxTileWidth,
	});

	if (total <= 2 || width <= 0 || height <= 0) {
		return { layout: full, visibleCount: total, overflowCount: 0 };
	}

	let visible = total <= maxSlots ? total : Math.max(2, maxSlots - 1);
	let overflow = total - visible;
	let layout = computeTileGrid({
		count: visible + (overflow > 0 ? 1 : 0),
		width,
		height,
		gap,
		aspectRatio,
		maxTileWidth,
	});

	while (visible > 2 && layout.tileWidth < minTileWidth) {
		visible -= 1;
		overflow = total - visible;
		layout = computeTileGrid({
			count: visible + 1,
			width,
			height,
			gap,
			aspectRatio,
			maxTileWidth,
		});
	}

	return { layout, visibleCount: visible, overflowCount: total - visible };
}
