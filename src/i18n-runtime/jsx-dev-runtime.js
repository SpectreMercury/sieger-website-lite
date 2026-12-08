import { Fragment, jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime'
import { translateProps } from './translate-props'

export { Fragment }
export const jsxDEV = (type, props, key, isStaticChildren, source, self) => (
  reactJsxDEV(type, translateProps(props), key, isStaticChildren, source, self)
)
