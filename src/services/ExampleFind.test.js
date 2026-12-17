import { findAllExampleData, findExampleData } from './ExampleFind.js'

function dbWith(collection) {
  return { collection: vi.fn().mockReturnValue(collection) }
}

describe('#ExampleFind', () => {
  test('findAllExampleData returns all entities', async () => {
    const toArray = vi.fn().mockResolvedValue([{ exampleId: '1' }])
    const db = dbWith({ find: vi.fn().mockReturnValue({ toArray }) })

    expect(await findAllExampleData(db)).toEqual([{ exampleId: '1' }])
  })

  test('findAllExampleData rethrows the same error', async () => {
    const error = new Error('boom')
    const db = dbWith({
      find: vi
        .fn()
        .mockReturnValue({ toArray: vi.fn().mockRejectedValue(error) })
    })

    await expect(findAllExampleData(db)).rejects.toBe(error)
  })

  test('findExampleData returns the entity', async () => {
    const db = dbWith({
      findOne: vi.fn().mockResolvedValue({ exampleId: '1' })
    })

    expect(await findExampleData(db, '1')).toEqual({ exampleId: '1' })
  })

  test('findExampleData returns null when not found', async () => {
    const db = dbWith({ findOne: vi.fn().mockResolvedValue(null) })

    expect(await findExampleData(db, '2')).toBeNull()
  })

  test('findExampleData rethrows the same error', async () => {
    const error = new Error('boom')
    const db = dbWith({ findOne: vi.fn().mockRejectedValue(error) })

    await expect(findExampleData(db, '1')).rejects.toBe(error)
  })
})
