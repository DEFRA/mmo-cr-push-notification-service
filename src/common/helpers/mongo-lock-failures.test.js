const mockLogger = vi.hoisted(() => ({ error: vi.fn() }))
vi.mock('#/common/helpers/logging/logger.js', () => ({
  createLogger: () => mockLogger
}))

import { acquireLock, requireLock } from './mongo-lock.js'

describe('Lock Functions failures', () => {
  let locker
  let logger

  beforeEach(() => {
    locker = { lock: vi.fn() }
    logger = { error: vi.fn() }
    mockLogger.error.mockClear()
  })

  describe('lock failures', () => {
    test('acquireLock should log and rethrow the same error', async () => {
      const error = new Error('lock backend down')
      locker.lock.mockRejectedValue(error)
      logger.error = vi.fn()

      await expect(acquireLock(locker, 'r', logger)).rejects.toBe(error)
      expect(logger.error).toHaveBeenCalledWith(
        expect.objectContaining({ err: expect.any(Error) }),
        '[LOCKING][MONGO-LOCK][acquireLock][FAILURE][Error][lock backend down]'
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

    test('requireLock should log the failure without the resource', async () => {
      locker.lock.mockResolvedValue(null)

      await expect(requireLock(locker, 'secret-resource')).rejects.toThrow(
        'Failed to acquire lock for secret-resource'
      )
      expect(mockLogger.error).toHaveBeenCalledTimes(1)
      expect(mockLogger.error).toHaveBeenCalledWith(
        '[LOCKING][MONGO-LOCK][requireLock][LOCK-NOT-ACQUIRED]'
      )
      expect(mockLogger.error.mock.calls[0][0]).not.toContain('secret-resource')
    })
  })
})
