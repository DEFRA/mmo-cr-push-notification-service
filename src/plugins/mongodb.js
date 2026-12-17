import { MongoClient } from 'mongodb'
import { LockManager } from 'mongo-locks'

import { logError, logInfo } from '#/common/helpers/logging/trace-log.js'

const LOG_JOURNEY = 'SERVICE-LIFECYCLE'
const LOG_ENTITY = 'MONGODB'
const SUCCESS = 'SUCCESS'
const FAILURE = 'FAILURE'

export const mongoDb = {
  plugin: {
    name: 'mongodb',
    version: '1.0.0',
    register: async function (server, options) {
      let client
      let db
      let locker
      const databaseName = options.databaseName

      try {
        logInfo({
          journey: LOG_JOURNEY,
          entity: LOG_ENTITY,
          fn: 'register',
          message: 'STARTING',
          logger: server.logger
        })

        client = await MongoClient.connect(options.mongoUrl, {
          ...options.mongoOptions
        })

        db = client.db(databaseName)
        locker = new LockManager(db.collection('mongo-locks'))

        await createIndexes(db)

        logInfo({
          journey: LOG_JOURNEY,
          entity: LOG_ENTITY,
          fn: 'register',
          message: SUCCESS,
          data: { database: databaseName },
          logger: server.logger
        })
      } catch (error) {
        logError({
          journey: LOG_JOURNEY,
          entity: LOG_ENTITY,
          fn: 'register',
          message: FAILURE,
          error,
          logger: server.logger
        })
        throw error
      }

      server.decorate('server', 'mongoClient', client)
      server.decorate('server', 'db', db)
      server.decorate('server', 'locker', locker)
      server.decorate('request', 'db', () => db, { apply: true })
      server.decorate('request', 'locker', () => locker, { apply: true })

      server.events.on('stop', async () => {
        try {
          await client.close(true)
          logInfo({
            journey: LOG_JOURNEY,
            entity: LOG_ENTITY,
            fn: 'onStop',
            message: SUCCESS,
            logger: server.logger
          })
        } catch (error) {
          logError({
            journey: LOG_JOURNEY,
            entity: LOG_ENTITY,
            fn: 'onStop',
            message: FAILURE,
            error,
            logger: server.logger
          })
        }
      })
    }
  }
}

async function createIndexes(db) {
  await db.collection('mongo-locks').createIndex({ id: 1 })

  // Example of how to create a mongodb index. Remove as required
  await db.collection('example-data').createIndex({ id: 1 })
}
