import { translateNow } from '../i18n'

const translatableAttributes = new Set(['alt', 'aria-label', 'placeholder', 'title'])

function translateChild(value) {
  if (typeof value === 'string') return translateNow(value)
  if (Array.isArray(value)) return value.map(translateChild)
  return value
}

export function translateProps(props) {
  if (!props || props['data-i18n-ignore']) return props
  let translatedProps = props
  const update = (key, value) => {
    if (translatedProps === props) translatedProps = { ...props }
    translatedProps[key] = value
  }

  if ('children' in props) {
    const children = translateChild(props.children)
    if (children !== props.children) update('children', children)
  }

  for (const attribute of translatableAttributes) {
    if (typeof props[attribute] === 'string') update(attribute, translateNow(props[attribute]))
  }

  return translatedProps
}
