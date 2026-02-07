import { applyTailwind, render } from '../../../test/functions'
import { Icons } from '..'

beforeAll(() => {
  applyTailwind()
})

/**
 * it checks and match svg attributes
 */
function checkAttributes(sut: HTMLElement): void {
  expect(sut.getAttribute('stroke')).toBe('#fff')
  expect(sut.getAttribute('width')).toBe('32')
  expect(sut.getAttribute('height')).toBe('32')
}

/**
 * it checks svg accessibility
 */
function checkAccessibility(sut: HTMLElement): void {
  expect(sut.querySelector('title')).toBeInTheDocument()
  expect(sut.querySelector('title')).toHaveClass('sr-only')
}

describe('<Icons />', () => {
  describe('<MessageQuestionCheckmark />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.MessageQuestionCheckmark />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(
        <Icons.MessageQuestionCheckmark stroke="#fff" width={32} height={32} />,
      )

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<HornTrumped />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.HornTrumped />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.HornTrumped stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<EyeHidden />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.EyeHidden />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.EyeHidden stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<EyeVisible />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.EyeVisible />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.EyeVisible stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<AscendentArrow />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.AscendentArrow />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.AscendentArrow stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<DescendentArrow />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.DescendentArrow />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.DescendentArrow stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<NeutralArrow />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.NeutralArrow />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.NeutralArrow stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<FilterSelect />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.FilterSelect />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.FilterSelect stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<ArrowDown />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.ArrowDown />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.ArrowDown stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<UpArrow />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.UpArrow />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.UpArrow stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<CheckCircle />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.CheckCircle />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.CheckCircle stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Padlock />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Padlock />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Padlock stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<CloseCircle />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.CloseCircle />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.CloseCircle stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Alert />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Alert />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Alert stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<PlusCircle />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.PlusCircle />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.PlusCircle stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Bell />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Bell />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Bell stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Copy />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Copy />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Copy stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Spinner />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Spinner />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Spinner stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Calendar />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Calendar />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Calendar stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<CreditCard />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.CreditCard />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.CreditCard stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Visa />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Visa />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Visa stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Mastercard />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Mastercard />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Mastercard stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Hipercard />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Hipercard />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Hipercard stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Elo />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Elo />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Elo stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<AmericanExpress />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.AmericanExpress />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.AmericanExpress stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Close stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Funnel />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Funnel />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Funnel stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Cloud />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Cloud />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Cloud stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Dashboard />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Dashboard />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Dashboard stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Pages />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Pages />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Pages stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Webhooks />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Webhooks />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Webhooks stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Cloaker />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Cloaker />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Cloaker stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Leads />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Leads />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Leads stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Domains />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Domains />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Domains stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<LetterC />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.LetterC />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.LetterC stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<LetterX />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.LetterX />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.LetterX stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Clickmax />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Clickmax />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Clickmax stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<ClickmaxCut />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.ClickmaxCut />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.ClickmaxCut stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<MiniArrow />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.MiniArrow />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.MiniArrow stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Plus />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Plus />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Plus stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Check />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Check />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Check stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })
  describe('<Dump />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Dump />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Dump stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })
  describe('<Minus />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Minus />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Minus stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })
  describe('<CheckCircleOutline />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.CheckCircleOutline />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(
        <Icons.CheckCircleOutline stroke="#fff" width={32} height={32} />,
      )

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })
  describe('<Paperclip />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Paperclip />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Paperclip stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Share />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Share />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Share stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Duplicate />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Duplicate />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Duplicate stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Edit />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Edit />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Edit stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<List />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.List />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.List stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<File />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.File />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.File stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Inspect />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Inspect />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Inspect stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Settings />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Settings />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Settings stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Delete />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Delete />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Delete stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Inactive />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Inactive />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Inactive stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Active />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Active />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Active stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Export />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Export />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Export stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Filters />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Filters />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Filters stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Search />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Search />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Search stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Modify />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Modify />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Modify stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<Email />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.Email />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.Email stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })

  describe('<WhatsApp />', () => {
    it('should render icon', () => {
      const { getByRole } = render(<Icons.WhatsApp />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAccessibility(sut)
    })

    it('should render icon with custom props', () => {
      const { getByRole } = render(<Icons.WhatsApp stroke="#fff" width={32} height={32} />)

      const sut = getByRole('img')

      expect(sut).toBeInTheDocument()
      checkAttributes(sut)
      checkAccessibility(sut)
    })
  })
})
