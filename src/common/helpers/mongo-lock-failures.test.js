import { acquireLock, requireLock } from './mongo-lock.js'

describe('Lock Functions failures', () => {
  let locker
  let logger

  beforeEach(() => {
    locker = { lock: vi.fn() }
    logger = { error: vi.fn() }
  })

  describe('lock failures', () => {
    test('acquireLock should log and rethrow the same error', async () => {
      const error = new Error('lock backend down')
      locker.lock.mockRejectedValue(error)
      logger.error = vi.fn()

      await expect(acquireLock(locker, 'r', logger)).rejects.toBe(error)
      expect(logger.error).toHaveBeenCalledWith(
        { err: error },
        expect.stringContaining('[acquireLock][FAILURE]')
      )
    })

    test('acquireLock should return null without a logger', async () => {
      locker.lock.mockResolvedValue(null)

      expect(await acquireLock(locker, 'r')).toBeNull()
    })

    test('requireLock should rethrow the same error from the locker', async () => {
      const error = new Error('lock backend down')
      locker.lock.mockRejectedValue(error)

      await expect(requireLock(locker, 'r')).rejects.toBe(error)
    })
  })
})
