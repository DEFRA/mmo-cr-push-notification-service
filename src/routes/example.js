import Boom from '@hapi/boom'
import { logWarn } from '#/common/helpers/logging/trace-log.js'
import { findAllExampleData, findExampleData } from '#/services/ExampleFind.js'

export const example = [
  {
    method: 'GET',
    path: '/example',
    handler: async (request, h) => {
      const entities = await findAllExampleData(request.db)
      return h.response(entities)
    }
  },
  {
    method: 'GET',
    path: '/example/{exampleId}',
    handler: async (request, h) => {
      const entity = await findExampleData(request.db, request.params.exampleId)

      if (!entity) {
        logWarn({
          journey: 'EXAMPLE',
          entity: 'EXAMPLE-DATA',
          fn: 'getExampleById',
          message: 'NOT-FOUND',
          data: { statusCode: 404 },
          logger: request.logger
        })
        return Boom.notFound()
      }

      return h.response(entity)
    }
  }
]
