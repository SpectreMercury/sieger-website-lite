import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime'
import { translateProps } from './translate-props'

export { Fragment }
export const jsx = (type, props, key) => reactJsx(type, translateProps(props), key)
export const jsxs = (type, props, key) => reactJsxs(type, translateProps(props), key)
