import { config } from '#/config.js'

import { createServer } from '#/server.js'
import { logError, logInfo } from '#/common/helpers/logging/trace-log.js'

const LOG_JOURNEY = 'SERVICE-LIFECYCLE'
const LOG_ENTITY = 'SERVER'

export async function startServer() {
  let server
  try {
    server = await createServer()
    await server.start()
  } catch (error) {
    logError({
      journey: LOG_JOURNEY,
      entity: LOG_ENTITY,
      fn: 'startServer',
      message: 'FAILURE',
      error,
      logger: server?.logger
    })
    throw error
  }

  logInfo({
    journey: LOG_JOURNEY,
    entity: LOG_ENTITY,
    fn: 'startServer',
    message: 'SUCCESS',
    data: { port: config.get('port') },
    logger: server.logger
  })

  return server
}
