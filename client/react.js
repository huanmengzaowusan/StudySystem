/**
 * React 运行时入口：宿主通过 require('react') 注入 React，各功能模块从这里取常用 hooks。
 */
import React from 'react'

export const h = React.createElement
export const useCallback = React.useCallback
export const useEffect = React.useEffect
export const useMemo = React.useMemo
export const useRef = React.useRef
export const useState = React.useState
