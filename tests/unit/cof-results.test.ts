import { expect, test } from 'vitest';
import { results, datasets, metrics, budgets, series, baselineStyles, formatMetric, valueAt, benchmarkRows, resultsCsv } from '@/features/demo/cof-results.js';

const curves = results.curves as Record<string, Record<string, Record<string, number[][]>>>;
const baselines = results.baselines as Record<string, Record<string, Record<string, number>>>;

test('both datasets retain all 240 finite raw evaluations on their actual NFE grids', () => {
	expect(datasets).toEqual(['WSJ0+WHAM', 'WSJ0+REVERB']);
	let count = 0;
	for (const dataset of datasets) for (const metric of metrics) for (const item of series) {
		const points = curves[dataset]![metric]![item.key]!;
		expect(points.map(point => point[0])).toEqual(budgets);
		expect(points.every(point => Number.isFinite(point[1]))).toBe(true);
		count += points.length;
	}
	expect(count).toBe(240);
	expect(valueAt('WSJ0+WHAM', 'UTMOS', 'cof_sb', 8)).toBe(3.2693);
	expect(valueAt('WSJ0+REVERB', 'UTMOS', 'cof_sb', 8)).toBe(3.0417);
});

test('precision applies only to display, including WER and negative SI-SDR', () => {
	expect(formatMetric('PESQ', 2.7650)).toBe('2.77');
	expect(formatMetric('ESTOI', .7894)).toBe('0.79');
	expect(formatMetric('UTMOS', 3.2059)).toBe('3.21');
	expect(formatMetric('SI-SDR', -9.1059)).toBe('-9.1');
	expect(formatMetric('SI-SDR', 14.9011)).toBe('14.9');
	expect(formatMetric('WER', 11.8)).toBe('11.80');
	expect(valueAt('WSJ0+WHAM', 'PESQ', 'cof_sb', 1)).toBe(2.7629);
});

test('comparisons preserve baseline budgets and negative input references', () => {
	const rows = benchmarkRows('WSJ0+REVERB', 'SI-SDR', 24);
	expect(rows.map(row => row.budget)).toEqual(['—', '100', '100+1', '24', '24', '24', '24']);
	expect(rows.map(row => row.label)).toEqual(['Unprocessed', 'SGMSE+', 'StoRM', 'SB-VE', 'CoF (SB-VE)', 'OT-CFM', 'CoF (OT-CFM)']);
	expect(rows[0]!.value).toBe(-9.1059);
	expect(rows[1]!.value).toBe(-3.2);
	const werRows = benchmarkRows('WSJ0+REVERB', 'WER', 8);
	expect(werRows.at(-1)!.label).toBe('Clean reference');
	expect(werRows.at(-1)!.value).toBe(results.clean['WSJ0+REVERB']!.WER);
	expect(werRows.at(-1)!.budget).toBe('');
	for (const dataset of datasets) for (const metric of metrics) for (const item of baselineStyles) {
		expect(Number.isFinite(baselines[dataset]![item.label]![metric])).toBe(true);
	}
});

test('CSV exports every curve and reference at source precision', () => {
	const rows = resultsCsv().trim().split('\n').map(row => row.split(','));
	expect(rows.length).toBe(57);
	for (const row of rows.slice(1)) {
		expect(row.length).toBe(8);
		const [dataset, method, budget] = row as [string, string, string];
		const model = series.find(item => item.label === method);
		const baseline = baselineStyles.find(item => item.short === method);
		metrics.forEach((metric, index) => {
			const exported = row[index + 3];
			if (method === 'Clean reference' && metric !== 'WER') { expect(exported).toBe(''); return; }
			const expected = model ? valueAt(dataset, metric, model.key, Number(budget))
				: baseline ? baselines[dataset]![baseline.label]![metric]
					: method === 'Unprocessed' ? (results.unprocessed as Record<string, Record<string, number>>)[dataset]![metric]
						: (results.clean as Record<string, Record<string, number>>)[dataset]![metric];
			expect(Number(exported), `${dataset} ${method} ${budget} ${metric}`).toBe(expected);
		});
	}
	expect(rows.some(row => row[1] === 'StoRM' && row[2] === '100+1')).toBe(true);
	expect(rows.some(row => row[0] === 'WSJ0+WHAM' && row[1] === 'CoF (SB-VE)' && row[2] === '1' && row[3] === '2.7629')).toBe(true);
});
