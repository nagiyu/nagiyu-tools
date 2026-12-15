/**
 * @jest-environment node
 */
type HealthRouteModule = typeof import('@/app/api/health/route');

const loadRoute = (): HealthRouteModule => {
  let route: HealthRouteModule | undefined;
  jest.isolateModules(() => {
    route = jest.requireActual<HealthRouteModule>('@/app/api/health/route');
  });
  return route as HealthRouteModule;
};

describe('GET /api/health', () => {
  const originalAppVersion = process.env.APP_VERSION;

  afterEach(() => {
    if (originalAppVersion === undefined) {
      delete process.env.APP_VERSION;
    } else {
      process.env.APP_VERSION = originalAppVersion;
    }
  });

  it('200 で、サービス名 tools と APP_VERSION の版を返す', async () => {
    process.env.APP_VERSION = '9.8.7';
    const { GET } = loadRoute();

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      status: 'ok',
      service: 'tools',
      version: '9.8.7',
      timestamp: expect.any(String),
    });
  });

  it('APP_VERSION が無いときは、版を 1.0.0 とする', async () => {
    delete process.env.APP_VERSION;
    const { GET } = loadRoute();

    const body = await (await GET()).json();

    expect(body.version).toBe('1.0.0');
  });
});
