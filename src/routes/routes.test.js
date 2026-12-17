describe('#routes', () => {
  let server

  beforeAll(async () => {
    const { createServer } = await import('#/server.js')
    server = await createServer()
    await server.initialize()
    await server.db
      .collection('example-data')
      .insertOne({ exampleId: 'abc', name: 'Example' })
  })

  afterAll(async () => {
    await server.db.collection('example-data').deleteMany({})
    await server.stop({ timeout: 1000 })
  })

  test('GET /health returns success', async () => {
    const response = await server.inject({ method: 'GET', url: '/health' })

    expect(response.statusCode).toBe(200)
    expect(response.result).toEqual({ message: 'success' })
  })

  test('GET /example returns all entities', async () => {
    const response = await server.inject({ method: 'GET', url: '/example' })

    expect(response.statusCode).toBe(200)
    expect(response.result).toEqual([{ exampleId: 'abc', name: 'Example' }])
  })

  test('GET /example/{exampleId} returns the entity', async () => {
    const response = await server.inject({
      method: 'GET',
      url: '/example/abc'
    })

    expect(response.statusCode).toBe(200)
    expect(response.result).toEqual({ exampleId: 'abc', name: 'Example' })
  })

  test('GET /example/{exampleId} returns 404 when missing', async () => {
    const warn = vi.fn()
    server.ext('onRequest', (request, h) => {
      request.logger.warn = warn
      request.logger.isLevelEnabled = () => true
      return h.continue
    })
    const response = await server.inject({
      method: 'GET',
      url: '/example/missing'
    })

    expect(response.statusCode).toBe(404)
    expect(JSON.parse(response.payload)).toEqual({
      statusCode: 404,
      error: 'Not Found',
      message: 'Not Found'
    })
    expect(warn).toHaveBeenCalledWith(
      '[EXAMPLE][EXAMPLE-DATA][getExampleById][NOT-FOUND][{"statusCode":404}]'
    )
    expect(warn.mock.calls[0][0]).not.toContain('missing')
  })
})
