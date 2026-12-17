const startServer = vi.hoisted(() => vi.fn().mockResolvedValue({}))
vi.mock('#/common/helpers/start-server.js', () => ({ startServer }))

const mockLogger = vi.hoisted(() => ({ error: vi.fn() }))
vi.mock('#/common/helpers/logging/logger.js', () => ({
  createLogger: () => mockLogger
}))

describe('#index', () => {
  test('starts the server and registers an unhandledRejection handler', async () => {
    const onSpy = vi.spyOn(process, 'on').mockImplementation(() => process)
    const previousExitCode = process.exitCode

    try {
      await import('./index.js')

      expect(startServer).toHaveBeenCalled()
      const call = onSpy.mock.calls.find(
        ([name]) => name === 'unhandledRejection'
      )
      expect(call).toBeDefined()

      call[1](new Error('unhandled secret-detail'))
      expect(process.exitCode).toBe(1)
      expect(mockLogger.error).toHaveBeenCalledTimes(1)
      const [{ err }, message] = mockLogger.error.mock.calls[0]
      expect(err).toBeInstanceOf(Error)
      expect(message).toBe(
        '[SERVICE-LIFECYCLE][PROCESS][unhandledRejection][FAILURE][Error][unhandled secret-detail]'
      )
    } finally {
      process.exitCode = previousExitCode
      onSpy.mockRestore()
    }
  })
})
