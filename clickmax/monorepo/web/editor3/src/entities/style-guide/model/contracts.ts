import type { Border } from './config/border'
import type { Button } from './config/button'
import type { Colors } from './config/colors'
import type { Corner } from './config/corner'
import type { Shadow } from './config/shadow'
import type { Typography } from './config/typography'

export interface StyleGuide {
  typography: {
    headline: Typography
    subheadline: Typography
    content: Typography
  }
  colors: Colors
  shadows: Array<Shadow>
  borders: Array<Border>
  corners: Array<Corner>
  buttons: Array<Button>
}
