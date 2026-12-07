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
    let inserted: { name: string; isGlobal: boolean }[] = []
    cache.insert = (...args) => {
      const [selector, serialized] = args
      if (cache.inserted[serialized.name] === undefined) {
        inserted.push({ name: serialized.name, isGlobal: !selector })
      }
      return insert(...args)
    }
    const flush = () => {
      const flushed = inserted
      inserted = []
      return flushed
    }
    return { cache, flush }
  })

  // Global rules get their own `<key>-global <name>` tag, the one <Global> looks for on the client;
  // inside the shared tag the client would not find them and would insert them a second time.
  useServerInsertedHTML(() => {
    const flushed = registry.flush()
    if (flushed.length === 0) return null
    const { key, inserted } = registry.cache
    const rules = (name: string) => (typeof inserted[name] === "string" ? (inserted[name] as string) : "")
    const globals = flushed.filter((entry) => entry.isGlobal)
    const names = flushed.filter((entry) => !entry.isGlobal).map((entry) => entry.name)
    return (
      <>
        {globals.map(({ name }) => (
          <style key={name} data-emotion={`${key}-global ${name}`} dangerouslySetInnerHTML={{ __html: rules(name) }} />
        ))}
        {names.length > 0 && (
          <style data-emotion={`${key} ${names.join(" ")}`} dangerouslySetInnerHTML={{ __html: names.map(rules).join("") }} />
        )}
      </>
    )
  })

  return <CacheProvider value={registry.cache}>{children}</CacheProvider>
}
