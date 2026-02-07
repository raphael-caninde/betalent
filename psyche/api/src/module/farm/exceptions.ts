export class FarmNotFound extends Error {
  override message = 'Farm not found'
  override name = 'FarmNotFound'
}

export class CropNotFound extends Error {
  override message = 'Crop not found'
  override name = 'CropNotFound'
}

export class SeasonNotFound extends Error {
  override message = 'Season not found'
  override name = 'SeasonNotFound'
}

export class FieldPlotNotFound extends Error {
  override message = 'Field plot not Found'
  override name = 'FieldPlotNotFound'
}
