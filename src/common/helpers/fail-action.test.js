import { failAction } from './fail-action.js'

describe('#fail-action', () => {
  test('Should throw expected error', () => {
    const mockRequest = {}
    const mockToolkit = {}
    const mockError = Error('Something terrible has happened!')

    expect(() => failAction(mockRequest, mockToolkit, mockError)).toThrow(
      'Something terrible has happened!'
    )
  })

  test('Should rethrow the same error when it has validation details', () => {
    const error = Object.assign(new Error('"x" is required'), {
      name: 'ValidationError',
      details: [{}, {}]
    })

    expect(() => failAction({}, {}, error)).toThrow(error)
  })

  test('Should log only the error type and issue count', () => {
    const logger = { warn: vi.fn() }
    const error = Object.assign(new Error('"exampleId" must be secret-value'), {
      name: 'ValidationError',
      details: [{}, {}]
    })

    expect(() => failAction({ logger }, {}, error)).toThrow(error)
    expect(logger.warn).toHaveBeenCalledTimes(1)
    const [message] = logger.warn.mock.calls[0]
    expect(message).toBe(
      '[REQUEST-VALIDATION][REQUEST][failAction][FAILURE][{"errorType":"ValidationError","issueCount":2}]'
    )
    expect(message).not.toContain('must be secret-value')
    expect(message).not.toContain('exampleId')
  })

  test('Should rethrow when the error is undefined', () => {
    expect(() => failAction({}, {}, undefined)).toThrow()
  })
})
