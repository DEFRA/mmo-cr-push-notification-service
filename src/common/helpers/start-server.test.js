import hapi from '@hapi/hapi'

import { config } from '#/config.js'

describe('#startServer', () => {
  let createServerSpy
  let hapiServerSpy
  let startServerImport
  let createServerImport

  beforeAll(async () => {
    config.set('port', 3098)
    createServerImport = await import('#/server.js')
    startServerImport = await import('./start-server.js')

    createServerSpy = vi.spyOn(createServerImport, 'createServer')
    hapiServerSpy = vi.spyOn(hapi, 'server')
  })

  afterAll(() => {
    config.reset('port')
    vi.resetAllMocks()
  })

  describe('When server starts', () => {
    test('Should start up server as expected', async () => {
      const server = await startServerImport.startServer()

      try {
        expect(createServerSpy).toHaveBeenCalled()
        expect(hapiServerSpy).toHaveBeenCalled()
        expect(server.info.port).toBe(3098)
      } finally {
        await server.stop({ timeout: 1000 })
      }
    })
  })

  describe('When server start fails', () => {
    test('Should log failed startup message', async () => {
      createServerSpy.mockRejectedValue(new Error('Server failed to start'))

      await expect(startServerImport.startServer()).rejects.toThrow(
        'Server failed to start'
      )
    })
  })

  describe('When server.start rejects', () => {
    test('Should log and rethrow the same error', async () => {
      const error = new Error('listen failed')
      const logger = { info: vi.fn(), error: vi.fn() }
      createServerSpy.mockResolvedValue({
        start: vi.fn().mockRejectedValue(error),
        logger
      })

      await expect(startServerImport.startServer()).rejects.toBe(error)
      expect(logger.error).toHaveBeenCalledWith(
        expect.objectContaining({ err: expect.any(Error) }),
        '[SERVICE-LIFECYCLE][SERVER][startServer][FAILURE][Error][listen failed]'
      )
    })
  })

  describe('When server.start succeeds', () => {
    test('Should log SUCCESS with the port', async () => {
      const logger = { info: vi.fn(), error: vi.fn() }
      createServerSpy.mockResolvedValue({
        start: vi.fn().mockResolvedValue(undefined),
        logger
      })

      await startServerImport.startServer()

      expect(logger.info).toHaveBeenCalledWith(
        '[SERVICE-LIFECYCLE][SERVER][startServer][SUCCESS][{"port":3098}]'
      )
    })
  })
})
