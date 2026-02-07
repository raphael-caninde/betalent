import { Button, Label } from '@clickmax/ui'
import { useEditor } from '@grapesjs/react'
import { useEffect, useState } from 'react'
import { EditorColorPicker } from '@/entities/editor/ui/editor-color-picker'
import { PropertyAccordion } from '@/entities/editor/ui/property-accordion'
import { HorizontalSlider } from '@/entities/editor/ui/property-field'
import { usePageContext } from '@/entities/page/model/context'
import { ProductHttpClient } from '@/shared/api/http-client'
import { ProductRepositoryImpl } from '@/shared/api/product-repository'
import { CardSelect } from '@/shared/ui/card-select'
import * as Icons from '@/shared/ui/icons'
import { Input, TextArea } from '@/shared/ui/input'
import { OrderBumpCard } from '@/shared/ui/order-bump-card'
import { Select } from '@/shared/ui/select'
import { Switch } from '@/shared/ui/switch'
import { useCheckoutContext } from '../../use-checkout-context/use-ui-context'
import { CheckoutContainerConfigs } from '../general'
import type { ProductItem } from '../product'

export const CheckoutOrderBump = () => {
  const [selectedRequiredProducts, setSelectedRequiredProducts] = useState<ProductItem[]>([])
  const [selectedProducts, setSelectedProducts] = useState<ProductItem[]>([])

  const [listProduct, setListProduct] = useState<ProductItem[]>([])
  const [allProducts, setAllProducts] = useState<ProductItem[]>([])

  const [showProductsInOptionalSection, setShowProductsInOptionalSection] = useState(false)

  const editor = useEditor()

  const { snapshot: pageSnapshot } = usePageContext()

  const { actions: checkoutActions, snapshot: checkoutSnapshot } = useCheckoutContext()

  const fontsDefault = editor.StyleManager?.getProperty('typography2', 'font-family')?.attributes
    ?.options

  const repo = new ProductRepositoryImpl({ httpClient: ProductHttpClient })

  const productHash = editor.getSelected()?.getAttributes()?.hash

  const updateOrderBumpValues = (required: ProductItem[], optional: ProductItem[]) => {
    const requiredIds = required.map((p) => p.offerId)
    const optionalIds = optional.map((p) => p.offerId)

    checkoutActions.setAllValues({
      'orderBump.required': requiredIds,
      'orderBump.ids': [...requiredIds, ...optionalIds],
    })
  }

  const handleAddOptionalProduct = (product: ProductItem) => {
    const newOptional = [...selectedProducts, product]
    setSelectedProducts(newOptional)
    setListProduct(listProduct.filter((item) => item.offerId !== product.offerId))
    updateOrderBumpValues(selectedRequiredProducts, newOptional)
  }

  const handleRemoveOptionalProduct = (product: ProductItem) => {
    const newOptional = selectedProducts.filter((item) => item.offerId !== product.offerId)
    setSelectedProducts(newOptional)
    setListProduct([...listProduct, product])
    updateOrderBumpValues(selectedRequiredProducts, newOptional)
  }

  const DragOrderBumps = (
    <>
      <div className="mb-12 flex flex-col items-center justify-center px-4">
        <p className="mb-5 w-full text-start font-inter font-semibold text-xs uppercase leading-[150%] tracking-[1%]">
          Order Bumps para compra opcional
        </p>
        {selectedProducts.length ? (
          selectedProducts.map((item) => (
            <OrderBumpCard
              key={item.offerId}
              product={item}
              isSelected
              onSelect={() => {
                handleRemoveOptionalProduct(item)
              }}
            />
          ))
        ) : (
          <p className="-tracking-[0.5px] mb-6 text-center font-manrope font-semibold text-[#717984] text-[13px]">
            Você ainda não vinculou nenhum produto
          </p>
        )}
        <Button
          onClick={() => setShowProductsInOptionalSection(!showProductsInOptionalSection)}
          className="border border-[#B7C2D2] px-[30px] py-4"
        >
          <p className="font-manrope font-semibold text-[#363940] text-[13px] leading-[120%]">
            {selectedProducts.length ? 'Editar' : 'Vincular order bumps opcionais'}
          </p>
        </Button>
      </div>

      {showProductsInOptionalSection && (
        <div className="mb-12 flex flex-col items-center justify-center px-4">
          <p className="mb-5 w-full text-start font-inter font-semibold text-xs uppercase leading-[150%] tracking-[1%]">
            Produtos Cadastrados
          </p>
          {listProduct.length === 0 ? (
            selectedProducts.length > 0 ? (
              <p className="mb-4 text-center font-inter text-[12px] text-gray-600 leading-[130%]">
                <span className="font-bold">
                  Você já adicionou todos os produtos disponíveis como Order Bump.
                </span>{' '}
                <br />
                Nenhum outro produto está disponível para ser adicionado agora.
              </p>
            ) : (
              <p className="mb-4 text-center font-inter text-[12px] text-gray-600 leading-[130%]">
                <span className="font-bold">
                  Nenhum produto disponível para Order Bump no momento.
                </span>{' '}
                <br />
                Esta opção ficará disponível após o cadastro de outros produtos.
              </p>
            )
          ) : (
            listProduct.map((item) => (
              <OrderBumpCard
                key={item.id}
                product={item}
                isSelected={false}
                onSelect={() => {
                  handleAddOptionalProduct(item)
                }}
              />
            ))
          )}
        </div>
      )}
    </>
  )

  useEffect(() => {
    const fetchData = async () => {
      const response = await repo.list({
        projectId: pageSnapshot.show.data!.projectId,
      })

      const newProducts = response.data
        .filter((product) => product.productType !== 'external')
        .flatMap((productMap) =>
          productMap.offers.map((offer, offerIndex) => ({
            id: productMap.id,
            hash: offer.hash,
            value: offer.newPrice ? offer.newPrice : offer.originalPrice,
            srcImage: offer.thumbnail,
            name: offer.name,
            offerId: offer.id,
            variation: offerIndex + 1,
            isRecurrent: offer.isRecurrent,
          })),
        )

      const mainProduct = newProducts.find((productList) => productList.hash === productHash)

      const filteredProducts = newProducts.filter(
        (productList) =>
          productList.hash !== productHash &&
          !(mainProduct && !mainProduct.isRecurrent && productList.isRecurrent),
      )

      setAllProducts(filteredProducts)

      setListProduct(filteredProducts)
    }

    if (pageSnapshot.show.data!.projectId && repo) {
      void fetchData()
    }
  }, [])

  useEffect(() => {
    const all = allProducts ?? []
    const requiredIds = checkoutSnapshot.orderBump?.required ?? []
    const allIds = checkoutSnapshot.orderBump?.ids ?? []

    const requiredProducts = all.filter((product) => requiredIds.includes(product.offerId))
    const optionalProducts = all.filter(
      (product) => allIds.includes(product.offerId) && !requiredIds.includes(product.offerId),
    )
    const availableProducts = all.filter((product) => !allIds.includes(product.offerId))

    setSelectedRequiredProducts(requiredProducts)
    setSelectedProducts(optionalProducts)
    setListProduct(availableProducts)
  }, [allProducts])

  return (
    <div className="overflow-auto py-6" style={{ height: 'calc(100vh - 250px)' }}>
      <div className="flex items-center justify-between px-4 py-6">
        <Label
          htmlFor="order-bump-switch"
          className="cursor-pointer font-extrabold font-manrope text-xs uppercase"
        >
          Order bumps
        </Label>
        <Switch
          id="order-bump-switch"
          checked={checkoutSnapshot.orderBump.showOrderBump}
          onCheckedChange={(e) => {
            checkoutActions.setValue('orderBump.showOrderBump', e)
          }}
          className="cursor-pointer"
        />
      </div>

      {checkoutSnapshot.orderBump.showOrderBump ? (
        <>
          {DragOrderBumps}
          {checkoutSnapshot.orderBump.ids.length ? (
            <>
              <div className="flex flex-col gap-4 border-t border-t-gray-300 px-4 py-6">
                <h3 className="font-extrabold font-manrope text-xs uppercase">Estilo do card</h3>
                <CardSelect
                  onSelect={(value) => {
                    checkoutActions.setValue('orderBump.cardStyle', value)
                  }}
                  options={[
                    {
                      icon: <Icons.CardClassic />,
                      label: 'Clássico',
                      value: 'classic',
                    },
                    {
                      icon: <Icons.CardModern />,
                      label: 'Moderno',
                      value: 'modern',
                    },
                  ]}
                  value={checkoutSnapshot.orderBump.cardStyle}
                />
              </div>

              <div className="flex flex-col gap-2 border-t border-t-gray-300 px-4 py-6">
                <Label
                  htmlFor="header-description"
                  className="font-extrabold font-manrope text-xs uppercase"
                >
                  Descrição do Topo
                </Label>
                <TextArea
                  id="header-description"
                  value={checkoutSnapshot.orderBump.headerDescription}
                  onChange={(e) => {
                    checkoutActions.setValue('orderBump.headerDescription', e.target.value)
                  }}
                  className="w-full"
                  rows={3}
                />
              </div>

              <div className="flex items-center justify-between border-t border-t-gray-300 px-4 py-6">
                <h3 className="font-extrabold font-manrope text-xs uppercase">Imagem</h3>
                <Switch
                  checked={checkoutSnapshot.orderBump.showImage}
                  onCheckedChange={(e) => {
                    checkoutActions.setValue('orderBump.showImage', e)
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between border-t border-t-gray-300 px-4 py-6">
                  <h3 className="font-extrabold font-manrope text-xs uppercase">Descrição</h3>
                  <Switch
                    checked={checkoutSnapshot.orderBump.showDescription}
                    onCheckedChange={(e) => {
                      checkoutActions.setValue('orderBump.showDescription', e)
                    }}
                  />
                </div>

                {/* {checkoutSnapshot.orderBump.showDescription ? (
									<div className='px-4'>
										<CheckoutContainerConfigs
											name='Produto'
											canClear={false}
											elementToRender={
												<Input
													type='text'
													value={checkoutSnapshot.summary.titleText}
													onChange={(e) => {
														checkoutActions.setValue(
															'summary.titleText',
															e.target.value
														)
													}}
												/>
											}
										/>
									</div>
								) : null} */}
              </div>

              <PropertyAccordion summary="Cor" hasValue={false} contentClassName="px-4">
                <CheckoutContainerConfigs
                  name="Fundo"
                  canClear={false}
                  elementToRender={
                    <EditorColorPicker
                      value={checkoutSnapshot.orderBump.backgroundColor}
                      onValueChange={(e) => {
                        return checkoutActions.setValue('orderBump.backgroundColor', e)
                      }}
                      styleGuideColors={[]}
                    />
                  }
                />
                <CheckoutContainerConfigs
                  name="Borda"
                  canClear={false}
                  elementToRender={
                    <EditorColorPicker
                      value={checkoutSnapshot.orderBump.borderColor}
                      onValueChange={(e) => {
                        return checkoutActions.setValue('orderBump.borderColor', e)
                      }}
                      styleGuideColors={[]}
                    />
                  }
                />
              </PropertyAccordion>

              <PropertyAccordion summary="Tipografia" hasValue={false} contentClassName="px-4">
                <CheckoutContainerConfigs
                  name="Familia"
                  canClear={false}
                  elementToRender={
                    <Select
                      value={checkoutSnapshot.orderBump.typography.fontFamily}
                      options={
                        fontsDefault?.map((font) => ({
                          label: font.label,
                          value: font.id,
                        })) || []
                      }
                      onValueChange={(e) => {
                        checkoutActions.setValue('orderBump.typography.fontFamily', e)
                      }}
                    />
                  }
                />
                <CheckoutContainerConfigs
                  name="Tamanho título"
                  canClear={false}
                  elementToRender={
                    <HorizontalSlider
                      min={0}
                      max={100}
                      step={1}
                      value={checkoutSnapshot.orderBump.typography.fontSize}
                      units={['px', '%']}
                      onChange={(value: string, unit: string): void => {
                        checkoutActions.setValue('orderBump.typography.fontSize', `${value}${unit}`)
                      }}
                      defaultUnit={'px'}
                    />
                  }
                />
                <CheckoutContainerConfigs
                  name="Cor título"
                  canClear={false}
                  elementToRender={
                    <EditorColorPicker
                      value={checkoutSnapshot.orderBump.typography.titleColor}
                      onValueChange={(e) => {
                        return checkoutActions.setValue('orderBump.typography.titleColor', e)
                      }}
                      styleGuideColors={[]}
                    />
                  }
                />
                <CheckoutContainerConfigs
                  name="Tamanho descrição"
                  canClear={false}
                  elementToRender={
                    <HorizontalSlider
                      min={0}
                      max={100}
                      step={1}
                      value={checkoutSnapshot.orderBump.typography.descriptionFontSize}
                      units={['px', '%']}
                      onChange={(value: string, unit: string): void => {
                        checkoutActions.setValue(
                          'orderBump.typography.descriptionFontSize',
                          `${value}${unit}`,
                        )
                      }}
                      defaultUnit={'px'}
                    />
                  }
                />
                <CheckoutContainerConfigs
                  name="Cor descrição"
                  canClear={false}
                  elementToRender={
                    <EditorColorPicker
                      value={checkoutSnapshot.orderBump.typography.descriptionColor}
                      onValueChange={(e) => {
                        return checkoutActions.setValue('orderBump.typography.descriptionColor', e)
                      }}
                      styleGuideColors={[]}
                    />
                  }
                />
              </PropertyAccordion>

              <PropertyAccordion summary="Preço" hasValue={false} contentClassName="px-4">
                <CheckoutContainerConfigs
                  name="Cor base"
                  canClear={false}
                  elementToRender={
                    <EditorColorPicker
                      value={checkoutSnapshot.orderBump.price.baseColor}
                      onValueChange={(e) => {
                        return checkoutActions.setValue('orderBump.price.baseColor', e)
                      }}
                      styleGuideColors={[]}
                    />
                  }
                />
                <CheckoutContainerConfigs
                  name="Cor preço inicial"
                  canClear={false}
                  elementToRender={
                    <EditorColorPicker
                      value={checkoutSnapshot.orderBump.price.initBaseColor}
                      onValueChange={(e) => {
                        return checkoutActions.setValue('orderBump.price.initBaseColor', e)
                      }}
                      styleGuideColors={[]}
                    />
                  }
                />
                <CheckoutContainerConfigs
                  name="Cor valor"
                  canClear={false}
                  elementToRender={
                    <EditorColorPicker
                      value={checkoutSnapshot.orderBump.price.valueColor}
                      onValueChange={(e) => {
                        return checkoutActions.setValue('orderBump.price.valueColor', e)
                      }}
                      styleGuideColors={[]}
                    />
                  }
                />
              </PropertyAccordion>

              <div>
                <div className="flex items-center justify-between border-t border-t-gray-300 px-4 py-6">
                  <h3 className="font-extrabold font-manrope text-xs uppercase">
                    Título de categoria
                  </h3>
                  <Switch
                    checked={checkoutSnapshot.summary.showCategoryTitle}
                    onCheckedChange={(e) => {
                      checkoutActions.setValue('summary.showCategoryTitle', e)
                    }}
                  />
                </div>

                {checkoutSnapshot.product.categoryTitle.show ? (
                  <div className="px-4">
                    <CheckoutContainerConfigs
                      name="Texto"
                      canClear={false}
                      elementToRender={
                        <Input
                          type="text"
                          value={checkoutSnapshot.summary.titleText}
                          onChange={(e) => {
                            checkoutActions.setValue('summary.titleText', e.target.value)
                          }}
                        />
                      }
                    />
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
