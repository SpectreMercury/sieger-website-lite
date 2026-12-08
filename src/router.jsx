import { Children, createContext, useContext, useEffect, useMemo, useState } from 'react'

const LocationContext = createContext({ pathname: '/' })
const ParamsContext = createContext({})

const currentPath = () => window.location.pathname.replace(/\/$/, '') || '/'

export function BrowserRouter({ children }) {
  const [pathname, setPathname] = useState(currentPath)

  useEffect(() => {
    const update = () => setPathname(currentPath())
    window.addEventListener('popstate', update)
    window.addEventListener('sieger:navigate', update)
    return () => {
      window.removeEventListener('popstate', update)
      window.removeEventListener('sieger:navigate', update)
    }
  }, [])

  const value = useMemo(() => ({ pathname }), [pathname])
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export function useLocation() {
  return useContext(LocationContext)
}

export function useParams() {
  return useContext(ParamsContext)
}

function navigate(to) {
  if (currentPath() === to) return
  window.history.pushState({}, '', to)
  window.dispatchEvent(new Event('sieger:navigate'))
}

export function Link({ to, children, onClick, target, ...props }) {
  const handleClick = (event) => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || target === '_blank') return
    event.preventDefault()
    navigate(to)
  }
  return <a href={to} target={target} onClick={handleClick} {...props}>{children}</a>
}

export function NavLink({ to, className, children, ...props }) {
  const { pathname } = useLocation()
  const isActive = to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`)
  const resolvedClass = typeof className === 'function' ? className({ isActive }) : className
  return <Link to={to} className={resolvedClass} {...props}>{children}</Link>
}

function matchPath(pattern, pathname) {
  if (pattern === '*') return {}
  const routeParts = pattern.split('/').filter(Boolean)
  const pathParts = pathname.split('/').filter(Boolean)
  if (routeParts.length !== pathParts.length) return null
  const params = {}
  for (let index = 0; index < routeParts.length; index += 1) {
    const routePart = routeParts[index]
    const pathPart = pathParts[index]
    if (routePart.startsWith(':')) params[routePart.slice(1)] = decodeURIComponent(pathPart)
    else if (routePart !== pathPart) return null
  }
  return params
}

export function Routes({ children }) {
  const { pathname } = useLocation()
  const routes = Children.toArray(children)
  for (const route of routes) {
    const params = matchPath(route.props.path, pathname)
    if (params !== null) return <ParamsContext.Provider value={params}>{route.props.element}</ParamsContext.Provider>
  }
  return null
}

export function Route() {
  return null
}
