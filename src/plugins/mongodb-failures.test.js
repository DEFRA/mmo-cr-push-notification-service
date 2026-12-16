describe('#mongoDb', () => {
  describe('Failures', () => {
    test('Should log and rethrow the same error when connect fails', async () => {
      const { mongoDb } = await import('./mongodb.js')
      const logger = { info: vi.fn(), error: vi.fn() }
      const failing = {
        logger,
        decorate: vi.fn(),
        events: { on: vi.fn() }
      }

      await expect(
        mongoDb.plugin.register(failing, {
          mongoUrl: 'not-a-mongo-url',
          databaseName: 'x',
          mongoOptions: {}
        })
      ).rejects.toBeInstanceOf(Error)
      expect(logger.error).toHaveBeenCalledWith(
        expect.anything(),
        expect.stringContaining('[MONGODB][register][FAILURE]')
      )
    })

    test('Should log when closing the client fails on stop', async () => {
      const { config } = await import('#/config.js')
      const { mongoDb } = await import('./mongodb.js')
      const logger = { info: vi.fn(), error: vi.fn() }
      let onStop
      const fake = {
        logger,
        decorate: vi.fn(),
        events: { on: vi.fn((_event, handler) => (onStop = handler)) }
      }
      await mongoDb.plugin.register(fake, config.get('mongo'))
      const client = fake.decorate.mock.calls.find(
        ([, name]) => name === 'mongoClient'
      )[2]
      const closeError = new Error('close failed')
      const closeSpy = vi
        .spyOn(client, 'close')
        .mockRejectedValueOnce(closeError)

      await onStop()
      closeSpy.mockRestore()
      await client.close(true)

      expect(logger.error).toHaveBeenCalledWith(
        { err: closeError },
        expect.stringContaining('[onStop][FAILURE]')
      )
    })
  })
})
