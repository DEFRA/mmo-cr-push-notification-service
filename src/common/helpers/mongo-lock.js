import { logError } from '#/common/helpers/logging/trace-log.js'

const LOG_JOURNEY = 'LOCKING'
const LOG_ENTITY = 'MONGO-LOCK'
const LOCK_NOT_ACQUIRED = 'LOCK-NOT-ACQUIRED'

export async function acquireLock(locker, resource, logger) {
  try {
    const lock = await locker.lock(resource)
    if (!lock) {
      if (logger) {
        logError({
          journey: LOG_JOURNEY,
          entity: LOG_ENTITY,
          fn: 'acquireLock',
          message: LOCK_NOT_ACQUIRED,
          logger
        })
      }
      return null
    }
    return lock
  } catch (error) {
    logError({
      journey: LOG_JOURNEY,
      entity: LOG_ENTITY,
      fn: 'acquireLock',
      message: 'FAILURE',
      error,
      logger
    })
    throw error
  }
}

export async function requireLock(locker, resource) {
  try {
    const lock = await locker.lock(resource)
    if (!lock) {
      throw new Error(`Failed to acquire lock for ${resource}`)
    }
    return lock
  } catch (error) {
    logError({
      journey: LOG_JOURNEY,
      entity: LOG_ENTITY,
      fn: 'requireLock',
      message: 'FAILURE',
      error
    })
    throw error
  }
}
