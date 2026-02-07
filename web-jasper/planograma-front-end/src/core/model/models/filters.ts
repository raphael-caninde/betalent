export interface FiltersCompanyResponse {
  data: { id: number; name: string }[]
}

export type FiltersStoresResponse = FiltersCompanyResponse

export interface FiltersCategoriesResponse {
  data: { category: string }[]
}

export interface FiltersSubCategoriesResponse {
  data: { section: string }[]
}

export interface FiltersSubSectionResponse {
  data: { section: string }[]
}

export interface FiltersSegmentResponse {
  data: { subsection: string }[]
}

export interface FiltersSubSegmentsResponse {
  data: { group: string }[]
}

export interface FiltersTypeProductsResponse {
  data: { subgroup: string }[]
}
