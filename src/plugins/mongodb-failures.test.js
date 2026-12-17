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
      // A fake client keeps this test off the network: a real connection races mongo-locks' un-awaited
      // index build against close() and can surface as an unhandled "client was closed" rejection.
      const { MongoClient } = await import('mongodb')
      const { mongoDb } = await import('./mongodb.js')
      const closeError = new Error('close failed')
      const collection = {
        createIndex: vi.fn().mockResolvedValue('ok'),
        createIndexes: vi.fn().mockResolvedValue(['ok'])
      }
      const client = {
        db: vi.fn(() => ({ collection: vi.fn(() => collection) })),
        close: vi.fn().mockRejectedValue(closeError)
      }
      const connectSpy = vi
        .spyOn(MongoClient, 'connect')
        .mockResolvedValue(client)
      const logger = { info: vi.fn(), error: vi.fn() }
      let onStop
      const fake = {
        logger,
        decorate: vi.fn(),
        events: { on: vi.fn((_event, handler) => (onStop = handler)) }
      }

      await mongoDb.plugin.register(fake, {
        mongoUrl: 'mongodb://fake',
        databaseName: 'x',
        mongoOptions: {}
      })
      await onStop()
      connectSpy.mockRestore()

      expect(client.close).toHaveBeenCalledWith(true)
      expect(logger.error).toHaveBeenCalledWith(
        { err: closeError },
        expect.stringContaining('[onStop][FAILURE]')
      )
    })
  })
})
