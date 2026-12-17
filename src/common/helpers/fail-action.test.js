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

  test('Should rethrow when the error is undefined', () => {
    expect(() => failAction({}, {}, undefined)).toThrow()
  })
})
