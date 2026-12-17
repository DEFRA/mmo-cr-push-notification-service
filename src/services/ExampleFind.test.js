const mockLogger = vi.hoisted(() => ({
  debug: vi.fn(),
  error: vi.fn()
}))
vi.mock('#/common/helpers/logging/logger.js', () => ({
  createLogger: () => mockLogger
}))

import { findAllExampleData, findExampleData } from './ExampleFind.js'

const SECRET_ID = 'secret-id'

function dbWith(collection) {
  return { collection: vi.fn().mockReturnValue(collection) }
}

describe('#ExampleFind', () => {
  beforeEach(() => {
    mockLogger.debug.mockClear()
    mockLogger.error.mockClear()
  })

  test('findAllExampleData returns all entities', async () => {
    const toArray = vi.fn().mockResolvedValue([{ exampleId: '1' }])
    const db = dbWith({ find: vi.fn().mockReturnValue({ toArray }) })

    expect(await findAllExampleData(db)).toEqual([{ exampleId: '1' }])
    expect(mockLogger.debug).toHaveBeenCalledWith(
      '[PERSISTENCE][EXAMPLE-DATA][findAllExampleData][SUCCESS][{"count":1}]'
    )
  })

  test('findAllExampleData rethrows the same error', async () => {
    const error = new Error('boom')
    const db = dbWith({
      find: vi
        .fn()
        .mockReturnValue({ toArray: vi.fn().mockRejectedValue(error) })
    })

    await expect(findAllExampleData(db)).rejects.toBe(error)
    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.objectContaining({ err: expect.any(Error) }),
      '[PERSISTENCE][EXAMPLE-DATA][findAllExampleData][FAILURE][Error][boom]'
    )
  })

  test('findExampleData returns the entity', async () => {
    const db = dbWith({
      findOne: vi.fn().mockResolvedValue({ exampleId: '1' })
    })

    expect(await findExampleData(db, SECRET_ID)).toEqual({ exampleId: '1' })
    expect(mockLogger.debug).toHaveBeenCalledWith(
      '[PERSISTENCE][EXAMPLE-DATA][findExampleData][SUCCESS][{"found":true}]'
    )
    expect(mockLogger.debug.mock.calls[0][0]).not.toContain(SECRET_ID)
  })

  test('findExampleData returns null when not found', async () => {
    const db = dbWith({ findOne: vi.fn().mockResolvedValue(null) })

    expect(await findExampleData(db, '2')).toBeNull()
    expect(mockLogger.debug).toHaveBeenCalledWith(
      '[PERSISTENCE][EXAMPLE-DATA][findExampleData][SUCCESS][{"found":false}]'
    )
  })

  test('findExampleData rethrows the same error', async () => {
    const error = new Error('boom')
    const db = dbWith({ findOne: vi.fn().mockRejectedValue(error) })

    await expect(findExampleData(db, SECRET_ID)).rejects.toBe(error)
    expect(mockLogger.error).toHaveBeenCalledWith(
      expect.objectContaining({ err: expect.any(Error) }),
      '[PERSISTENCE][EXAMPLE-DATA][findExampleData][FAILURE][Error][boom]'
    )
    expect(mockLogger.error.mock.calls[0][1]).not.toContain(SECRET_ID)
  })
})
