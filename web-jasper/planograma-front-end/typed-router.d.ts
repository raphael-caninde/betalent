/* eslint-disable */
/* prettier-ignore */
// @ts-nocheck
// It's recommended to commit this file.
// Make sure to add this file to your tsconfig.json file as an "includes" or "files" entry.
declare module 'vue-router/auto-routes' {
    import type {
      RouteRecordInfo,
      ParamValue,
      ParamValueOneOrMore,
      ParamValueZeroOrMore,
      ParamValueZeroOrOne,
    } from 'vue-router'

    export interface RouteNamedMap {
      '/login': RouteRecordInfo<'/login', '/login', Record<never, never>, Record<never, never>>,
      '/esqueceu-a-senha': RouteRecordInfo<'/esqueceu-a-senha', '/esqueceu-a-senha', Record<never, never>, Record<never, never>>,
      '/redefinir-senha': RouteRecordInfo<'/redefinir-senha', '/redefinir-senha', Record<never, never>, Record<never, never>>,

    }
  }