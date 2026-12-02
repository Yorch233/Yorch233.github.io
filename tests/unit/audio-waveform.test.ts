import { afterEach, expect, test, vi } from 'vitest';
import { loadWaveform } from '@/features/audio/components/AudioDemoShared.jsx';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('waveform requests share analysis and failed downloads can be retried', async () => {
  const samples = new Float32Array([0.25, -0.25]);
  const decodeAudioData = vi.fn(async () => ({ duration: 1, getChannelData: () => samples }));
  vi.stubGlobal('window', { AudioContext: class { decodeAudioData = decodeAudioData; } });
  const fetchAudio = vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 503 })
    .mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(4) });
  vi.stubGlobal('fetch', fetchAudio);
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');
  const analyze = vi.fn(async () => samples);

  await expect(loadWaveform('/test-waveform', 'Measurement', 'sample.wav', analyze)).rejects.toThrow('503');
  const first = loadWaveform('/test-waveform', 'Measurement', 'sample.wav', analyze);
  const second = loadWaveform('/test-waveform', 'Measurement', 'sample.wav', analyze);
  expect(first).toBe(second);
  await expect(first).resolves.toEqual({ values: samples, duration: 1 });
  expect(fetchAudio).toHaveBeenCalledTimes(2);
  expect(decodeAudioData).toHaveBeenCalledTimes(1);
  expect(analyze).toHaveBeenCalledOnce();
});
