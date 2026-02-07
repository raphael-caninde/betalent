export class AlreadyExistsError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'AlreadyExistsError'
  }
}

export class NotFoundError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'NotFoundError'
  }
}

export class DeleteResourceError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'DeleteResourceError'
  }
}

export class CreateResourceError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'CreateResourceError'
  }
}
export class UpdateResourceError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'UpdateResourceError'
  }
}
export class NotAuthenticatedError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'NotAuthenticatedError'
  }
}

export class PermissionDeniedError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'PermissionDeniedError'
  }
}

export class NoFilesUploadedError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'NoFilesUploadedError'
  }
}

export class InvalidOrMissingFilesError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'InvalidOrMissingFilesError'
  }
}

export class InvalidParameterError extends Error {
  constructor(msg: string) {
    super(msg)
    this.name = 'InvalidParameterError'
  }
}
