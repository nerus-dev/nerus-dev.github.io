// The portable build substitutes object URLs before the first sound gesture.
export const themes = { desk:'./assets/winter.mp3', game:'./assets/rooftops.mp3' }

export function createMusic(ctx, out) {
  const cache = new Map()
  const offsets = new Map()
  let active = null, requested = null

  function recording(key) {
    if (!cache.has(key)) {
      // Revalidate the room theme on first use after a local soundtrack update.
      const pending = fetch(themes[key],{cache:key==='desk'?'no-cache':'default'}).then(response => {
        if (!response.ok) throw Error('Soundtrack unavailable')
        return response.arrayBuffer()
      }).then(bytes => ctx.decodeAudioData(bytes))
      cache.set(key,pending)
    }
    return cache.get(key)
  }

  function fadeOut(seconds) {
    if (!active) return
    const {key, source, gain, origin} = active
    const now = ctx.currentTime
    offsets.set(key, (now-origin) % source.buffer.duration)
    gain.gain.setTargetAtTime(0, now, seconds/6)
    source.stop(now+seconds)
    active = null
  }

  async function select(view) {
    const key = ['profile','film','eco','tea','off'].includes(view) ? null : view==='game' ? 'game' : 'desk'
    if (requested === key) return
    requested = key
    fadeOut(key ? .55 : .23)
    if (!key) return
    try {
      const buffer = await recording(key)
      // A visitor can open the projector or change scenes before decoding finishes.
      if (requested !== key || active) return
      const source = ctx.createBufferSource(), gain = ctx.createGain()
      const now = ctx.currentTime, offset = offsets.get(key) || 0
      source.buffer = buffer
      source.loop = true
      gain.gain.value = 0
      gain.gain.setTargetAtTime(1, now, key==='game' ? .09 : .21)
      source.connect(gain).connect(out)
      source.onended = () => { source.disconnect(); gain.disconnect() }
      source.start(now, offset)
      active = {key, source, gain, origin:now-offset}
    } catch {
      cache.delete(key)
      if (requested === key) requested = null
      console.warn('Music unavailable. Sound effects remain active.')
    }
  }

  return {select}
}
