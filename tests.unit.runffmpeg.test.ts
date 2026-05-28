import { describe, it, expect, vi } from 'vitest';

import * as execa from 'execa';
import { runFFmpeg } from './ffmpeg';

describe('runFFmpeg', () => {
  it('detects encoder and invokes ffmpeg', async () => {
    // Spy on execa to simulate encoder detection and successful encode
    const execaModule = await import('execa');
    const spy = vi.spyOn(execaModule, 'execa')
      .mockImplementationOnce(async () => ({ stdout: '  libx264', stderr: '' } as any))
      .mockImplementationOnce(async () => ({ stdout: '', stderr: '' } as any));

    await runFFmpeg('list.txt', 'out.mp4', '18', 'slow', 'ffmpeg');
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
