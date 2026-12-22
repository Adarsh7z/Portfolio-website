// Is this WebGL drawn by a real graphics card? Without one (a remote desktop, a locked-down office computer) the
// browser draws every pixel on the processor, and moving ink would hold up the whole page.
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render|warp/i

export function refuseSoftware(gl) {
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const name = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  if (!SOFTWARE.test(String(name))) return
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  throw new Error('no graphics card')
}
