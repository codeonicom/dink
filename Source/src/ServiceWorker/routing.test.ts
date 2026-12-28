import { isBuildShell, isCacheable, preferNetwork, strategyFor } from './routing';

const app = { origin: 'https://dink.codeoni.com', base: '/', files: ['/icon.svg'] };
const get = (path: string, mode = 'no-cors') =>
  strategyFor({ method: 'GET', url: new URL(path, app.origin).href, mode }, app);

describe('strategyFor', () => {
  it('asks the network first for every page of the app', () => {
    expect(get('/', 'navigate')).toBe('page');
    expect(get('/anything', 'navigate')).toBe('page');
  });

  it('serves hashed build files from the cache', () => {
    expect(get('/assets/index-abc123.js', 'cors')).toBe('asset');
  });

  it('keeps the saved public files, and leaves other files alone', () => {
    expect(get('/icon.svg')).toBe('file');
    expect(get('/sw.js')).toBe('bypass');
    expect(get('/share.png')).toBe('bypass');
  });

  it('leaves the legacy version alone', () => {
    expect(get('/legacy', 'navigate')).toBe('bypass');
    expect(get('/legacy/', 'navigate')).toBe('bypass');
    expect(get('/legacy/index.html', 'navigate')).toBe('bypass');
  });

  it('never touches anything but a GET', () => {
    const post = { method: 'POST', url: `${app.origin}/`, mode: 'cors' };
    expect(strategyFor(post, app)).toBe('bypass');
  });

  it('caches Google Fonts and no other site', () => {
    expect(get('https://fonts.googleapis.com/css2?family=Inter+Tight', 'cors')).toBe('font');
    expect(get('https://fonts.gstatic.com/s/intertight/v1/a.woff2', 'cors')).toBe('font');
    expect(get('https://codeoni.com/api/counts')).toBe('bypass');
    expect(get('https://codeoni.com/', 'navigate')).toBe('bypass');
  });

  it('follows a sub-path the app is served under', () => {
    const sub = { ...app, base: '/dink/' };
    const asset = { method: 'GET', url: `${app.origin}/dink/assets/a.js`, mode: 'cors' };
    expect(strategyFor(asset, sub)).toBe('asset');
  });
});

describe('isCacheable', () => {
  const reply = (type: string, status = 200) =>
    new Response('x', { status, headers: { 'content-type': type } });

  it('refuses the HTML sent for a build file that is not there', () => {
    expect(isCacheable(reply('text/html'), 'asset')).toBe(false);
    expect(isCacheable(reply('text/javascript'), 'asset')).toBe(true);
  });

  it('saves only HTML as the app shell, and nothing that failed', () => {
    expect(isCacheable(reply('text/html'), 'page')).toBe(true);
    expect(isCacheable(reply('image/png'), 'page')).toBe(false);
    expect(isCacheable(reply('text/html', 500), 'page')).toBe(false);
  });
});

describe('isBuildShell', () => {
  const entries = ['/assets/index-a.js', '/assets/index-a.css'];
  const page = (js: string, css: string) =>
    `<script type="module" src="/assets/${js}"></script><link href="/assets/${css}">`;

  it('accepts the page that names every entry file of the build', () => {
    expect(isBuildShell(page('index-a.js', 'index-a.css'), entries)).toBe(true);
  });

  it('refuses the page of another build, even if only the styles differ', () => {
    expect(isBuildShell(page('index-b.js', 'index-b.css'), entries)).toBe(false);
    expect(isBuildShell(page('index-a.js', 'index-b.css'), entries)).toBe(false);
  });
});

describe('preferNetwork', () => {
  const never = new Promise<string>(() => {});
  const copy = async () => 'saved';
  const none = async () => undefined;

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('takes a reply that is in time', async () => {
    await expect(preferNetwork(Promise.resolve('fresh'), copy, 3000)).resolves.toBe('fresh');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('takes the saved copy at once when the network fails', async () => {
    await expect(preferNetwork(Promise.reject(new Error('off')), copy, 3000)).resolves.toBe(
      'saved'
    );
  });

  it('takes the saved copy once the time is up, and not before', async () => {
    const done = vi.fn();
    const answer = preferNetwork(never, copy, 3000).then(done);
    await vi.advanceTimersByTimeAsync(2999);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await answer;
    expect(done).toHaveBeenCalledWith('saved');
  });

  it('keeps waiting for the network when nothing is saved', async () => {
    let reply: (value: string) => void = () => {};
    const slow = new Promise<string>((resolve) => (reply = resolve));
    const answer = preferNetwork(slow, none, 3000);
    await vi.advanceTimersByTimeAsync(10_000);
    reply('late');
    await expect(answer).resolves.toBe('late');
  });

  it('fails when the network fails and nothing is saved', async () => {
    await expect(preferNetwork(Promise.reject(new Error('off')), none, 3000)).rejects.toThrow(
      'off'
    );
  });
});
