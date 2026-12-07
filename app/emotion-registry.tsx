"use client"

import createCache from "@emotion/cache"
import { CacheProvider } from "@emotion/react"
import { useServerInsertedHTML } from "next/navigation"
import { useState } from "react"

// Emotion's default cache renders each style as a <style> inside the body during SSR, and the browser
// cache moves those nodes to <head> when it is created. With the App Router that move can land after
// React has started hydrating, so React meets a <style> where it expects its own element and the tree
// fails to hydrate (React #418, mostly in Firefox). In compat mode Emotion renders no inline <style>;
// the rules collected during a render are flushed into the streamed head instead.
export default function EmotionRegistry({ children }: { children: React.ReactNode }) {
  const [registry] = useState(() => {
    const cache = createCache({ key: "css" })
    cache.compat = true
    const insert = cache.insert
    let names: string[] = []
    cache.insert = (...args) => {
      const serialized = args[1]
      if (cache.inserted[serialized.name] === undefined) names.push(serialized.name)
      return insert(...args)
    }
    const flush = () => {
      const flushed = names
      names = []
      return flushed
    }
    return { cache, flush }
  })

  useServerInsertedHTML(() => {
    const flushed = registry.flush()
    if (flushed.length === 0) return null
    const css = flushed.map((name) => registry.cache.inserted[name]).filter((rule) => typeof rule === "string").join("")
    return (
      <style
        key={registry.cache.key}
        data-emotion={`${registry.cache.key} ${flushed.join(" ")}`}
        dangerouslySetInnerHTML={{ __html: css }}
      />
    )
  })

  return <CacheProvider value={registry.cache}>{children}</CacheProvider>
}
