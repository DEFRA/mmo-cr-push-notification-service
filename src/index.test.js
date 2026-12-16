const startServer = vi.hoisted(() => vi.fn().mockResolvedValue({}))
vi.mock('#/common/helpers/start-server.js', () => ({ startServer }))

describe('#index', () => {
  test('starts the server and registers an unhandledRejection handler', async () => {
    const onSpy = vi.spyOn(process, 'on').mockImplementation(() => process)
    const previousExitCode = process.exitCode

    await import('./index.js')

    expect(startServer).toHaveBeenCalled()
    const call = onSpy.mock.calls.find(
      ([name]) => name === 'unhandledRejection'
    )
    expect(call).toBeDefined()

    call[1](new Error('unhandled'))
    expect(process.exitCode).toBe(1)

    process.exitCode = previousExitCode
    onSpy.mockRestore()
  })
})
