import { logDebug, logError } from '#/common/helpers/logging/trace-log.js'

const LOG_JOURNEY = 'PERSISTENCE'
const LOG_ENTITY = 'EXAMPLE-DATA'
const SUCCESS = 'SUCCESS'
const FAILURE = 'FAILURE'

export async function findAllExampleData(db) {
  try {
    const entities = await db
      .collection('example-data')
      .find({}, { projection: { _id: 0 } })
      .toArray()
    logDebug({
      journey: LOG_JOURNEY,
      entity: LOG_ENTITY,
      fn: 'findAllExampleData',
      message: SUCCESS,
      data: { count: entities.length }
    })
    return entities
  } catch (error) {
    logError({
      journey: LOG_JOURNEY,
      entity: LOG_ENTITY,
      fn: 'findAllExampleData',
      message: FAILURE,
      error
    })
    throw error
  }
}

export async function findExampleData(db, id) {
  try {
    const entity = await db
      .collection('example-data')
      .findOne({ exampleId: id }, { projection: { _id: 0 } })
    logDebug({
      journey: LOG_JOURNEY,
      entity: LOG_ENTITY,
      fn: 'findExampleData',
      message: SUCCESS,
      data: { found: Boolean(entity) }
    })
    return entity
  } catch (error) {
    logError({
      journey: LOG_JOURNEY,
      entity: LOG_ENTITY,
      fn: 'findExampleData',
      message: FAILURE,
      error
    })
    throw error
  }
}
