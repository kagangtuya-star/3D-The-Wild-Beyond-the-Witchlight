// Full-range capture -> lavender toe, rose midtones and a warm ivory shoulder.
// Keep the diffusion on a separate highlight pass so fine lines stay sharp.
export const witchlight = [
  "scale=in_range=pc:in_color_matrix=bt601,format=gbrp",
  "curves=r='0/.069 .18/.212 .47/.522 .75/.833 1/.997':g='0/.037 .18/.167 .47/.472 .75/.777 1/.971':b='0/.156 .18/.275 .47/.558 .75/.782 1/.943'",
  'colorchannelmixer=rr=1.02:rg=-.066:rb=.046:gr=.016:gg=1.006:gb=-.022:br=-.055:bg=.105:bb=.95',
  'format=gbrp,split[base][source];[source]scale=480:270:flags=area',
  "lutrgb=r='clip((val-92)*1.65,0,255)':g='clip((val-112)*1.52,0,255)':b='clip((val-100)*1.6,0,255)'",
  'gblur=sigma=6:steps=2,scale=1920:1080:flags=bilinear,format=gbrp[halo];[base][halo]blend=all_mode=screen:all_opacity=.09',
  'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p',
].join(',')
