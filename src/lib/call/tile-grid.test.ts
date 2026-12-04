import { describe, expect, it } from "vitest";
import { computeTileGrid, fitTileGrid } from "#/lib/call/tile-grid";

describe("computeTileGrid", () => {
	it("returns an unmeasured fallback before layout", () => {
		expect(computeTileGrid({ count: 3, width: 0, height: 0 })).toEqual({
			columns: 1,
			rows: 3,
			tileWidth: 0,
			tileHeight: 0,
		});
	});

	it("places two tiles side by side on a landscape stage", () => {
		const layout = computeTileGrid({ count: 2, width: 1200, height: 600 });
		expect(layout.columns).toBe(2);
		expect(layout.rows).toBe(1);
	});

	it("stacks two tiles on a portrait stage", () => {
		const layout = computeTileGrid({ count: 2, width: 600, height: 1200 });
		expect(layout.columns).toBe(1);
		expect(layout.rows).toBe(2);
	});

	it("keeps tiles inside the container for five participants", () => {
		const width = 900;
		const height = 500;
		const gap = 12;
		const layout = computeTileGrid({ count: 5, width, height, gap });
		const totalWidth =
			layout.columns * layout.tileWidth + gap * (layout.columns - 1);
		const totalHeight =
			layout.rows * layout.tileHeight + gap * (layout.rows - 1);

		expect(layout.columns * layout.rows).toBeGreaterThanOrEqual(5);
		expect(totalWidth).toBeLessThanOrEqual(width);
		expect(totalHeight).toBeLessThanOrEqual(height);
	});

	it("uses two columns on a portrait stage for three or more participants", () => {
		const layout = computeTileGrid({ count: 3, width: 390, height: 600 });
		expect(layout.columns).toBe(2);
	});

	it("caps a large gallery at 3x3 with an overflow tile", () => {
		const fit = fitTileGrid({ count: 20, width: 1389, height: 686 });
		expect(fit.visibleCount).toBe(8);
		expect(fit.overflowCount).toBe(12);
		expect(fit.layout.columns).toBe(3);
		expect(fit.layout.rows).toBe(3);
	});

	it("folds participants into an overflow tile when tiles get too small", () => {
		const fit = fitTileGrid({ count: 30, width: 390, height: 596 });
		expect(fit.overflowCount).toBeGreaterThan(0);
		expect(fit.visibleCount + fit.overflowCount).toBe(30);
		expect(fit.layout.tileWidth).toBeGreaterThanOrEqual(120);
	});

	it("keeps every tile visible when the gallery fits", () => {
		const fit = fitTileGrid({ count: 5, width: 1440, height: 900 });
		expect(fit.overflowCount).toBe(0);
		expect(fit.visibleCount).toBe(5);
	});

	it("does not overflow before the stage is measured", () => {
		const fit = fitTileGrid({ count: 30, width: 0, height: 0 });
		expect(fit.overflowCount).toBe(0);
	});

	it("caps very large tiles so a solo grid does not stretch", () => {
		const layout = computeTileGrid({ count: 1, width: 4000, height: 2000 });
		expect(layout.tileWidth).toBe(560);
		expect(layout.tileHeight).toBe(315);
	});
});
