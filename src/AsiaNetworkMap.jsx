import { useEffect, useMemo, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import { EffectScatterChart, LinesChart } from 'echarts/charts'
import { GeoComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import asiaMap from './asia-map.json'
import { useLanguage } from './i18n'

echarts.use([EffectScatterChart, LinesChart, GeoComponent, TooltipComponent, CanvasRenderer])

const MAP_NAME = 'sieger-asia-network'

export const deliveryHubs = [
  { city: 'Tokyo', country: 'Japan', coordinates: [139.6917, 35.6895], labelPosition: 'right' },
  { city: 'Shanghai', country: 'China', coordinates: [121.4737, 31.2304], labelPosition: 'right' },
  { city: 'Hong Kong', country: 'China', coordinates: [114.1694, 22.3193], labelPosition: 'right' },
  { city: 'Singapore', country: 'Singapore', coordinates: [103.8198, 1.3521], labelPosition: 'right' },
  { city: 'Dubai', country: 'United Arab Emirates', coordinates: [55.2708, 25.2048], labelPosition: 'left' },
]

const coordinatesByCity = Object.fromEntries(deliveryHubs.map((hub) => [hub.city, hub.coordinates]))

const networkRoutes = [
  ['Dubai', 'Hong Kong'],
  ['Singapore', 'Hong Kong'],
  ['Hong Kong', 'Shanghai'],
  ['Shanghai', 'Tokyo'],
]

const interfaceCopy = {
  zh: { hint: '拖动浏览 · 滚轮缩放', hub: '区域交付中心', selector: '选择交付中心' },
  'zh-Hant': { hint: '拖動瀏覽 · 滾輪縮放', hub: '區域交付中心', selector: '選擇交付中心' },
  en: { hint: 'Drag to explore · Scroll to zoom', hub: 'Regional delivery hub', selector: 'Choose delivery hub' },
  ja: { hint: 'ドラッグで移動 · スクロールで拡大', hub: '地域デリバリー拠点', selector: '拠点を選択' },
  ar: { hint: 'اسحب للاستكشاف · مرّر للتكبير', hub: 'مركز التسليم الإقليمي', selector: 'اختر مركز التسليم' },
}

function mapOption(activeHub, language) {
  const copy = interfaceCopy[language] || interfaceCopy.en
  return {
    backgroundColor: 'transparent',
    animationDuration: 900,
    animationEasing: 'cubicOut',
    aria: {
      enabled: true,
      description: `${copy.hub}: ${deliveryHubs.map((hub) => hub.city).join(', ')}`,
    },
    tooltip: {
      trigger: 'item',
      confine: true,
      borderWidth: 0,
      padding: [10, 13],
      backgroundColor: 'rgba(3, 42, 78, .94)',
      textStyle: {
        color: '#fff',
        fontFamily: 'Noto Sans SC, sans-serif',
        fontSize: 12,
      },
      formatter: (params) => params.seriesId === 'delivery-hubs'
        ? `<span style="color:#79c9ec;font-size:10px;letter-spacing:.08em">${copy.hub}</span><br/><strong>${params.name}</strong>`
        : '',
    },
    geo: {
      map: MAP_NAME,
      roam: true,
      silent: false,
      left: 18,
      right: 18,
      top: 18,
      bottom: 18,
      center: [92, 26],
      zoom: 1.08,
      scaleLimit: { min: 1, max: 5 },
      boundingCoords: [[20, 64], [160, -15]],
      label: { show: false },
      itemStyle: {
        areaColor: '#d8e7f2',
        borderColor: '#9ebbd2',
        borderWidth: 0.7,
        shadowColor: 'rgba(13, 79, 145, .08)',
        shadowBlur: 4,
      },
      emphasis: {
        disabled: false,
        label: { show: false },
        itemStyle: {
          areaColor: '#c4dbea',
          borderColor: '#2f79c8',
          borderWidth: 1,
        },
      },
      select: { disabled: true },
    },
    series: [
      {
        id: 'network-lines',
        name: 'Delivery network',
        type: 'lines',
        coordinateSystem: 'geo',
        z: 2,
        silent: true,
        effect: {
          show: true,
          period: 5.2,
          trailLength: 0.14,
          symbol: 'circle',
          symbolSize: 4,
          color: '#2f8ef4',
        },
        lineStyle: {
          color: '#2f8ef4',
          width: 1.3,
          opacity: 0.8,
          type: 'dashed',
          curveness: 0.14,
        },
        data: networkRoutes.map(([from, to]) => ({
          fromName: from,
          toName: to,
          coords: [coordinatesByCity[from], coordinatesByCity[to]],
        })),
      },
      {
        id: 'delivery-hubs',
        name: copy.hub,
        type: 'effectScatter',
        coordinateSystem: 'geo',
        z: 3,
        showEffectOn: 'render',
        rippleEffect: {
          period: 3.8,
          scale: 3.3,
          brushType: 'stroke',
        },
        symbol: 'circle',
        symbolSize: (_, params) => params.name === activeHub ? 13 : 8,
        itemStyle: {
          color: (params) => params.name === activeHub ? '#2f8ef4' : '#0d4f91',
          borderColor: '#edf6fb',
          borderWidth: 2,
          shadowColor: 'rgba(47, 142, 244, .35)',
          shadowBlur: 8,
        },
        emphasis: { scale: 1.25 },
        label: {
          show: true,
          formatter: '{b}',
          color: '#163d62',
          fontFamily: 'Noto Sans SC, sans-serif',
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: 1,
          padding: [4, 6],
          backgroundColor: 'rgba(234, 242, 248, .9)',
        },
        data: deliveryHubs.map((hub) => ({
          name: hub.city,
          value: [...hub.coordinates, hub.city === activeHub ? 2 : 1],
          label: { position: hub.labelPosition, distance: 8 },
        })),
      },
    ],
  }
}

function HubSelector({ activeHub, label, onHubChange }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape' || !open) return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const openMenu = () => {
    setOpen(true)
    requestAnimationFrame(() => rootRef.current?.querySelector('[aria-selected="true"]')?.focus())
  }

  const handleTriggerKeyDown = (event) => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
    event.preventDefault()
    openMenu()
  }

  const handleOptionKeyDown = (event, index) => {
    const options = [...rootRef.current.querySelectorAll('[role="option"]')]
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      options[(index + direction + options.length) % options.length]?.focus()
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      options[event.key === 'Home' ? 0 : options.length - 1]?.focus()
    }
  }

  const chooseHub = (city) => {
    onHubChange(city)
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div className="map-hub-select" ref={rootRef}>
      <button
        className="map-hub-trigger"
        type="button"
        ref={triggerRef}
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="map-hub-options"
        onClick={() => open ? setOpen(false) : openMenu()}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{activeHub}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 6 4.5 4 4.5-4" /></svg>
      </button>
      <div className={`map-hub-menu ${open ? 'is-open' : ''}`} id="map-hub-options" role="listbox" aria-label={label}>
        {deliveryHubs.map((hub, index) => (
          <button
            type="button"
            role="option"
            aria-selected={hub.city === activeHub}
            tabIndex={open ? 0 : -1}
            key={hub.city}
            onClick={() => chooseHub(hub.city)}
            onKeyDown={(event) => handleOptionKeyDown(event, index)}
          >
            <span className="map-hub-check" aria-hidden="true" />
            <span>{hub.city}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function AsiaNetworkMap({ activeHub, onHubChange }) {
  const chartElement = useRef(null)
  const chartInstance = useRef(null)
  const selectHub = useRef(onHubChange)
  const { language } = useLanguage()
  const copy = useMemo(() => interfaceCopy[language] || interfaceCopy.en, [language])

  useEffect(() => {
    selectHub.current = onHubChange
  }, [onHubChange])

  useEffect(() => {
    if (!echarts.getMap(MAP_NAME)) echarts.registerMap(MAP_NAME, asiaMap)
    const chart = echarts.init(chartElement.current, null, { renderer: 'canvas' })
    chartInstance.current = chart

    const handleHubInteraction = (params) => {
      if (params.seriesId === 'delivery-hubs' && params.name) selectHub.current(params.name)
    }
    chart.on('mouseover', handleHubInteraction)
    chart.on('click', handleHubInteraction)

    const resizeObserver = new ResizeObserver(() => chart.resize())
    resizeObserver.observe(chartElement.current)

    let isMapVisible = false
    const syncAnimationState = () => {
      const animation = chart.getZr().animation
      if (isMapVisible && !document.hidden) animation.resume()
      else animation.pause()
    }
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      isMapVisible = entry.isIntersecting
      syncAnimationState()
    }, { rootMargin: '160px 0px', threshold: 0.01 })
    visibilityObserver.observe(chartElement.current)
    document.addEventListener('visibilitychange', syncAnimationState)

    return () => {
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      document.removeEventListener('visibilitychange', syncAnimationState)
      chart.off('mouseover', handleHubInteraction)
      chart.off('click', handleHubInteraction)
      chart.dispose()
      chartInstance.current = null
    }
  }, [])

  useEffect(() => {
    chartInstance.current?.setOption(mapOption(activeHub, language), { notMerge: true })
  }, [activeHub, language])

  return (
    <>
      <div className="map-chart" ref={chartElement} role="img" aria-label={`${copy.hub}: ${deliveryHubs.map((hub) => hub.city).join(', ')}`} />
      <div className="map-toolbar" data-i18n-ignore>
        <span>{copy.hint}</span>
        <HubSelector activeHub={activeHub} label={copy.selector} onHubChange={onHubChange} />
      </div>
    </>
  )
}
