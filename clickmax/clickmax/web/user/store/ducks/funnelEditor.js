import { FunnelEditorApi } from '@/api'
import _, { merge } from 'lodash'
import { proxy } from 'valtio'

export const edgeSettings = {
  markerEnd: 'marker-normal-state',
  type: 'custom',
  style: {
    strokeWidth: 2,
    stroke: '#B7C2D2',
  }
}

const initialState = {
  filters: [],
  nodes: undefined,
  edges: undefined,
  showMap: false,
  isLoading: false,
  isSuccess: false,
  funnelPath: undefined,
  projectSlug: undefined,
  temp: {
    nodes: [],
    edges: []
  },
  createPage: {
    isTemplateMode: true,
    selectedTemplate: null
  },
  changePage: {
    isTemplateMode: true,
    selectedTemplate: null
  },
  nodeToEdit: undefined,
  showAnalytics: false,
  refetch: false,
}

const state = proxy(initialState)

export const funnelEditorActions = {
  toggleFilter: (value) => {
    const isToggled = state.filters.includes(value)

    if (isToggled) {
      state.filters = [...state.filters].filter(items => items !== value)

      return
    }

    state.filters = [...state.filters, value]
  },

  async getList ({ projectSlug, funnelPath }) {
    state.funnelPath = funnelPath
    state.projectSlug = projectSlug
    state.isLoading = true
    state.refetch = false

    const { nodes, edges } = await FunnelEditorApi.listAll({ projectSlug, funnelPath })

    state.nodes = nodes || []
    state.edges = edges
      ? edges.map((edge) => {
        return { ...edge, ...edgeSettings }
      })
      : []

    state.isLoading = false
  },

  setEdges: (edges) => {
    state.edges = edges
  },

  setFlow: ({ nodes, edges }) => {
    state.temp.nodes = nodes
    state.temp.edges = edges
  },

  async save ({ pageId }) {
    state.isSuccess = false
    state.isLoading = true

    const nodesToAdd = state.temp.nodes.map((node) => {
      if (state.nodes.find(n => n.id === node.id)) {
        return node
      }

      return { ...node, pageId }
    })

    const payload = {
      funnelPath: state.funnelPath,
      projectSlug: state.projectSlug,
      edges: state.temp.edges,
      nodes: nodesToAdd,
    }

    const data = await FunnelEditorApi.save(payload)

    if (!data.error) {
      state.nodes = data.nodes
      state.edges = data.edges.map((edge) => {
        return { ...edge, ...edgeSettings }
      })
      state.temp.nodes = []
      state.temp.edges = []
      state.isSuccess = true
    }

    state.isLoading = false

    return { isSuccess: state.isSuccess }
  },

  setNodeToEdit: ({ nodeId }) => {
    state.nodeToEdit = nodeId
  },

  async changeNode ({ pageId }) {
    state.isSuccess = false
    state.isLoading = true

    const nodesToUpdate = state.temp.nodes.map((node) => {
      if (node.id === state.nodeToEdit) {
        return {
          ...node,
          pageId,
        }
      }

      return node
    })

    const payload = {
      funnelPath: state.funnelPath,
      projectSlug: state.projectSlug,
      edges: state.temp.edges,
      nodes: nodesToUpdate,
    }

    const data = await FunnelEditorApi.save(payload)

    if (!data.error) {
      state.nodes = data.nodes
      state.edges = data.edges.map((edge) => {
        return { ...edge, ...edgeSettings }
      })
      state.temp.nodes = []
      state.temp.edges = []
      state.nodeToEdit = undefined
      state.isSuccess = true
    }

    state.isLoading = false

    return { isSuccess: state.isSuccess }
  },

  toggleMap: () => {
    state.showMap = !state.showMap
  },

  toggleAnalytics: () => {
    state.showAnalytics = !state.showAnalytics
  },

  reset: () => {
    const resetObj = _.cloneDeep(initialState)
    Object.keys(resetObj).forEach((key) => {
      state[key] = resetObj[key]
    })
  },

  setCreatePage: (payload) => {
    const newState = merge(state.createPage, payload)

    state.createPage = newState
  },

  setChangePage: (payload) => {
    const newState = merge(state.changePage, payload)

    state.changePage = newState
  },

  setRefetch: (status = true) => {
    state.refetch = status
  }
}

export { state as funnelEditorStore }
