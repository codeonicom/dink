import { afterEach, describe, expect, it, vi } from 'vitest';

import { report } from './report';

describe('report', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('stays silent away from the live site', () => {
        const fetchMock = vi.fn(() => Promise.resolve(new Response()));
        vi.stubGlobal('fetch', fetchMock);

        report('visits', 'localhost');
        report('games', 'dink.example.com');

        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('sends only the name of the total from the live site', () => {
        const fetchMock = vi.fn(() => Promise.resolve(new Response()));
        vi.stubGlobal('fetch', fetchMock);

        report('games', 'dink.codeoni.com');

        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, options] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
        expect(url).toBe('https://codeoni.com/api/counts');
        expect(options.body).toBe('{"name":"tool:dink:games"}');
    });
});
