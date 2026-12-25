// GlassCanvas — theme.js
// 1. Light/dark mode (auto follows Windows)  2. Blurred artwork backdrop  3. Accent colour from the album art.
// The colour helpers below are pure and unit-tested (tests/color.test.js); the runtime only runs inside Spotify.
// Kawarp 1.3.1 (https://github.com/better-lyrics/kawarp, MIT licence, (c) Better Lyrics), bundled as is so the theme
// stays a single file with no build step. To update: npm pack @kawarp/core, then
// npx esbuild dist/index.js --minify --format=iife --global-name=__lmK, and replace the line below.
if (typeof window !== "undefined") window.__lmKawarp = (function () {
var __lmK=(()=>{var _=Object.defineProperty;var v=Object.getOwnPropertyDescriptor;var E=Object.getOwnPropertyNames;var F=Object.prototype.hasOwnProperty;var b=(h,e)=>{for(var i in e)_(h,i,{get:e[i],enumerable:!0})},S=(h,e,i,t)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of E(e))!F.call(h,r)&&r!==i&&_(h,r,{get:()=>e[r],enumerable:!(t=v(e,r))||t.enumerable});return h};var R=h=>S(_({},"__esModule",{value:!0}),h);var O={};b(O,{Kawarp:()=>T,default:()=>C});const f={sampleWidth:128,sampleHeight:72,downsampleFactor:2,frameRate:0,smoothing:0},A=.25,I=8,c=(h,e,i,t)=>typeof h=="number"&&Number.isFinite(h)?Math.min(t,Math.max(i,h)):e,x=h=>"naturalWidth"in h?[h.naturalWidth,h.naturalHeight]:"videoWidth"in h?[h.videoWidth,h.videoHeight]:"displayWidth"in h?[h.displayWidth,h.displayHeight]:[h.width,h.height],d=`
  attribute vec2 a_position;
  attribute vec2 a_texCoord;
  varying vec2 v_texCoord;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
    v_texCoord = a_texCoord;
  }
`,P=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform vec2 u_resolution;
  uniform float u_offset;
  varying vec2 v_texCoord;

  void main() {
    highp vec2 texelSize = 1.0 / u_resolution;
    highp vec4 color = vec4(0.0);

    color += texture2D(u_texture, v_texCoord + vec2(-u_offset, -u_offset) * texelSize);
    color += texture2D(u_texture, v_texCoord + vec2(u_offset, -u_offset) * texelSize);
    color += texture2D(u_texture, v_texCoord + vec2(-u_offset, u_offset) * texelSize);
    color += texture2D(u_texture, v_texCoord + vec2(u_offset, u_offset) * texelSize);

    gl_FragColor = color * 0.25;
  }
`,B=`
  precision highp float;
  uniform sampler2D u_texture1;
  uniform sampler2D u_texture2;
  uniform float u_blend;
  varying vec2 v_texCoord;

  void main() {
    vec4 color1 = texture2D(u_texture1, v_texCoord);
    vec4 color2 = texture2D(u_texture2, v_texCoord);
    gl_FragColor = mix(color1, color2, u_blend);
  }
`,w=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform vec3 u_tintColor;
  uniform float u_tintIntensity;
  varying vec2 v_texCoord;

  void main() {
    vec4 color = texture2D(u_texture, v_texCoord);
    float luma = dot(color.rgb, vec3(0.299, 0.587, 0.114));

    // darkMask: 1.0 for black, 0.0 for luma >= 0.5
    float darkMask = 1.0 - smoothstep(0.0, 0.5, luma);

    // Blend dark areas toward tint color
    color.rgb = mix(color.rgb, u_tintColor, darkMask * u_tintIntensity);

    gl_FragColor = color;
  }
`,y=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform float u_time;
  uniform float u_intensity;
  varying vec2 v_texCoord;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                        -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
    m = m*m; m = m*m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = v_texCoord;
    float t = u_time * 0.05;

    vec2 center = uv - 0.5;
    float centerWeight = 1.0 - smoothstep(0.0, 0.7, length(center));

    // Large-scale movement (slow, big blobs)
    float n1 = snoise(uv * 0.35 + vec2(t, t * 0.7));
    float n2 = snoise(uv * 0.35 + vec2(-t * 0.8, t * 0.5) + vec2(50.0, 50.0));

    // Medium-scale detail (adds organic movement)
    float n3 = snoise(uv * 0.9 + vec2(t * 1.2, -t) + vec2(100.0, 0.0));
    float n4 = snoise(uv * 0.9 + vec2(-t, t * 1.1) + vec2(0.0, 100.0));

    // Combine two octaves
    vec2 warp = vec2(
      n1 * 0.65 + n3 * 0.35,
      n2 * 0.65 + n4 * 0.35
    ) * centerWeight;

    vec2 warpedUV = uv + warp * u_intensity;
    warpedUV = clamp(warpedUV, 0.0, 1.0);

    gl_FragColor = texture2D(u_texture, warpedUV);
  }
`,U=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform float u_saturation;
  uniform float u_dithering;
  uniform float u_time;
  uniform float u_scale;
  uniform vec2 u_resolution;
  varying vec2 v_texCoord;

  highp float hash(highp vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    vec2 uv = (v_texCoord - 0.5) / u_scale + 0.5;
    uv = clamp(uv, 0.0, 1.0);

    vec4 color = texture2D(u_texture, uv);

    vec2 center = v_texCoord - 0.5;
    float vignette = 1.0 - dot(center, center) * 0.3;
    color.rgb *= vignette;

    float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
    color.rgb = mix(vec3(gray), color.rgb, u_saturation);

    highp vec2 pixelPos = floor(v_texCoord * u_resolution);
    highp float noise = hash(vec3(pixelPos, floor(u_time * 60.0)));
    color.rgb += (noise - 0.5) * u_dithering;

    gl_FragColor = color;
  }
`,L=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform vec2 u_texelSize;
  varying vec2 v_texCoord;

  void main() {
    vec2 offset = u_texelSize * 0.25;
    gl_FragColor = 0.25 * (
      texture2D(u_texture, v_texCoord + vec2(-offset.x, -offset.y)) +
      texture2D(u_texture, v_texCoord + vec2(offset.x, -offset.y)) +
      texture2D(u_texture, v_texCoord + vec2(-offset.x, offset.y)) +
      texture2D(u_texture, v_texCoord + vec2(offset.x, offset.y))
    );
  }
`,D=`
  precision highp float;
  uniform sampler2D u_texture;
  uniform sampler2D u_history;
  uniform float u_response;
  uniform float u_minStep;
  varying vec2 v_texCoord;

  void main() {
    vec4 history = texture2D(u_history, v_texCoord);
    vec4 current = texture2D(u_texture, v_texCoord);
    vec4 blended = mix(history, current, u_response);
    vec4 remaining = current - history;
    vec4 minimal = history + sign(remaining) * min(abs(remaining), vec4(u_minStep));
    gl_FragColor = mix(
      minimal,
      blended,
      step(abs(minimal - history), abs(blended - history))
    );
  }
`;class T{canvas;gl;halfFloatExt=null;halfFloatLinearExt=null;blurProgram;blendProgram;tintProgram;warpProgram;outputProgram;positionBuffer;texCoordBuffer;sourceTexture;blurFBO1;blurFBO2;currentAlbumFBO;nextAlbumFBO;warpFBO;animationId=null;lastFrameTime=0;accumulatedTime=0;isPlaying=!1;disposed=!1;isTransitioning=!1;transitionStartTime=0;_transitionDuration;_warpIntensity;_blurPasses;_animationSpeed;_targetAnimationSpeed;_saturation;_tintColor;_tintIntensity;_dithering;_scale;hasImage=!1;gl2;halfFloatRenderTargets=!1;float32RenderTargets=!1;floatLinearFiltering=!1;_highPrecisionOutput=!1;highPrecisionInputRequested;activeSourceTexture;imageSourceWidth=0;imageSourceHeight=0;videoFrameWidth=0;videoFrameHeight=0;video=null;videoLoadCount=0;shownVideoLoad=0;videoOptions={...f};videoCallbackId=null;videoUploadTexture=null;videoStages=[];videoHistory=[];videoHistoryIndex=0;hasVideoHistory=!1;videoSmoothingTarget=null;videoSmoothingTargetAt=0;videoSmoothedAt=0;videoHistoryStep=0;videoSampleSlot=Number.NEGATIVE_INFINITY;videoTargetsStale=!0;videoSourceWidth=0;videoSourceHeight=0;videoFrameTime=0;videoMediaTime=0;videoFrameShown=!1;videoFramePending=!1;retainedVideoFrame=null;samplingPrograms=null;sampleTargets=[];sampleTargetsLayout=[0,0,0];pendingSampleSize=0;samplePixelBuffer=null;pendingSample=null;attribs;uniforms;constructor(e,i={}){this.canvas=e;const t={alpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!0,powerPreference:"low-power"},r=i.highPrecisionInput||i.highPrecisionOutput?e.getContext("webgl2",t):null,s=r??e.getContext("webgl",t);if(!s)throw new Error("WebGL not supported");this.gl=s,this.gl2=r,this.highPrecisionInputRequested=!!r&&!!i.highPrecisionInput,this.halfFloatExt=s.getExtension("OES_texture_half_float"),this.halfFloatLinearExt=s.getExtension("OES_texture_half_float_linear"),r&&(this.float32RenderTargets=!!r.getExtension("EXT_color_buffer_float"),this.halfFloatRenderTargets=this.float32RenderTargets||!!r.getExtension("EXT_color_buffer_half_float"),this.floatLinearFiltering=!!r.getExtension("OES_texture_float_linear")),this._warpIntensity=i.warpIntensity??1,this._blurPasses=i.blurPasses??8,this._animationSpeed=i.animationSpeed??1,this._targetAnimationSpeed=this._animationSpeed,this._transitionDuration=i.transitionDuration??1e3,this._saturation=i.saturation??1.5,this._tintColor=i.tintColor??[.157,.157,.235],this._tintIntensity=i.tintIntensity??.15,this._dithering=i.dithering??.008,this._scale=i.scale??1,this.blurProgram=this.createProgram(d,P),this.blendProgram=this.createProgram(d,B),this.tintProgram=this.createProgram(d,w),this.warpProgram=this.createProgram(d,y),this.outputProgram=this.createProgram(d,U),this.attribs={position:s.getAttribLocation(this.blurProgram,"a_position"),texCoord:s.getAttribLocation(this.blurProgram,"a_texCoord")},this.uniforms={blur:{resolution:s.getUniformLocation(this.blurProgram,"u_resolution"),texture:s.getUniformLocation(this.blurProgram,"u_texture"),offset:s.getUniformLocation(this.blurProgram,"u_offset")},blend:{texture1:s.getUniformLocation(this.blendProgram,"u_texture1"),texture2:s.getUniformLocation(this.blendProgram,"u_texture2"),blend:s.getUniformLocation(this.blendProgram,"u_blend")},warp:{texture:s.getUniformLocation(this.warpProgram,"u_texture"),time:s.getUniformLocation(this.warpProgram,"u_time"),intensity:s.getUniformLocation(this.warpProgram,"u_intensity")},tint:{texture:s.getUniformLocation(this.tintProgram,"u_texture"),tintColor:s.getUniformLocation(this.tintProgram,"u_tintColor"),tintIntensity:s.getUniformLocation(this.tintProgram,"u_tintIntensity")},output:{texture:s.getUniformLocation(this.outputProgram,"u_texture"),saturation:s.getUniformLocation(this.outputProgram,"u_saturation"),dithering:s.getUniformLocation(this.outputProgram,"u_dithering"),time:s.getUniformLocation(this.outputProgram,"u_time"),scale:s.getUniformLocation(this.outputProgram,"u_scale"),resolution:s.getUniformLocation(this.outputProgram,"u_resolution")}},this.positionBuffer=this.createBuffer(new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1])),this.texCoordBuffer=this.createBuffer(new Float32Array([0,0,1,0,0,1,0,1,1,0,1,1])),this.sourceTexture=this.createTexture(),this.activeSourceTexture=this.sourceTexture,this.blurFBO1=this.createFramebuffer(128,128,!0),this.blurFBO2=this.createFramebuffer(128,128,!0),this.currentAlbumFBO=this.createFramebuffer(128,128,!0),this.nextAlbumFBO=this.createFramebuffer(128,128,!0);const a=Math.max(1,e.width||640),n=Math.max(1,e.height||360);this.warpFBO=this.createFramebuffer(a,n,!0),i.highPrecisionOutput&&this.applyFloatDrawingBuffer()}get highPrecisionOutput(){return this._highPrecisionOutput}get highPrecisionInput(){return this.highPrecisionInputRequested&&this.float32RenderTargets}get warpIntensity(){return this._warpIntensity}set warpIntensity(e){this._warpIntensity=Math.max(0,Math.min(1,e))}get blurPasses(){return this._blurPasses}set blurPasses(e){const i=Math.max(0,Math.min(40,Math.floor(e)));i!==this._blurPasses&&(this._blurPasses=i,this.hasImage&&this.reblurCurrentImage())}get animationSpeed(){return this._targetAnimationSpeed}set animationSpeed(e){this._targetAnimationSpeed=Math.max(0,Math.min(16,e))}get transitionDuration(){return this._transitionDuration}set transitionDuration(e){this._transitionDuration=Math.max(0,Math.min(5e3,e))}get saturation(){return this._saturation}set saturation(e){this._saturation=Math.max(0,Math.min(3,e))}get tintColor(){return this._tintColor}set tintColor(e){const i=e.map(r=>Math.max(0,Math.min(1,r)));i.some((r,s)=>r!==this._tintColor[s])&&(this._tintColor=i,this.hasImage&&this.reblurCurrentImage())}get tintIntensity(){return this._tintIntensity}set tintIntensity(e){const i=Math.max(0,Math.min(1,e));i!==this._tintIntensity&&(this._tintIntensity=i,this.hasImage&&this.reblurCurrentImage())}get dithering(){return this._dithering}set dithering(e){this._dithering=Math.max(0,Math.min(.1,e))}get scale(){return this._scale}set scale(e){this._scale=Math.max(.01,Math.min(4,e))}setOptions(e){e.warpIntensity!==void 0&&(this.warpIntensity=e.warpIntensity),e.blurPasses!==void 0&&(this.blurPasses=e.blurPasses),e.animationSpeed!==void 0&&(this.animationSpeed=e.animationSpeed),e.transitionDuration!==void 0&&(this.transitionDuration=e.transitionDuration),e.saturation!==void 0&&(this.saturation=e.saturation),e.tintColor!==void 0&&(this.tintColor=e.tintColor),e.tintIntensity!==void 0&&(this.tintIntensity=e.tintIntensity),e.dithering!==void 0&&(this.dithering=e.dithering),e.scale!==void 0&&(this.scale=e.scale)}getOptions(){return{warpIntensity:this._warpIntensity,blurPasses:this._blurPasses,animationSpeed:this._targetAnimationSpeed,transitionDuration:this._transitionDuration,saturation:this._saturation,tintColor:this._tintColor,tintIntensity:this._tintIntensity,dithering:this._dithering,scale:this._scale}}async loadImage(e){if(!e)return;const i=this.videoLoadCount;let t=null;try{const a=await fetch(e,{mode:"cors"});if(a.ok){const n=await a.blob();t=await createImageBitmap(n)}}catch{}if(t||(t=await new Promise((a,n)=>{const o=new Image;o.crossOrigin="anonymous",o.onload=()=>a(o),o.onerror=()=>n(new Error(`Failed to load image: ${e}`)),o.src=e})),this.disposed||this.shownVideoLoad>i){"close"in t&&t.close();return}const r=!!this.video&&this.videoLoadCount!==i,s=this.gl;s.bindTexture(s.TEXTURE_2D,this.sourceTexture),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,0),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,t),[this.imageSourceWidth,this.imageSourceHeight]=x(t),"close"in t&&typeof t.close=="function"&&t.close(),this.processNewImage(this.sourceTexture,r)}loadImageElement(e){this.showImageElement(e,!1)}showImageElement(e,i){this.gl.bindTexture(this.gl.TEXTURE_2D,this.sourceTexture),this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,this.gl.RGBA,this.gl.UNSIGNED_BYTE,e),[this.imageSourceWidth,this.imageSourceHeight]=x(e),this.processNewImage(this.sourceTexture,i)}loadImageData(e,i,t){this.gl.bindTexture(this.gl.TEXTURE_2D,this.sourceTexture),this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,i,t,0,this.gl.RGBA,this.gl.UNSIGNED_BYTE,e instanceof Uint8ClampedArray?new Uint8Array(e.buffer):e),this.imageSourceWidth=i,this.imageSourceHeight=t,this.processNewImage()}loadFromImageData(e){this.loadImageData(e.data,e.width,e.height)}async loadBlob(e){const i=this.videoLoadCount,t=await createImageBitmap(e);if(this.disposed||this.shownVideoLoad>i){t.close();return}const r=!!this.video&&this.videoLoadCount!==i;this.showImageElement(t,r),t.close()}loadBase64(e){const i=e.startsWith("data:")?e:`data:image/png;base64,${e}`;return this.loadImage(i)}async loadArrayBuffer(e,i="image/png"){const t=new Blob([e],{type:i});return this.loadBlob(t)}loadGradient(e,i=135){const r=document.createElement("canvas");r.width=512,r.height=512;const s=r.getContext("2d");if(!s)return;const a=i*Math.PI/180,n=512/2-Math.cos(a)*512,o=512/2-Math.sin(a)*512,l=512/2+Math.cos(a)*512,u=512/2+Math.sin(a)*512,m=s.createLinearGradient(n,o,l,u);e.forEach((g,p)=>{m.addColorStop(p/(e.length-1),g)}),s.fillStyle=m,s.fillRect(0,0,512,512),this.loadImageElement(r)}loadVideo(e,i={}){if(this.disposed)return;if(typeof e.requestVideoFrameCallback!="function")throw new Error("Video sources require requestVideoFrameCallback");const t=this.video!==e;t&&(this.videoLoadCount++,this.unloadVideo(),this.video=e,this.videoFrameShown=!1,this.hasVideoHistory=!1,this.videoSampleSlot=Number.NEGATIVE_INFINITY);const r={sampleWidth:Math.round(c(i.sampleWidth,f.sampleWidth,1,1024)),sampleHeight:Math.round(c(i.sampleHeight,f.sampleHeight,1,1024)),downsampleFactor:c(i.downsampleFactor,f.downsampleFactor,1.25,4),frameRate:c(i.frameRate,f.frameRate,0,240),smoothing:c(i.smoothing,f.smoothing,0,1e4),onError:i.onError},s=this.videoOptions;(t||r.sampleWidth!==s.sampleWidth||r.sampleHeight!==s.sampleHeight||r.downsampleFactor!==s.downsampleFactor||r.smoothing>0!=s.smoothing>0)&&(this.videoTargetsStale=!0),this.videoOptions=r,this.requestVideoFrame(),e.readyState>=e.HAVE_CURRENT_DATA&&(t||e.paused&&this.videoTargetsStale)&&this.processVideoFrame(performance.now(),e.currentTime)}unloadVideo(){const e=this.video;e&&(this.videoCallbackId!==null&&(e.cancelVideoFrameCallback(this.videoCallbackId),this.videoCallbackId=null),e.removeEventListener("pause",this.resumeVideoCallbacks),this.video=null,this.videoFramePending=!1,this.releaseVideoTargets(),this.videoUploadTexture&&(this.gl.deleteTexture(this.videoUploadTexture),this.videoUploadTexture=null))}sampleSource(e=32){if(this.disposed||!this.hasImage)return Promise.resolve(null);const i=Math.round(c(e,32,1,128));if(this.pendingSample)return this.pendingSampleSize===i?this.pendingSample:this.pendingSample.then(()=>this.sampleSource(i));const t=this.gl,[r,s]=this.activeSourceTexture===this.sourceTexture?[this.imageSourceWidth,this.imageSourceHeight]:[this.videoFrameWidth,this.videoFrameHeight];this.prepareSampleTargets(r,s,i);let a=this.activeSourceTexture;for(const m of this.sampleTargets)this.drawDownsample(a,m),a=m.texture;const n=new Uint8Array(i*i*4),o=this.gl2;if(!o)return t.readPixels(0,0,i,i,t.RGBA,t.UNSIGNED_BYTE,n),Promise.resolve(n);this.samplePixelBuffer??=o.createBuffer(),o.bindBuffer(o.PIXEL_PACK_BUFFER,this.samplePixelBuffer),o.bufferData(o.PIXEL_PACK_BUFFER,n.byteLength,o.STREAM_READ),o.readPixels(0,0,i,i,o.RGBA,o.UNSIGNED_BYTE,0),o.bindBuffer(o.PIXEL_PACK_BUFFER,null);const l=o.fenceSync(o.SYNC_GPU_COMMANDS_COMPLETE,0);if(!l)return Promise.resolve(null);o.flush();const u=new Promise(m=>{const g=()=>{if(this.disposed){o.deleteSync(l),m(null);return}const p=o.clientWaitSync(l,0,0);if(p===o.TIMEOUT_EXPIRED){setTimeout(g,4);return}if(o.deleteSync(l),p===o.WAIT_FAILED){m(null);return}o.bindBuffer(o.PIXEL_PACK_BUFFER,this.samplePixelBuffer),o.getBufferSubData(o.PIXEL_PACK_BUFFER,0,n),o.bindBuffer(o.PIXEL_PACK_BUFFER,null),m(n)};setTimeout(g,0)}).finally(()=>{this.pendingSample=null});return this.pendingSample=u,this.pendingSampleSize=i,u}prepareSampleTargets(e,i,t){const[r,s,a]=this.sampleTargetsLayout;if(e===r&&i===s&&t===a)return;for(const l of this.sampleTargets)this.deleteFramebuffer(l);this.sampleTargets=[];let n=e,o=i;for(;n>t*2||o>t*2;)n=Math.max(t,Math.ceil(n/2)),o=Math.max(t,Math.ceil(o/2)),this.sampleTargets.push(this.createByteFramebuffer(n,o));this.sampleTargets.push(this.createByteFramebuffer(t,t)),this.sampleTargetsLayout=[e,i,t]}createByteFramebuffer(e,i){return this.gl2?this.createSizedFramebuffer(e,i,this.gl2.RGBA8):this.createFramebuffer(e,i)}requestVideoFrame(){!this.video||this.videoCallbackId!==null||(this.videoCallbackId=this.video.requestVideoFrameCallback(this.handleVideoFrame))}handleVideoFrame=(e,i)=>{this.videoCallbackId=null;const t=this.video;if(!t||this.disposed)return;if(!this.isPlaying&&!t.paused){this.videoFramePending=!0,t.addEventListener("pause",this.resumeVideoCallbacks,{once:!0});return}this.requestVideoFrame();const{frameRate:r}=this.videoOptions;if(r>0&&!t.paused){const s=1e3/r;if(e<this.videoSampleSlot+s*.75)return}this.processVideoFrame(e,i.mediaTime)};resumeVideoCallbacks=()=>{this.requestVideoFrame()};processVideoFrame(e,i){const t=this.video;if(!t||t.readyState<t.HAVE_CURRENT_DATA||t.videoWidth===0||t.videoHeight===0)return;const r=this.gl,s=e-this.videoFrameTime;try{this.prepareVideoTargets(t.videoWidth,t.videoHeight),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,this.videoUploadTexture),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,t)}catch(u){const{onError:m}=this.videoOptions;this.unloadVideo(),m?.(u);return}finally{r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1)}let a=this.videoUploadTexture;for(const u of this.videoStages)this.drawDownsample(a,u),a=u.texture;const{smoothing:n}=this.videoOptions;let o=!1;if(n>0){const u=s/1e3*t.playbackRate,m=Math.abs(i-this.videoMediaTime-u)>A;!this.hasVideoHistory||!this.videoFrameShown||!this.isPlaying||t.paused||m?(a=this.drawSmoothing(a,1),this.videoSmoothingTarget=null):(this.videoSmoothingTarget||(this.videoSmoothedAt=e),this.videoSmoothingTarget=a,this.videoSmoothingTargetAt=e,o=!0),this.hasVideoHistory=!0}else this.hasVideoHistory=!1;const{frameRate:l}=this.videoOptions;if(l>0){const u=1e3/l;this.videoSampleSlot=e-this.videoSampleSlot>u*2?e:this.videoSampleSlot+u}this.videoFrameTime=e,this.videoMediaTime=i,this.videoFrameWidth=this.videoOptions.sampleWidth,this.videoFrameHeight=this.videoOptions.sampleHeight,o||this.showVideoFrame(a)}advanceVideoSmoothing(e){const i=this.videoSmoothingTarget;if(!i)return;const{smoothing:t}=this.videoOptions,r=e-this.videoSmoothingTargetAt>=t*I,s=Math.max(0,e-this.videoSmoothedAt);this.videoSmoothedAt=e;const a=r?1:1-Math.exp(-s/t);this.activeSourceTexture=this.drawSmoothing(i,a),this.releaseRetainedVideoFrame(),this.blurSourceInto(this.nextAlbumFBO),r&&(this.videoSmoothingTarget=null)}showVideoFrame(e){this.videoFrameShown?(this.activeSourceTexture=e,this.releaseRetainedVideoFrame(),this.blurSourceInto(this.nextAlbumFBO)):(this.videoFrameShown=!0,this.shownVideoLoad=this.videoLoadCount,this.processNewImage(e),this.isPlaying||(this.isTransitioning=!1)),this.isPlaying||this.render(this.accumulatedTime)}prepareVideoTargets(e,i){if(!this.videoTargetsStale&&e===this.videoSourceWidth&&i===this.videoSourceHeight)return;this.releaseVideoTargets(),this.videoUploadTexture??=this.createTexture();const{sampleWidth:t,sampleHeight:r,downsampleFactor:s,smoothing:a}=this.videoOptions;let n=e,o=i;for(;n>t*s||o>r*s;){const l=Math.max(t,Math.ceil(n/s)),u=Math.max(r,Math.ceil(o/s));if(l===n&&u===o)break;n=l,o=u,this.videoStages.push(this.createFramebuffer(n,o,!0))}if(this.videoStages.push(this.createFramebuffer(t,r,!0)),a>0){const l=this.highPrecisionInputRequested&&this.float32RenderTargets;for(let m=0;m<2;m++)this.videoHistory.push(this.gl2&&l?this.createSizedFramebuffer(t,r,this.gl2.RGBA32F):this.createFramebuffer(t,r,!0));const u=this.gl2?this.halfFloatRenderTargets:!!(this.halfFloatExt&&this.halfFloatLinearExt);this.videoHistoryStep=l?this.float32RenderTargets?0:1/255:u?1/1024:1/255}this.hasVideoHistory=!1,this.videoSourceWidth=e,this.videoSourceHeight=i,this.videoTargetsStale=!1}releaseVideoTargets(){for(const e of[...this.videoStages,...this.videoHistory])e.texture===this.activeSourceTexture?(this.releaseRetainedVideoFrame(),this.retainedVideoFrame=e):this.deleteFramebuffer(e);this.videoStages=[],this.videoHistory=[],this.videoSmoothingTarget=null,this.videoTargetsStale=!0}releaseRetainedVideoFrame(){!this.retainedVideoFrame||this.retainedVideoFrame.texture===this.activeSourceTexture||(this.deleteFramebuffer(this.retainedVideoFrame),this.retainedVideoFrame=null)}getSamplingPrograms(){if(this.samplingPrograms)return this.samplingPrograms;const e=this.gl,i=this.createProgram(d,L),t=this.createProgram(d,D);return this.samplingPrograms={downsample:i,smoothing:t,downsampleUniforms:{texture:e.getUniformLocation(i,"u_texture"),texelSize:e.getUniformLocation(i,"u_texelSize")},smoothingUniforms:{texture:e.getUniformLocation(t,"u_texture"),history:e.getUniformLocation(t,"u_history"),response:e.getUniformLocation(t,"u_response"),minStep:e.getUniformLocation(t,"u_minStep")}},this.samplingPrograms}drawDownsample(e,i){const t=this.gl,r=this.getSamplingPrograms();t.useProgram(r.downsample),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,i.framebuffer),t.viewport(0,0,i.width,i.height),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,e),t.uniform1i(r.downsampleUniforms.texture,0),t.uniform2f(r.downsampleUniforms.texelSize,1/i.width,1/i.height),t.drawArrays(t.TRIANGLES,0,6)}drawSmoothing(e,i){const t=this.gl,r=this.getSamplingPrograms(),s=this.videoHistory[this.videoHistoryIndex];this.videoHistoryIndex=1-this.videoHistoryIndex;const a=this.videoHistory[this.videoHistoryIndex];return!s||!a?e:(t.useProgram(r.smoothing),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,a.framebuffer),t.viewport(0,0,a.width,a.height),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,s.texture),t.uniform1i(r.smoothingUniforms.history,1),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,e),t.uniform1i(r.smoothingUniforms.texture,0),t.uniform1f(r.smoothingUniforms.response,i),t.uniform1f(r.smoothingUniforms.minStep,this.videoHistoryStep),t.drawArrays(t.TRIANGLES,0,6),a.texture)}processNewImage(e=this.sourceTexture,i=!1){if(e===this.sourceTexture&&!i&&this.unloadVideo(),this.activeSourceTexture=e,this.releaseRetainedVideoFrame(),!this.hasImage){this.blurSourceInto(this.nextAlbumFBO),this.blurSourceInto(this.currentAlbumFBO),this.hasImage=!0,this.isTransitioning=!1;return}const t=this.currentAlbumFBO;this.currentAlbumFBO=this.nextAlbumFBO,this.nextAlbumFBO=t,this.blurSourceInto(this.nextAlbumFBO),this.isTransitioning=!0,this.transitionStartTime=performance.now()}reblurCurrentImage(){this.blurSourceInto(this.nextAlbumFBO)}blurSourceInto(e){const i=this.gl;i.useProgram(this.tintProgram),this.setupAttributes(),i.bindFramebuffer(i.FRAMEBUFFER,this.blurFBO1.framebuffer),i.viewport(0,0,128,128),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,this.activeSourceTexture),i.uniform1i(this.uniforms.tint.texture,0),i.uniform3fv(this.uniforms.tint.tintColor,this._tintColor),i.uniform1f(this.uniforms.tint.tintIntensity,this._tintIntensity),i.drawArrays(i.TRIANGLES,0,6),i.useProgram(this.blurProgram),this.setupAttributes(),i.uniform2f(this.uniforms.blur.resolution,128,128),i.uniform1i(this.uniforms.blur.texture,0);let t=this.blurFBO1,r=this.blurFBO2;for(let s=0;s<this._blurPasses;s++){i.bindFramebuffer(i.FRAMEBUFFER,r.framebuffer),i.viewport(0,0,128,128),i.bindTexture(i.TEXTURE_2D,t.texture),i.uniform1f(this.uniforms.blur.offset,s+.5),i.drawArrays(i.TRIANGLES,0,6);const a=t;t=r,r=a}i.bindFramebuffer(i.FRAMEBUFFER,e.framebuffer),i.viewport(0,0,128,128),i.bindTexture(i.TEXTURE_2D,t.texture),i.uniform1f(this.uniforms.blur.offset,0),i.drawArrays(i.TRIANGLES,0,6)}resize(){const e=Math.max(1,this.canvas.width),i=Math.max(1,this.canvas.height);(this.warpFBO.width!==e||this.warpFBO.height!==i)&&(this.warpFBO&&this.deleteFramebuffer(this.warpFBO),this.warpFBO=this.createFramebuffer(e,i,!0))}start(){this.disposed||this.isPlaying||(this.isPlaying=!0,this.lastFrameTime=performance.now(),this.video&&(this.video.removeEventListener("pause",this.resumeVideoCallbacks),this.requestVideoFrame(),this.videoFramePending&&(this.videoFramePending=!1,this.processVideoFrame(this.lastFrameTime,this.video.currentTime))),this.animationId=requestAnimationFrame(this.renderLoop))}stop(){this.isPlaying=!1,this.animationId!==null&&(cancelAnimationFrame(this.animationId),this.animationId=null)}renderFrame(e){const i=performance.now();if(e!==void 0)this.render(e,i);else{const t=(i-this.lastFrameTime)/1e3;this.lastFrameTime=i,this._animationSpeed+=(this._targetAnimationSpeed-this._animationSpeed)*.05,this.accumulatedTime+=t*this._animationSpeed,this.render(this.accumulatedTime,i)}}dispose(){if(this.disposed)return;this.disposed=!0,this.stop(),this.unloadVideo();const e=this.gl;this.retainedVideoFrame&&this.deleteFramebuffer(this.retainedVideoFrame);for(const i of this.sampleTargets)this.deleteFramebuffer(i);this.samplingPrograms&&(e.deleteProgram(this.samplingPrograms.downsample),e.deleteProgram(this.samplingPrograms.smoothing)),this.gl2?.deleteBuffer(this.samplePixelBuffer),e.deleteProgram(this.blurProgram),e.deleteProgram(this.blendProgram),e.deleteProgram(this.tintProgram),e.deleteProgram(this.warpProgram),e.deleteProgram(this.outputProgram),e.deleteBuffer(this.positionBuffer),e.deleteBuffer(this.texCoordBuffer),e.deleteTexture(this.sourceTexture),this.deleteFramebuffer(this.blurFBO1),this.deleteFramebuffer(this.blurFBO2),this.deleteFramebuffer(this.currentAlbumFBO),this.deleteFramebuffer(this.nextAlbumFBO),this.deleteFramebuffer(this.warpFBO)}renderLoop=e=>{if(!this.isPlaying)return;const i=(e-this.lastFrameTime)/1e3;this.lastFrameTime=e,this._animationSpeed+=(this._targetAnimationSpeed-this._animationSpeed)*.05,this.accumulatedTime+=i*this._animationSpeed,this.render(this.accumulatedTime,e),this.animationId=requestAnimationFrame(this.renderLoop)};render(e,i=performance.now()){if(this.disposed||!this.hasImage)return;this.advanceVideoSmoothing(i);const t=this.gl,r=Math.max(1,this.canvas.width),s=Math.max(1,this.canvas.height);(this.warpFBO.width!==r||this.warpFBO.height!==s)&&(this.deleteFramebuffer(this.warpFBO),this.warpFBO=this.createFramebuffer(r,s,!0));let a=1;if(this.isTransitioning){const o=Math.max(0,i-this.transitionStartTime);a=this._transitionDuration>0?Math.min(1,o/this._transitionDuration):1,a>=1&&(this.isTransitioning=!1)}let n;if(this.isTransitioning&&a<1){t.useProgram(this.blendProgram),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,this.blurFBO1.framebuffer),t.viewport(0,0,128,128),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.currentAlbumFBO.texture),t.uniform1i(this.uniforms.blend.texture1,0),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.nextAlbumFBO.texture),t.uniform1i(this.uniforms.blend.texture2,1);const o=.5-.5*Math.cos(a*Math.PI);t.uniform1f(this.uniforms.blend.blend,o),t.drawArrays(t.TRIANGLES,0,6),n=this.blurFBO1.texture}else n=this.nextAlbumFBO.texture;t.useProgram(this.warpProgram),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,this.warpFBO.framebuffer),t.viewport(0,0,r,s),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,n),t.uniform1i(this.uniforms.warp.texture,0),t.uniform1f(this.uniforms.warp.time,e),t.uniform1f(this.uniforms.warp.intensity,this._warpIntensity),t.drawArrays(t.TRIANGLES,0,6),t.useProgram(this.outputProgram),this.setupAttributes(),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,r,s),t.bindTexture(t.TEXTURE_2D,this.warpFBO.texture),t.uniform1i(this.uniforms.output.texture,0),t.uniform1f(this.uniforms.output.saturation,this._saturation),t.uniform1f(this.uniforms.output.dithering,this._dithering),t.uniform1f(this.uniforms.output.time,e),t.uniform1f(this.uniforms.output.scale,this._scale),t.uniform2f(this.uniforms.output.resolution,r,s),t.drawArrays(t.TRIANGLES,0,6)}setupAttributes(){const e=this.gl;e.bindBuffer(e.ARRAY_BUFFER,this.positionBuffer),e.enableVertexAttribArray(this.attribs.position),e.vertexAttribPointer(this.attribs.position,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,this.texCoordBuffer),e.enableVertexAttribArray(this.attribs.texCoord),e.vertexAttribPointer(this.attribs.texCoord,2,e.FLOAT,!1,0,0)}createShader(e,i){const t=this.gl,r=t.createShader(e);if(!r)throw new Error("Failed to create shader");if(t.shaderSource(r,this.gl2&&e===t.FRAGMENT_SHADER?`precision highp sampler2D;
${i}`:i),t.compileShader(r),!t.getShaderParameter(r,t.COMPILE_STATUS)){const s=t.getShaderInfoLog(r);throw t.deleteShader(r),new Error(`Shader compile error: ${s}`)}return r}createProgram(e,i){const t=this.gl,r=this.createShader(t.VERTEX_SHADER,e),s=this.createShader(t.FRAGMENT_SHADER,i),a=t.createProgram();if(!a)throw new Error("Failed to create program");if(t.attachShader(a,r),t.attachShader(a,s),t.linkProgram(a),!t.getProgramParameter(a,t.LINK_STATUS)){const n=t.getProgramInfoLog(a);throw t.deleteProgram(a),new Error(`Program link error: ${n}`)}return t.deleteShader(r),t.deleteShader(s),a}createBuffer(e){const i=this.gl,t=i.createBuffer();if(!t)throw new Error("Failed to create buffer");return i.bindBuffer(i.ARRAY_BUFFER,t),i.bufferData(i.ARRAY_BUFFER,e,i.STATIC_DRAW),t}createTexture(){const e=this.gl,i=e.createTexture();if(!i)throw new Error("Failed to create texture");return e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),i}createFramebuffer(e,i,t=!1){if(this.gl2)return this.createSizedFramebuffer(e,i,t&&this.halfFloatRenderTargets?this.gl2.RGBA16F:this.gl2.RGBA8);const r=this.gl,s=this.createTexture(),n=t&&this.halfFloatExt&&this.halfFloatLinearExt?this.halfFloatExt.HALF_FLOAT_OES:r.UNSIGNED_BYTE;r.texImage2D(r.TEXTURE_2D,0,r.RGBA,e,i,0,r.RGBA,n,null);const o=r.createFramebuffer();if(!o)throw new Error("Failed to create framebuffer");return r.bindFramebuffer(r.FRAMEBUFFER,o),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,s,0),{framebuffer:o,texture:s,width:e,height:i}}createSizedFramebuffer(e,i,t){const r=this.gl2,s=this.createTexture(),a=t===r.RGBA32F?r.FLOAT:t===r.RGBA16F?r.HALF_FLOAT:r.UNSIGNED_BYTE;t===r.RGBA32F&&!this.floatLinearFiltering&&(r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST)),r.texImage2D(r.TEXTURE_2D,0,t,e,i,0,r.RGBA,a,null);const n=r.createFramebuffer();if(!n)throw new Error("Failed to create framebuffer");return r.bindFramebuffer(r.FRAMEBUFFER,n),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,s,0),t!==r.RGBA8&&r.checkFramebufferStatus(r.FRAMEBUFFER)!==r.FRAMEBUFFER_COMPLETE&&(t===r.RGBA32F?this.float32RenderTargets=!1:this.halfFloatRenderTargets=!1,r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,e,i,0,r.RGBA,r.UNSIGNED_BYTE,null)),{framebuffer:n,texture:s,width:e,height:i}}applyFloatDrawingBuffer(){const e=this.gl2;!e?.drawingBufferStorage||!this.halfFloatRenderTargets||(e.drawingBufferStorage(e.RGBA16F,Math.max(1,this.canvas.width),Math.max(1,this.canvas.height)),this._highPrecisionOutput=e.drawingBufferFormat===e.RGBA16F)}deleteFramebuffer(e){this.gl.deleteFramebuffer(e.framebuffer),this.gl.deleteTexture(e.texture)}}var C=T;return R(O);})();
	return __lmK.Kawarp;
})();

(function glassCanvas() {
	"use strict";

	const FALLBACK_ACCENT = { r: 250, g: 45, b: 72 }; // Apple Music red #FA2D48
	const CONTENT_BG = { dark: { r: 22, g: 22, b: 24 }, light: { r: 255, g: 255, b: 255 } };
	const MIN_CONTRAST = 4.5;
	const ON_ACCENT_WHITE_MIN = 3; // icons and semibold text on the accent, like Apple's white-on-red
	const PREFERENCE = {
		dark: ["VIBRANT", "LIGHT_VIBRANT", "PROMINENT", "DESATURATED"],
		light: ["DARK_VIBRANT", "VIBRANT", "PROMINENT"],
	};
	const WHITE = { r: 255, g: 255, b: 255 };
	const BLACK = { r: 0, g: 0, b: 0 };
	// The translucent layers between the artwork and the text (mirror the user.css tokens)
	const SURFACES = {
		dark: {
			scrim: { rgb: BLACK, alpha: 0.45 },
			content: { rgb: { r: 22, g: 22, b: 24 }, alpha: 0.62 },
			glass: { rgb: { r: 30, g: 30, b: 32 }, alpha: 0.55 },
			label2: { rgb: { r: 235, g: 235, b: 245 }, alpha: 0.6 },
		},
		light: {
			scrim: { rgb: WHITE, alpha: 0.5 },
			content: { rgb: WHITE, alpha: 0.68 },
			glass: { rgb: { r: 250, g: 250, b: 252 }, alpha: 0.6 },
			label2: { rgb: { r: 60, g: 60, b: 67 }, alpha: 0.6 },
		},
	};
	const LIQUID_SURFACES = {
		dark: {
			scrim: { rgb: BLACK, alpha: 0.45 },
			content: { rgb: { r: 22, g: 22, b: 24 }, alpha: 0.28 },
			glass: { rgb: { r: 30, g: 30, b: 32 }, alpha: 0.24 },
			label2: { rgb: { r: 235, g: 235, b: 245 }, alpha: 0.78 },
		},
		light: {
			scrim: { rgb: WHITE, alpha: 0.5 },
			content: { rgb: WHITE, alpha: 0.36 },
			glass: { rgb: { r: 250, g: 250, b: 252 }, alpha: 0.32 },
			label2: { rgb: { r: 60, g: 60, b: 67 }, alpha: 0.78 },
		},
	};
	const MAX_SURFACE_ALPHA = 0.96;
	// Spicetify neutrals swapped at runtime in "auto" mode; must match color.ini [dark] / [light] (tested)
	const NEUTRALS = {
		dark: {
			text: "#FFFFFF", subtext: "#98989F", main: "#161618", "main-elevated": "#2C2C2E",
			highlight: "#2C2C2E", "highlight-elevated": "#3A3A3C", sidebar: "#000000", player: "#1C1C1E",
			card: "#2C2C2E", shadow: "#000000", "selected-row": "#FFFFFF", "button-disabled": "#48484A",
			"tab-active": "#3A3A3C", "notification-error": "#FF453A", misc: "#8E8E93",
		},
		light: {
			text: "#000000", subtext: "#6E6E73", main: "#FFFFFF", "main-elevated": "#F2F2F7",
			highlight: "#E5E5EA", "highlight-elevated": "#D1D1D6", sidebar: "#F2F2F7", player: "#FFFFFF",
			card: "#F2F2F7", shadow: "#000000", "selected-row": "#000000", "button-disabled": "#C7C7CC",
			"tab-active": "#E5E5EA", "notification-error": "#FF3B30", misc: "#8E8E93",
		},
	};

	// ------------------------------------------------------------------ pure helpers

	function parseColor(str) {
		if (typeof str !== "string") return null;
		const s = str.trim();
		let m = /^#([0-9a-f]{3})$/i.exec(s);
		if (m) {
			const [r, g, b] = m[1].split("").map((c) => parseInt(c + c, 16));
			return { r, g, b };
		}
		m = /^#([0-9a-f]{6})$/i.exec(s);
		if (m) {
			const n = parseInt(m[1], 16);
			return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
		}
		m = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/i.exec(s);
		if (m) {
			const [r, g, b] = m.slice(1, 4).map(Number);
			if (r <= 255 && g <= 255 && b <= 255) return { r, g, b };
		}
		return null;
	}

	function toHex({ r, g, b }) {
		return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
	}

	function relativeLuminance({ r, g, b }) {
		const lin = (v) => {
			const c = v / 255;
			return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
		};
		return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
	}

	function contrastRatio(a, b) {
		const la = relativeLuminance(a);
		const lb = relativeLuminance(b);
		return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
	}

	function rgbToHsl({ r, g, b }) {
		const rn = r / 255;
		const gn = g / 255;
		const bn = b / 255;
		const max = Math.max(rn, gn, bn);
		const min = Math.min(rn, gn, bn);
		const l = (max + min) / 2;
		if (max === min) return { h: 0, s: 0, l };
		const d = max - min;
		const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		let h;
		if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
		else if (max === gn) h = (bn - rn) / d + 2;
		else h = (rn - gn) / d + 4;
		return { h: h * 60, s, l };
	}

	function hslToRgb({ h, s, l }) {
		const c = (1 - Math.abs(2 * l - 1)) * s;
		const hp = (((h % 360) + 360) % 360) / 60;
		const x = c * (1 - Math.abs((hp % 2) - 1));
		const [r1, g1, b1] =
			hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x];
		const m = l - c / 2;
		return { r: Math.round((r1 + m) * 255), g: Math.round((g1 + m) * 255), b: Math.round((b1 + m) * 255) };
	}

	function pickAccent(swatches, mode) {
		if (!swatches || typeof swatches !== "object") return null;
		for (const key of PREFERENCE[mode] || PREFERENCE.dark) {
			const rgb = parseColor(swatches[key]);
			if (rgb && rgbToHsl(rgb).s >= 0.15) return rgb;
		}
		return null;
	}

	function ensureContrast(rgb, bg, min) {
		const lighten = relativeLuminance(bg) < 0.5;
		let hsl = rgbToHsl(rgb);
		let out = { ...rgb };
		for (let i = 0; i < 40 && contrastRatio(out, bg) < min; i++) {
			hsl = { ...hsl, l: Math.min(1, Math.max(0, hsl.l + (lighten ? 0.025 : -0.025))) };
			out = hslToRgb(hsl);
		}
		return out;
	}

	function onAccent(rgb) {
		return contrastRatio(rgb, WHITE) >= ON_ACCENT_WHITE_MIN ? WHITE : BLACK;
	}

	function compositeOver(top, alpha, bottom) {
		const mix = (t, b) => Math.round(t * alpha + b * (1 - alpha));
		return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b) };
	}

	// The artwork's dominant colour stands in for the blurred backdrop behind the panels.
	function representativeColor(swatches) {
		if (!swatches || typeof swatches !== "object") return null;
		for (const key of ["PROMINENT", "VIBRANT", "DARK_VIBRANT", "LIGHT_VIBRANT", "DESATURATED"]) {
			const rgb = parseColor(swatches[key]);
			if (rgb) return rgb;
		}
		return null;
	}

	// Secondary text must stay as readable as on the opaque reference surface: 4.5:1 in dark mode; in light mode
	// Apple's own secondary label only reaches ~3.5:1 on white, so the reference itself is the bar.
	function labelTarget(mode, liquid = false) {
		const materials = liquid ? LIQUID_SURFACES : SURFACES;
		const s = materials[mode] || materials.dark;
		const onOpaque = (surface) => contrastRatio(compositeOver(s.label2.rgb, s.label2.alpha, surface.rgb), surface.rgb);
		const reference = Math.min(onOpaque(s.content), onOpaque(s.glass));
		return Math.min(MIN_CONTRAST, Math.round((reference - 0.1) * 100) / 100);
	}

	// Smallest opacity, from the design's base value up, at which secondary text is readable on the surface.
	function surfaceOver(surface, backdrop, label, target) {
		for (let alpha = surface.alpha; ; alpha = Math.min(MAX_SURFACE_ALPHA, alpha + 0.02)) {
			const effective = compositeOver(surface.rgb, alpha, backdrop);
			const text = compositeOver(label.rgb, label.alpha, effective);
			if (contrastRatio(text, effective) >= target || alpha >= MAX_SURFACE_ALPHA) {
				return { rgb: surface.rgb, alpha: Math.round(alpha * 100) / 100, effective };
			}
		}
	}

	// Content panel and glass panels over a given artwork colour; `worst` is the rendered surface the accent must
	// contrast with (the brighter one in dark mode, the darker one in light mode).
	function adaptSurfaces(artwork, mode, liquid = false) {
		const materials = liquid ? LIQUID_SURFACES : SURFACES;
		const s = materials[mode] || materials.dark;
		const backdrop = compositeOver(s.scrim.rgb, s.scrim.alpha, artwork);
		const target = labelTarget(mode, liquid);
		const content = surfaceOver(s.content, backdrop, s.label2, target);
		const glass = surfaceOver(s.glass, backdrop, s.label2, target);
		const brighter = relativeLuminance(content.effective) >= relativeLuminance(glass.effective) ? content : glass;
		const darker = brighter === content ? glass : content;
		return { content, glass, worst: (mode === "light" ? darker : brighter).effective };
	}

	// Spotify's GraphQL `fetchExtractedColors` entry → the palette keys pickAccent() understands.
	function swatchesFromExtracted(entry) {
		if (!entry || typeof entry !== "object") return null;
		const usable = (c) => (c && !c.isFallback && typeof c.hex === "string" ? c.hex : null);
		const raw = usable(entry.colorRaw);
		const light = usable(entry.colorLight);
		const dark = usable(entry.colorDark);
		const swatches = {};
		if (raw) Object.assign(swatches, { VIBRANT: raw, PROMINENT: raw });
		if (light) swatches.LIGHT_VIBRANT = light;
		if (dark) swatches.DARK_VIBRANT = dark;
		return Object.keys(swatches).length ? swatches : null;
	}

	// Pages that need their own treatment, exposed to CSS as html[data-lm-page] (cheaper than :has() lookups)
	function pageKind(pathname) {
		if (typeof pathname !== "string") return "other";
		if (/^\/lyrics\/?$/.test(pathname)) return "lyrics";
		if (pathname === "/") return "home";
		return "other";
	}

	// Kawarp's animation speed for a moment of the song, from Spotify's audio analysis (as Spicy Lyrics does): the
	// current section's tempo (against 120 BPM) times its loudness, plus a pulse that decays through each confident
	// beat. Clamped to 0.1-3.
	function speedFromAnalysis(seconds, data) {
		const active = (list) => list?.find((el) => seconds >= el.start && seconds < el.start + el.duration) || null;
		const loudness = (dB) => 0.5 + Math.max(0, (dB + 40) / 40) * 0.7;
		const source = active(data.sections) || data.track;
		let speed = ((source?.tempo || 120) / 120) * loudness(source?.loudness ?? -20);
		const beat = active(data.beats);
		if (beat && beat.confidence > 0.4) {
			speed += 1.5 * Math.exp(-5 * ((seconds - beat.start) / beat.duration)) * beat.confidence;
		}
		return Math.max(0.1, Math.min(speed, 3));
	}

	function artworkUrl(imageUri) {
		if (typeof imageUri !== "string" || !imageUri) return null;
		if (imageUri.startsWith("spotify:image:")) return "https://i.scdn.co/image/" + imageUri.slice("spotify:image:".length);
		if (imageUri.startsWith("https://")) return imageUri;
		return null;
	}

	// "dark" and "light" are fixed; anything else (auto, unset, or "marketplace" before the Marketplace sets the
	// scheme it installed) follows the system.
	function resolveMode(scheme, prefersLight) {
		const name = String(scheme || "").toLowerCase();
		if (name === "dark" || name === "light") return { auto: false, mode: name };
		return { auto: true, mode: prefersLight ? "light" : "dark" };
	}

	// user.css styles Spotify through the readable class names Spicetify adds from its class map (css-map). When
	// the map doesn't know the running Spotify (1.3.3 renamed nearly every hashed class), those names are missing
	// and the theme falls apart. Each hook finds the same element through markers Spotify keeps between versions
	// (ids, data-testid, structure) and gives it back its name. Order matters: a hook may build on names added by
	// the hooks above it.
	// The player pill, re-gridded by user.css: one name missing and its part falls out of the grid (without
	// main-nowPlayingBar-left the artwork and titles dropped under the pill, full size). Spicetify's class map can
	// cover the rest of a Spotify build and not these, so they run even when the map is present (see startClassHooks).
	// Only the pill's own elements: the track info names are shared with the Now Playing panel.
	const PILL_HOOKS = [
		["Root__now-playing-bar", ":has(> [data-testid='now-playing-bar'])"],
		["main-nowPlayingBar-container", "[data-testid='now-playing-bar']"],
		["main-nowPlayingBar-nowPlayingBar", "[data-testid='now-playing-bar'] > :has([data-testid='player-controls'])"],
		// Spotify 1.3.6 renamed the widget now-playing-widget-v2: its artwork sits in cover-art-container and the artists
		// are the second line of the titles' column. 1.3.10 adds an empty line before the title and puts the quality
		// badge beside the artists (now-playing-widget-v2-byline): the v2 lines are found by what they hold
		["main-nowPlayingBar-left", ".main-nowPlayingBar-nowPlayingBar > :has([data-testid='now-playing-widget'], [data-testid='now-playing-widget-v2'])"],
		["main-nowPlayingBar-center", ".main-nowPlayingBar-nowPlayingBar > :has([data-testid='player-controls'])"],
		["main-nowPlayingBar-right", ".main-nowPlayingBar-nowPlayingBar > :has([data-testid='volume-bar'], [data-testid='control-button-queue'])"],
		["main-nowPlayingBar-extraControls", ".main-nowPlayingBar-right > *"],
		["main-nowPlayingBar-volumeBar", "[data-testid='volume-bar']"],
		["main-nowPlayingWidget-nowPlaying", "[data-testid='now-playing-widget'], [data-testid='now-playing-widget-v2']"],
		["main-coverSlotCollapsed-container", "[data-testid='CoverSlotCollapsed__container'], [data-testid='now-playing-widget-v2'] > [data-testid='cover-art-container']"],
		["main-nowPlayingWidget-coverArt", ":has(> [data-testid='cover-art-button'])"],
		["main-nowPlayingWidget-coverArtContainer", "[data-testid='cover-art-button']"],
		["main-trackInfo-container", "[data-testid='now-playing-widget'] > [data-testid='CoverSlotCollapsed__container'] + *, [data-testid='now-playing-widget-v2'] > [data-testid='cover-art-container'] + *"],
		// In now-playing-widget-v2 the lines are found by content: Spotify 1.3.10 added an empty first line, which made
		// the title take the artists' name and left the artists as an unnamed last line (hidden as a badge line)
		["main-trackInfo-name", "[data-testid='now-playing-widget'] .main-trackInfo-container > :first-child, [data-testid='now-playing-widget-v2'] .main-trackInfo-container > :has([data-testid='context-item-link'])"],
		["main-trackInfo-artists", "[data-testid='now-playing-widget'] .main-trackInfo-container > :nth-child(3), [data-testid='now-playing-widget-v2'] .main-trackInfo-container > :has([data-testid$='-byline'], a[href*='/artist/'])"],
		["main-nowPlayingWidget-actionButtonWrapper", ":is([data-testid='now-playing-widget'], [data-testid='now-playing-widget-v2']) > :last-child:has(button)"],
		["player-controls", "[data-testid='player-controls']"],
		["player-controls__buttons", "[data-testid='general-controls']"],
		["player-controls__left", "[data-testid='general-controls'] > :first-child"],
		["playback-bar", "[data-testid='player-controls'] > :has([data-testid='playback-position'])"],
		["progress-bar", "[data-testid='now-playing-bar'] [data-testid='progress-bar']"],
	];

	const CLASS_HOOKS = [
		// Layout
		["Root__top-container", ".Root > :has(> #main-view)"],
		["Root__globalNav", "#global-nav-bar"],
		["Root__nav-bar", "#Desktop_LeftSidebar_Id"],
		["Root__main-view", "#main-view"],
		["Root__right-sidebar", ".Root__top-container > :has(> .LayoutResizer__inline-start)"],
		["Root__right-sidebar-peek", ".Root__right-sidebar > :not(.LayoutResizer__resize-bar)"],
		["Root__right-sidebar-overlayWrapper", ".Root__right-sidebar-peek > *"],
		["Root__right-sidebar-peekContent", ".Root__right-sidebar-overlayWrapper > :has(aside)"],
		["main-nowPlayingView-container", ":has(> .NowPlayingView)"],
		// Library (left). Its row images get no hook: artists' round images can't be told from square ones
		["main-navBar-mainNav", ".Root__nav-bar > nav"],
		["main-yourLibraryX-library", ".Root__nav-bar > nav > :has(.YourLibraryX)"],
		["main-yourLibraryX-libraryContainer", ".YourLibraryX"],
		["main-yourLibraryX-collapseButton", ".YourLibraryX header > * > :first-child:has(button)"],
		["main-yourLibraryX-libraryRootlist", ".YourLibraryX [data-overlayscrollbars-viewport] > :first-child"],
		// Toolbar
		["main-globalNav-historyButtonsWrapper", "#global-nav-bar > div:first-of-type"],
		["main-globalNav-historyButtons", ".main-globalNav-historyButtonsWrapper > * > :has(> button + button)"],
		["main-globalNav-searchSection", "#global-nav-bar > :has([role='search'])"],
		["main-globalNav-searchContainer", ".main-globalNav-searchSection > :has([role='search'])"],
		["main-globalNav-link-icon", ".main-globalNav-searchContainer > button"],
		["main-globalNav-searchInputSection", ".main-globalNav-searchContainer > :has(> [role='search'])"],
		["main-globalNav-searchInputWrapper", ".main-globalNav-searchContainer > :has(> [role='search'])"],
		["main-globalNav-searchInputContainer", "#global-nav-bar [role='search']"],
		["main-globalNav-searchInputKBDWrapper", "#global-nav-bar [role='search'] :has(> kbd)"],
		["main-globalNav-contentRight", "#global-nav-bar > :last-child > :has(> [data-testid='user-widget-link'])"],
		["main-actionButtons", ".main-globalNav-contentRight > :has(> button[data-encore-id='buttonTertiary'])"],
		// Not styled by the theme: Spicetify only adds extensions' top-bar buttons (Spicetify.Topbar) once it finds
		// this button to copy its look from. Friend activity, or the group's last icon when it's turned off
		["main-globalNav-buddyFeed", ".main-actionButtons > button[data-restore-focus-key='buddy_feed'], .main-actionButtons:not(:has(> [data-restore-focus-key='buddy_feed'])) > button[data-encore-id='buttonTertiary']:last-of-type"],
		...PILL_HOOKS,
		// Pages: sticky top bar, header (playlist, album, artist…), action bar, track list
		["main-topBar-background", "[data-testid='topbar'] > :first-child"],
		// Not styled by the theme: the Marketplace mounts its tab bar (Extensions, Themes…) into this wrapper and
		// shows none without it
		["main-topBar-topbarContentWrapper", "[data-testid='topbar-content-wrapper']"],
		["main-topBar-overlay", ".main-topBar-background > *"],
		["main-entityHeader-container", "[data-testid='entity-header']"],
		["main-entityHeader-contentWrapper", "[data-testid='entity-header'] > .contentSpacing"],
		// The page's colour: the header's first layer, Spotify's gradient over it, the band under the header (also
		// the names the "Smooth Reveal Playlist Gradient" snippet animates)
		["main-entityHeader-backgroundColor", "[data-testid='entity-header'] > div:first-child:empty:is([style*='background-color'], [style*='--background-base'])"],
		["main-entityHeader-overlay", ".main-entityHeader-backgroundColor + div:empty"],
		["main-actionBarBackground-background", "[data-testid='entity-header'] ~ div:empty:is([style*='background-color'], [style*='--background-base']), [data-testid='entity-header'] ~ div > div:empty:first-child:is([style*='background-color'], [style*='--background-base'])"],
		// Covers that open full size (album, podcast, episode, audiobook) are a button with no test id on Spotify
		// 1.3.4. Only square artwork is one: round pictures (artist, profile) sit in a div
		["main-entityHeader-imageContainer", ".main-entityHeader-contentWrapper [data-testid$='-image'], .main-entityHeader-contentWrapper > button:has(> * > img)"],
		["main-entityHeader-image", ".main-entityHeader-imageContainer img"],
		["main-entityHeader-title", "[data-testid='entityTitle'], [data-testid='adaptiveEntityTitle']"],
		["main-entityHeader-titleInner", "[data-testid='entityTitle'] h1, [data-testid='adaptiveEntityTitle'] > *"],
		["main-entityHeader-metaData", ".main-entityHeader-contentWrapper > :last-child > div:last-child:not(:has([data-testid='entityTitle'], [data-testid='adaptiveEntityTitle']))"],
		["playlist-playlist-actionBarBackground-background", "[data-testid='entity-header'] + div:empty"],
		["main-actionBar-ActionBarRow", "[data-testid='action-bar-row']"],
		["main-trackList-trackListHeader", "#main-view [role='grid'][aria-colcount] > :has([role='columnheader'])"],
		["main-trackList-trackListHeaderRow", "#main-view [role='grid'][aria-colcount] [role='row']:has(> [role='columnheader'])"],
		["main-trackList-trackListRow", "#main-view [role='grid'][aria-colcount] [role='row'] > [draggable='true']"],
		["main-trackList-rowImage", ".main-trackList-trackListRow [aria-colindex='2'] img"],
		// Not styled by the theme: Quick Queue's "button on the left" option looks for the title cell by this name
		["main-trackList-rowSectionStart", ".main-trackList-trackListRow > [role='gridcell'][aria-colindex='2']"],
		["main-trackList-rowDuration", ".main-trackList-trackListRow [role='gridcell']:last-child [data-encore-id='text']"],
		// Cards (home, search, artist pages…); artist and profile pictures are round
		["main-card-cardContainer", "[data-encore-id='card']"],
		["main-card-imageContainer", "[data-encore-id='card'] > :has(img)"],
		// Not Spotify 1.3.10's stacked covers (recently updated playlists): the wrapper's square padding left them no height
		["main-cardImage-imageWrapper", ".main-card-imageContainer > :first-child:not(:has(> :nth-child(2) img))"],
		["main-cardImage-image", ".main-cardImage-imageWrapper img"],
		["main-cardImage-circular", "[data-encore-id='card']:has(> :is([aria-labelledby*=':artist:'], [aria-labelledby*=':user:'])) :is(.main-cardImage-imageWrapper, .main-cardImage-image)"],
		// The Library's default grid nests the play button inside the image wrapper: naming that wrapper hid the artwork
		// with the button (issue #11)
		["main-card-PlayButtonContainer", ".main-card-imageContainer > :has([data-encore-id='buttonPrimary']):not(:has(img))"],
		["main-card-cardTitle", "[data-encore-id='cardTitle']"],
		// Expanded / full-screen Now Playing: the only scroll host right under the root grid
		["main-actionBar-ActionBarContainer", ".Root__top-container > * > [data-overlayscrollbars]"],
		// Now Playing panel (right)
		["main-nowPlayingView-headerContainer", ".NowPlayingView > * > :first-child:not([data-overlayscrollbars])"],
		["main-nowPlayingView-headerWrapper", ".main-nowPlayingView-headerContainer > *"],
		["main-nowPlayingView-headerTextWrapper", ".main-nowPlayingView-headerWrapper > :has(> a)"],
		["main-nowPlayingView-mainContainer", ".NowPlayingView > * > [data-overlayscrollbars]"],
		["main-nowPlayingView-panel", "[data-testid='NPV_Panel_OpenDiv']"],
		// From the test id, not from the panel's name: the [data-npv-root] panel below has that name too, and its
		// two columns are no grid and no section (the second one, taken for a card, got a background of its own)
		["main-nowPlayingView-nowPlayingGrid", "[data-testid='NPV_Panel_OpenDiv'] > :first-child > *"],
		["main-nowPlayingView-coverArtContainer", ".main-nowPlayingView-nowPlayingGrid [data-testid='track-visual-enhancement'] [data-testid='cover-drop-target']"],
		["main-nowPlayingView-coverArt", ".main-nowPlayingView-coverArtContainer > *"],
		["main-nowPlayingView-canvasVisualEnhancement", ".main-nowPlayingView-nowPlayingGrid :has(> * > .canvasVideoContainerNPV)"],
		["main-nowPlayingView-contextItemInfo", ".main-nowPlayingView-nowPlayingGrid > :has([data-testid='minimized-track-visual-enhancement'])"],
		["main-nowPlayingView-section", "[data-testid='NPV_Panel_OpenDiv'] > :not(:first-child)"],
		["main-nowPlayingView-sectionHeader", ".main-nowPlayingView-section :has(> h2)"],
		["main-nowPlayingView-aboutArtist", ".main-nowPlayingView-section:has([style*='background-image'])"],
		// Track title and artists, in the pill and in the Now Playing panel
		["main-trackInfo-container", "[data-testid='now-playing-widget'] > [data-testid='CoverSlotCollapsed__container'] + *, .main-nowPlayingView-contextItemInfo > [data-testid='minimized-track-visual-enhancement'] + *"],
		["main-trackInfo-name", ".main-trackInfo-container > :first-child:not([data-testid='now-playing-widget-v2'] *)"],
		["main-trackInfo-artists", "[data-testid='now-playing-widget'] .main-trackInfo-container > :nth-child(3), .main-nowPlayingView-contextItemInfo .main-trackInfo-container > :nth-child(2)"],
		["progress-bar", "[data-testid='progress-bar']"],
	];

	// Spotify 1.3.3 ships a second Now Playing panel, picked per install: [data-npv-root], a header floating over a
	// scroll area that holds the artwork, the track info and the section cards. Spicetify's class map doesn't know
	// it, so these hooks run even when the map covers the rest of Spotify. Only the names whose rules fit it.
	const NPV_ROOT_HOOKS = [
		["main-nowPlayingView-headerContainer", "[data-npv-root] > :first-child:not([data-overlayscrollbars])"],
		["main-nowPlayingView-mainContainer", "[data-npv-root] > [data-overlayscrollbars]"],
		// The scroll area's content. Found by position too: the artwork's slot only carries its test id while it shows
		// the cover, so with a Canvas, a video or an ad in its place this name and the next one were lost
		["main-nowPlayingView-panel", "[data-npv-root] [data-overlayscrollbars-viewport] > :has(> * > [data-testid='cover-art-slot']), [data-npv-root] > [data-overlayscrollbars] > [data-overlayscrollbars-viewport] > :only-child"],
		// The artwork is styled through its cover-art-slot in user.css: Spotify's styles for coverArtContainer would
		// turn the slot into a flex box with a 1s aspect-ratio transition.
		// The row under the artwork with the title and artists (the cards below have an h2 title)
		["main-nowPlayingView-contextItemInfo", "[data-npv-root] :has(> [data-testid='cover-art-slot']) + * > :has(a[href*='/artist/']):not(:has(h2)), [data-npv-root] .main-nowPlayingView-panel > :first-child + * > :has(a[href*='/artist/']):not(:has(h2))"],
		// Not main-trackInfo-container on their column: Spotify's own styles for that name (the pill's grid) centred
		// the title
		["main-trackInfo-name", "[data-npv-root] .main-nowPlayingView-contextItemInfo > :first-child > :first-child"],
		["main-trackInfo-artists", "[data-npv-root] .main-nowPlayingView-contextItemInfo > :first-child > :nth-child(2)"],
	];

	// Gives each element matched by a hook its class, when it doesn't already have it. Several passes, so hooks
	// can build on classes added in the pass before. Returns how many classes were added.
	function applyClassHooks(root, hooks, shallow = false, onMatch = null) {
		let added = 0;
		let activeHooks = hooks;
		for (let pass = 0; pass < 8; pass++) {
			let addedThisPass = 0;
			const addedNames = new Set();
			for (let h = 0; h < activeHooks.length; h++) {
				const hook = activeHooks[h];
				const [name, selector] = hook;
				if (!root.classList?.contains(name) && root.matches?.(selector)) {
					root.classList.add(name);
					onMatch?.(root, hook);
					addedNames.add(name);
					addedThisPass++;
				}
				if (!shallow && root.querySelectorAll) {
					const matches = root.querySelectorAll(selector);
					for (let i = 0; i < matches.length; i++) {
						const el = matches[i];
						if (!el.classList.contains(name)) {
							el.classList.add(name);
							onMatch?.(el, hook);
							addedNames.add(name);
							addedThisPass++;
						}
					}
				}
			}
			added += addedThisPass;
			if (!addedThisPass) break;
			activeHooks = hooks.filter(([, sel]) => {
				for (const dep of addedNames) {
					if (sel.includes(dep)) return true;
				}
				return false;
			});
			if (!activeHooks.length) break;
		}
		return added;
	}

	// Of the elements that changed, those no other changed element contains (each subtree is processed once).
	function outermostNodes(nodes) {
		const set = new Set(nodes);
		return [...set].filter((node) => {
			for (let parent = node.parentElement; parent; parent = parent.parentElement) if (set.has(parent)) return false;
			return true;
		});
	}

	// Diagnostic: the theme names (from the hook table) that no element on the page carries, in table order.
	function missingClassNames(hooks, isPresent) {
		return hooks.map(([name]) => name).filter((name) => !isPresent(name));
	}

	// The lens profile of bilalgursen/liquid-glass (refractionMap.ts, MIT, https://github.com/bilalgursen/liquid-glass):
	// the backdrop is pulled inward, strongest right at the rim (ratio⁸) and anti-aliased over the edge's last pixels,
	// so it reads as a magnifying drop of glass. Pulled along the edge's normal rather than from the centre: across the
	// wide player the centre's direction ran along its long sides. Returns the offset in px and the rim's weight (0-1).
	function liquidLensOffset(px, py, width, height, radius, strength) {
		const hx = width / 2;
		const hy = height / 2;
		const cx = px - hx;
		const cy = py - hy;
		const qx = Math.abs(cx) - (hx - radius);
		const qy = Math.abs(cy) - (hy - radius);
		const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
		const ratio = Math.min(Math.max(1 - Math.abs(d) / Math.min(hx, hy), 0), 1);
		const t = Math.min(Math.max((d - 1.5) / -2, 0), 1);
		const weight = ratio ** 8 * t * t * (3 - 2 * t);
		const gx = Math.max(qx, 0) * Math.sign(cx);
		const gy = Math.max(qy, 0) * Math.sign(cy);
		const g = Math.hypot(gx, gy);
		const ux = g ? gx / g : qx > qy ? Math.sign(cx) : 0;
		const uy = g ? gy / g : qx > qy ? 0 : Math.sign(cy);
		return { x: -ux * strength * weight, y: -uy * strength * weight, weight };
	}

	// ---- Canvas & Motion Artwork helpers (pure, unit-testable)
	const CANVAS_FILE_ID_RE = /^[0-9a-f]{32}$/i;
	const CANVAS_BASE_URL_RE = /^https:\/\/video-[a-z0-9-]+\.(spotifycdn\.com|scdn\.co)\/segments\/$/;
	const CANVAS_CDN_URL_RE = /^https:\/\/video-[a-z0-9-]+\.(spotifycdn\.com|scdn\.co)\/segments\/v1\/origins\//;
	const CANVAS_TARGET_WIDTH = 720;
	const CANVAS_MAX_MEDIA_SEGMENTS = 8; // 1 manifest + 1 init + up to 8 media segments = 10 requests max
	const CANVAS_MAX_BYTES = 10 * 1024 * 1024; // 10 MB total cap
	const BASE62_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

	function isValidCanvasFileId(fileId) {
		return typeof fileId === "string" && CANVAS_FILE_ID_RE.test(fileId);
	}

	function selectCanvasProfile(profiles, targetWidth = CANVAS_TARGET_WIDTH) {
		if (!Array.isArray(profiles)) return null;
		const candidates = profiles.filter((p) => {
			if (!p || typeof p !== "object") return false;
			const id = p.id ?? p.profile_id;
			if (id === undefined || id === null || id === "") return false;
			const fileType = String(p.file_type || "").toLowerCase();
			const codec = String(p.video_codec || "").toLowerCase();
			return fileType === "webm" && codec.includes("vp9");
		});
		if (!candidates.length) return null;
		candidates.sort((a, b) => {
			const wa = Number(a.video_width ?? a.width);
			const wb = Number(b.video_width ?? b.width);
			const hasA = Number.isFinite(wa) && wa > 0;
			const hasB = Number.isFinite(wb) && wb > 0;
			if (hasA !== hasB) return hasA ? -1 : 1;
			if (hasA && hasB) {
				if (targetWidth === Infinity) {
					if (wa !== wb) return wb - wa;
					const ha = Number(a.video_height ?? a.height) || 0;
					const hb = Number(b.video_height ?? b.height) || 0;
					if (ha !== hb) return hb - ha;
				} else {
					const da = Math.abs(wa - targetWidth);
					const db = Math.abs(wb - targetWidth);
					if (da !== db) return da - db;
					if (wa !== wb) return wb - wa;
				}
			}
			const ba = Number(a.video_bitrate ?? a.bitrate) || 0;
			const bb = Number(b.video_bitrate ?? b.bitrate) || 0;
			return bb - ba;
		});
		return candidates[0];
	}

	function selectCanvasBaseUrl(baseUrls) {
		if (!Array.isArray(baseUrls)) return null;
		return baseUrls.find((url) => typeof url === "string" && CANVAS_BASE_URL_RE.test(url)) || null;
	}

	function isSafeCanvasTemplate(template) {
		return typeof template === "string" && template.startsWith("v1/origins/") && !template.includes("://") && !template.includes("..");
	}

	function buildCanvasSegmentUrls(manifest, targetWidth = CANVAS_TARGET_WIDTH) {
		const content = manifest?.contents?.[0];
		if (!content || typeof content !== "object") return { error: "Manifest has no contents[0]" };
		if (Array.isArray(content.encryption_infos) ? content.encryption_infos.length > 0 : !!content.encryption_infos) {
			return { error: "Canvas manifest is encrypted (DRM)" };
		}
		const profile = selectCanvasProfile(content.profiles, targetWidth);
		if (!profile) return { error: "No WebM VP9 profile in manifest" };
		const baseUrl = selectCanvasBaseUrl(content.base_urls) || selectCanvasBaseUrl(manifest.base_urls);
		if (!baseUrl) return { error: "No allowed Spotify video CDN base URL" };
		const initTpl = content.initialization_template ?? manifest.initialization_template;
		const segTpl = content.segment_template ?? manifest.segment_template;
		if (!isSafeCanvasTemplate(initTpl) || !isSafeCanvasTemplate(segTpl)) {
			return { error: "Rejected unsafe segment template" };
		}
		const profileId = String(profile.id ?? profile.profile_id);
		const fill = (tpl, ts) =>
			baseUrl +
			tpl
				.replace(/\{\{profile_id\}\}/g, profileId)
				.replace(/\{\{file_type\}\}/g, "webm")
				.replace(/\{\{segment_timestamp\}\}/g, ts !== undefined ? String(ts) : "");
		const initUrl = fill(initTpl);
		if (!CANVAS_CDN_URL_RE.test(initUrl)) return { error: "Constructed init URL failed host validation" };

		const startMillis = Number(content.start_time_millis ?? manifest.start_time_millis ?? 0);
		const endMillis = Number(content.end_time_millis ?? manifest.end_time_millis ?? 0);
		const segLen = Number(content.segment_length ?? manifest.segment_length);
		const step = Number.isFinite(segLen) && segLen > 0 ? segLen : 4;
		if (!Number.isFinite(startMillis) || !Number.isFinite(endMillis) || endMillis <= startMillis) {
			return { error: "Invalid Canvas start/end timestamps" };
		}
		const startSec = startMillis / 1000;
		const endSec = endMillis / 1000;
		const segmentUrls = [];
		const hasTs = segTpl.includes("{{segment_timestamp}}");
		for (let ts = startSec; ts < endSec && segmentUrls.length < CANVAS_MAX_MEDIA_SEGMENTS; ts = Math.round((ts + step) * 1000) / 1000) {
			const url = fill(segTpl, ts);
			if (!CANVAS_CDN_URL_RE.test(url)) return { error: "Constructed segment URL failed host validation" };
			segmentUrls.push(url);
			if (!hasTs) break;
		}
		if (!segmentUrls.length) return { error: "No Canvas media segments produced" };
		return { profile, initUrl, segmentUrls };
	}

	function extractAlbumId(item) {
		if (!item || (item.type && item.type !== "track")) return null;
		const uri = item.album?.uri ?? item.metadata?.album_uri;
		if (typeof uri !== "string" || !uri.startsWith("spotify:album:")) return null;
		const id = uri.slice("spotify:album:".length);
		return /^[0-9A-Za-z]{22}$/.test(id) ? id : null;
	}

	function base62ToHex(id) {
		if (typeof id !== "string" || !/^[0-9A-Za-z]{22}$/.test(id)) return null;
		let value = 0n;
		for (let i = 0; i < id.length; i++) {
			const idx = BASE62_ALPHABET.indexOf(id[i]);
			if (idx < 0) return null;
			value = value * 62n + BigInt(idx);
		}
		const hex = value.toString(16);
		return hex.length <= 32 ? hex.padStart(32, "0") : null;
	}

	function normalizeUpc(raw) {
		if (typeof raw !== "string" || !/^\d{8,14}$/.test(raw)) return null;
		return raw.padStart(14, "0");
	}

	function buildMotionArtworkUrl(data) {
		const base = data?.cfg?.base;
		const delivery = data?.aw?.delivery;
		const param = data?.cfg?.parcelValidation;
		const sig = data?.aw?.sig;
		if (![base, delivery, param, sig].every((p) => typeof p === "string" && p.length > 0)) return null;
		if (!base.startsWith("://")) return null;
		const url = `https${base}${delivery}?${param}=${sig}`;
		try {
			const parsed = new URL(url);
			return parsed.protocol === "https:" ? url : null;
		} catch {
			return null;
		}
	}

	// Isolates vivy's installed behind-lyrics.js runtime so it can drive #lm-backdrop when Background = "Visualizer"
	// without modifying CustomApps\visualizer or colliding with Spicy Lyrics' own vivy instance. Also adds:
	//   - window.__lmVivyPaused focus/battery/pause gate (stops rAF & suspends AudioContext while keeping last frame)
	//   - window.__lmVivyApplyPic combined Picture (brightness/contrast/saturation/transparency) + separate Darkness filter
	//   - window.__lmVivySync re-reads vivy's localStorage (knobs, colours, FPS) live whenever returning from /vivy
	function patchVivyBehindLyricsSource(src) {
		if (typeof src !== "string" || !src.includes("#SpicyLyricsPage .ContentBox")) return null;
		const syncBlock =
			'window.__lmVivySync=()=>{for(var [id,s] of p){var saved={};try{saved=JSON.parse(localStorage.getItem(j+id)||"{}")||{}}catch{}for(var k of s.knobs){var g=saved[k.key];s.values[k.key]=Array.isArray(g)&&g[1]===k.def&&Number.isFinite(g[0])?Math.min(k.max,Math.max(k.min,g[0])):k.def}}for(var [id,c] of J){try{var raw=JSON.parse(localStorage.getItem(X+id)||"null");if(raw&&typeof raw==="object"){var stops=Array.isArray(raw.stops)?raw.stops.filter(x=>typeof x==="string"&&V.test(x)).slice(0,3):[];c.colours.mode=raw.mode==="custom"?"custom":"cover";c.colours.stops=stops.length>=2?stops:["#1e3a8a","#5de6f0"];c.colours.follows=c.gradients.some(x=>x[0]===raw.follows)?raw.follows:c.gradients[0][0];c.colours.harmony=Number.isFinite(raw.harmony)?Math.min(1,Math.max(0,raw.harmony)):1}}catch{}}try{var fv=Number(localStorage.getItem("vivy:fps"));e=f.includes(fv)?fv:0}catch{}It++};';
		const replacements = [
			['"vivy:behind-lyrics"', '"lm-vivy-bg"'],
			['"vivy-behind-lyrics"', '"lm-vivy-bg"'],
			['"#SpicyLyricsPage .ContentBox"', '"#lm-backdrop .lm-backdrop-vivy-host"'],
			['"#SpicyLyricsPage.CanvasImmersive"', '"#lm-backdrop.lm-vivy-immersive-noop"'],
			['"#SpicyLyricsPage .ViewControls"', '"#lm-vivy-noop-controls"'],
			['"vivy-lyrics-canvas"', '"lm-vivy-canvas"'],
			['"vivy-lyrics-shade"', '"lm-vivy-shade"'],
			['"vivy-lyrics-see-through"', '"lm-vivy-see-through"'],
			['"VivyBehindLyricsToggle"', '"LmVivyBgToggleNoop"'],
			['e.startsWith("/vivy")', '/^\\/(?:vivy|visualizer)(?:\\/|$)/i.test(e)'],
			['r.style.filter=n.dim?`brightness(${1-n.dim})`:""', 'window.__lmVivyApplyPic?.(r,n.dim)'],
			['a.canvas.style.filter=n.dim?`brightness(${1-n.dim})`:""', '(window.__lmVivyApplyPic?.(a.canvas,n.dim),bt(t,a),n.redraw&&delete a.canvas.dataset.lmDrawn)'],
			[
				'p=()=>{if(g=c.size?requestAnimationFrame(p):0,d&&r(performance.now(),v())){',
				'p=()=>{var _p=window.__lmVivyPaused?.();if(g=c.size&&!_p?requestAnimationFrame(p):0,d&&(_p||r(performance.now(),v()))){',
			],
			[
				'n.preset.draw({ctx:n.ctx,width:h,height:u,progressSec:n.clock(l,s,o/1e3)-t.getLatencySec(),isPlaying:s,audio:e.audio(),colorRgb:m[1],palette:m.slice(0,3),coverColours:m})',
				'n.preset.draw({ctx:n.ctx,width:h,height:u,progressSec:n.clock(l,s,o/1e3)-t.getLatencySec(),isPlaying:s,audio:e.audio(),colorRgb:m[1],palette:m.slice(0,3),coverColours:m}),n.canvas.dataset.lmDrawn="1"',
			],
			[
				'c.size&&!g&&(g=requestAnimationFrame(p)),c.size||i()',
				'var _p=window.__lmVivyPaused?.(),_need=![...c.values()].every(e=>e.canvas.dataset.lmDrawn==="1");if(d?.audioSync?.audioContext){_p?d.audioSync.audioContext.suspend().catch(()=>{}):d.audioSync.audioContext.resume().catch(()=>{})}if(_p&&!_need&&g){cancelAnimationFrame(g);g=0}c.size&&!g&&(!_p||_need)&&(g=requestAnimationFrame(p)),c.size||i()',
			],
			['window.setInterval(ra,1e3)', '0'],
			['var Lt="LmVivyBgToggleNoop"', syncBlock + 'var Lt="LmVivyBgToggleNoop"'],
		];
		let out = src;
		for (const [from, to] of replacements) {
			if (!out.includes(from)) return null;
			out = out.split(from).join(to);
		}
		return out;
	}

	const helpers = {
		liquidLensOffset,
		isValidCanvasFileId,
		selectCanvasProfile,
		selectCanvasBaseUrl,
		isSafeCanvasTemplate,
		buildCanvasSegmentUrls,
		extractAlbumId,
		base62ToHex,
		normalizeUpc,
		buildMotionArtworkUrl,
		patchVivyBehindLyricsSource,
		PILL_HOOKS,
		CLASS_HOOKS,
		NPV_ROOT_HOOKS,
		applyClassHooks,
		outermostNodes,
		missingClassNames,
		resolveMode,
		parseColor,
		toHex,
		relativeLuminance,
		contrastRatio,
		rgbToHsl,
		hslToRgb,
		pickAccent,
		ensureContrast,
		onAccent,
		compositeOver,
		representativeColor,
		labelTarget,
		adaptSurfaces,
		swatchesFromExtracted,
		pageKind,
		artworkUrl,
		speedFromAnalysis,
		FALLBACK_ACCENT,
		CONTENT_BG,
		MIN_CONTRAST,
		SURFACES,
		LIQUID_SURFACES,
		NEUTRALS,
	};
	if (typeof module !== "undefined" && module.exports) {
		module.exports = helpers;
		return;
	}

	// ------------------------------------------------------------------ runtime (Spotify only)

	// Loaded twice (e.g. re-injected)? Keep the first instance: a second one would duplicate every listener.
	if (window.GlassCanvas) return;
	window.GlassCanvas = {};

	// The theme's typeface. Added as a non-blocking <link> (an @import in user.css delayed the stylesheet and
	// tipped Spicetify's startup race into crashing Spotify).
	const FONT_CSS = "https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,100..900&display=swap";
	if (!document.getElementById("lm-font")) {
		const link = document.createElement("link");
		link.id = "lm-font";
		link.rel = "stylesheet";
		link.href = FONT_CSS;
		link.onerror = () => {};
		(document.head || document.documentElement).append(link);
	}

	const LIGHT_QUERY = "(prefers-color-scheme: light)";
	// Under these preferences user.css makes every surface opaque: nothing to adapt
	const SOLID_SURFACES_QUERY = "(prefers-reduced-transparency: reduce), (prefers-contrast: more)";
	const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
	const TRANSPARENCY_QUERY = "(prefers-reduced-transparency: reduce)";
	const safeMq = (q) => (typeof matchMedia === "function" ? matchMedia(q) : { matches: false, addEventListener() {}, removeEventListener() {} });
	const mqLight = safeMq(LIGHT_QUERY);
	const mqSolid = safeMq(SOLID_SURFACES_QUERY);
	const mqMotion = safeMq(MOTION_QUERY);
	const mqTransparency = safeMq(TRANSPARENCY_QUERY);
	const WINDOW_BG = { dark: BLACK, light: { r: 242, g: 242, b: 247 } };
	const UNKNOWN_ARTWORK = { r: 128, g: 128, b: 128 };
	const root = document.documentElement;
	const state = { mode: "dark", auto: true, swatches: null, hasImage: false, request: 0, layer: 0, accent: FALLBACK_ACCENT, kawarp: undefined, kawarpShown: false, kawarpError: null, speed: 0, settleUntil: 0 };

	function warn(...args) {
		console.warn("[GlassCanvas]", ...args);
	}

	const shownNotices = new Set();
	function notifyUser(key, message, isError = false, ms = 5500, force = false) {
		if (!force && key && shownNotices.has(key)) return;
		if (key) shownNotices.add(key);
		if (isError) warn(message);
		try {
			if (typeof Spicetify?.showNotification === "function") {
				Spicetify.showNotification(`GlassCanvas: ${message}`, !!isError, ms);
			}
		} catch {}
	}

	function safe(fn) {
		try {
			const result = fn();
			if (result && typeof result.catch === "function") result.catch(warn);
			return result;
		} catch (e) {
			warn(e);
		}
	}

	// Restores the readable class names when Spicetify's class map doesn't cover this Spotify (see CLASS_HOOKS).
	// The observer starts with the theme's script, before the extensions load: on each change it adds the names
	// right away, in the same batch, so extensions that look for them as soon as an element appears (Quick Queue
	// reads .main-trackList-trackListRow in new rows) find them. Once the main view exists it decides: with the map
	// present the main view already carries its name, and only the hooks for what the map may miss (the pill, the
	// [data-npv-root] panel) keep running.
	const HOOK_IGNORE_CLOSEST = "#lm-backdrop, #lm-glass-optics, .lm-settings-shell, .ReactModalPortal, #popup-modal, [data-tippy-root], #context-menu, .os-scrollbar, generic-modal, .GenericModal__overlay";
	const STRUCTURAL_CLASS_RE = /\b(?:Root|YourLibraryX|LayoutResizer__inline-start|NowPlayingView|contentSpacing|canvasVideoContainerNPV)\b/;
	const MAIN_HOOK_RE = /#main-view|topbar|entity-header|action-bar-row|card|playlist-|main-entityHeader|main-topBar|main-trackList|progress-bar/;
	const LIB_HOOK_RE = /Root__nav-bar|YourLibraryX|main-yourLibraryX|main-navBar/;
	const NAV_HOOK_RE = /#global-nav-bar|main-globalNav|main-actionButtons/;
	const PILL_HOOK_RE = /now-playing-bar|player-controls|general-controls|playback-position|now-playing-widget|main-trackInfo|progress-bar/;
	const RIGHT_HOOK_RE = /Root__right-sidebar|LayoutResizer__inline-start|NowPlayingView|data-npv-root|NPV_Panel_OpenDiv|cover-art-slot|main-nowPlayingView|main-trackInfo|progress-bar/;

	function startClassHooks() {
		let hooks = null;
		let regions = null;
		const hookedElements = new WeakMap();
		const recordHook = (el, hook) => {
			let set = hookedElements.get(el);
			if (!set) {
				set = new Set();
				hookedElements.set(el, set);
			}
			set.add(hook);
		};
		const hooksForNode = (el) => {
			if (!regions || !hooks) return hooks;
			if (el.closest?.("#main-view, .Root__main-view")) return regions.main;
			if (el.closest?.("#Desktop_LeftSidebar_Id, .Root__nav-bar, .YourLibraryX")) return regions.lib;
			if (el.closest?.("#global-nav-bar, .Root__globalNav")) return regions.nav;
			if (el.closest?.(".Root__now-playing-bar, [data-testid='now-playing-bar']")) return regions.pill;
			if (el.closest?.(".Root__right-sidebar, .NowPlayingView, [data-npv-root], [data-testid='NPV_Panel_OpenDiv']")) return regions.right;
			return hooks;
		};
		const decide = () => {
			const mainView = document.querySelector("#main-view, .Root__main-view");
			if (!mainView || !document.body) return false;
			const translate = !mainView.classList.contains("Root__main-view");
			hooks = (translate ? [...CLASS_HOOKS, ...NPV_ROOT_HOOKS] : [...PILL_HOOKS, ...NPV_ROOT_HOOKS]).filter(([name, selector]) => {
				try {
					document.querySelector(selector);
					return true;
				} catch {
					warn("class hook skipped (selector not supported):", name);
					return false;
				}
			});
			regions = {
				main: hooks.filter(([, sel]) => MAIN_HOOK_RE.test(sel)),
				lib: hooks.filter(([, sel]) => LIB_HOOK_RE.test(sel)),
				nav: hooks.filter(([, sel]) => NAV_HOOK_RE.test(sel)),
				pill: hooks.filter(([, sel]) => PILL_HOOK_RE.test(sel)),
				right: hooks.filter(([, sel]) => RIGHT_HOOK_RE.test(sel)),
			};
			if (translate) setRootDataIfChanged("lmClassHooks", "on");
			applyClassHooks(document.body, hooks, false, recordHook);
			return true;
		};
		let hooksDirty = false;
		const observer = new MutationObserver((records) => {
			safe(() => {
				if (hooks === null && !decide()) return;
				if (!hooks.length) return observer.disconnect();
				// While minimized, skip all DOM hook scanning and catch up in one pass when restored.
				if (document.hidden) {
					hooksDirty = true;
					return;
				}
				// On childList mutations, scan newly added subtrees partitioned by DOM region; on class mutations,
				// re-check only elements previously hooked by us (O(1)) or elements carrying structural anchors.
				const subtrees = [];
				const childTargets = new Set();
				const attrTargets = new Set();
				for (let i = 0; i < records.length; i++) {
					const record = records[i];
					const target = record.target;
					if (!target || target.nodeType !== 1 || target.closest?.(HOOK_IGNORE_CLOSEST)) continue;
					if (record.type === "childList") {
						if (record.addedNodes.length) {
							for (let j = 0; j < record.addedNodes.length; j++) {
								const added = record.addedNodes[j];
								if (added.nodeType === 1 && !added.closest?.(HOOK_IGNORE_CLOSEST)) subtrees.push(added);
							}
						}
						childTargets.add(target);
					} else if (record.type === "attributes") {
						attrTargets.add(target);
					}
				}
				if (!subtrees.length && !childTargets.size && !attrTargets.size) return;
				const roots = outermostNodes(subtrees);
				for (let i = 0; i < roots.length; i++) {
					const node = roots[i];
					if (!node.isConnected) continue;
					const h = hooksForNode(node);
					if (h.length) applyClassHooks(node, h, false, recordHook);
				}
				for (const el of childTargets) {
					if (!el.isConnected) continue;
					const h = hooksForNode(el);
					if (h.length) applyClassHooks(el, h, true, recordHook);
				}
				for (const el of attrTargets) {
					if (!el.isConnected) continue;
					const prev = hookedElements.get(el);
					if (prev) applyClassHooks(el, [...prev], true, recordHook);
					else if (typeof el.className === "string" && STRUCTURAL_CLASS_RE.test(el.className)) {
						const h = hooksForNode(el);
						if (h.length) applyClassHooks(el, h, true, recordHook);
					}
				}
				observer.takeRecords();
			});
		});
		observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
		document.addEventListener("visibilitychange", () => {
			if (!document.hidden && hooksDirty && hooks?.length && document.body) {
				hooksDirty = false;
				safe(() => {
					applyClassHooks(document.body, hooks, false, recordHook);
					observer.takeRecords();
				});
			}
		});
		safe(decide);
	}
	safe(startClassHooks);

	// Marks for the expanded Now Playing view and its lyrics, which user.css found with :has([style*="--…"]). An
	// inline-style test inside :has() makes Chrome re-check the :has() anchors up the tree whenever any element's style
	// attribute changes, and Spicy Lyrics animates its lines through inline styles: the whole page was restyled many
	// times a second while music played (issue #8, ~2.5 s of style work per 4 s of scrolling). The same elements are
	// marked here instead, re-checked a few times a second at most when the page changes.
	const LYRICS_COLOURS = '[style*="--lyrics-color-background"]';
	const CINEMA_COLOURS = '[style*="--cinema-mode-bg-color-from"]';
	const VIEW_COLOURS = '[style*="--cinema-mode-bg-color"]';
	// A readable class can also be mapped onto a sidebar scroll host. Lyrics in that host are a preview,
	// not the expanded view: marking them as cinema lyrics would hide the very sidebar containing them.
	const CINEMA_VIEW = ".Root__top-container > :not(.Root__right-sidebar, .Root__main-view, .Root__nav-bar) > .main-actionBar-ActionBarContainer";
	const LYRICS_MARKS = ["data-lm-view-colours", "data-lm-lyrics", "data-lm-lyrics-host", "data-lm-before-lyrics"];
	const LYRICS_IGNORE_CLOSEST = "#main-view, .Root__main-view, .Root__nav-bar, #Desktop_LeftSidebar_Id, .Root__right-sidebar, .lm-settings-shell, #lm-backdrop, #lm-glass-optics, [data-tippy-root], #context-menu, .Root__now-playing-bar, .os-scrollbar, generic-modal, .GenericModal__overlay";
	let hasLyricsMarks = false;

	function markLyricsViews() {
		const marks = new Map(LYRICS_MARKS.map((name) => [name, new Set()]));
		// The view's direct child that holds its colour layer (`> :not(:has(--cinema-mode-bg-color-from))`)
		for (const colours of document.querySelectorAll(CINEMA_COLOURS)) {
			const viewport = colours.closest(".main-actionBar-ActionBarContainer > [data-overlayscrollbars-viewport]");
			let child = colours;
			while (viewport && child.parentElement !== viewport) child = child.parentElement;
			if (viewport) marks.get("data-lm-view-colours").add(child);
		}
		for (const lyrics of document.querySelectorAll(LYRICS_COLOURS)) {
			const container = lyrics.closest(CINEMA_VIEW);
			if (container) {
				marks.get("data-lm-lyrics").add(container); // `.main-actionBar-ActionBarContainer:has(lyrics)`
				const before = container.previousElementSibling; // `:has(+ .main-actionBar-ActionBarContainer lyrics)`
				if (before) marks.get("data-lm-before-lyrics").add(before);
			}
			// `[style*="--cinema-mode-bg-color"]:has(> lyrics)`
			if (lyrics.parentElement?.matches(VIEW_COLOURS)) marks.get("data-lm-lyrics-host").add(lyrics.parentElement);
		}
		let anyMarked = false;
		for (const [name, elements] of marks) {
			if (elements.size) anyMarked = true;
			for (const el of document.querySelectorAll(`[${name}]`)) if (!elements.has(el)) el.removeAttribute(name);
			for (const el of elements) if (!el.hasAttribute(name)) el.setAttribute(name, "");
		}
		hasLyricsMarks = anyMarked;
		const lyricsView = marks.get("data-lm-lyrics").size > 0;
		if (lyricsView !== root.hasAttribute("data-lm-lyrics-view")) root.toggleAttribute("data-lm-lyrics-view", lyricsView);
	}

	function watchLyricsViews() {
		let timer = 0;
		const schedule = (records = null) => {
			if (timer || document.hidden || !canvasState.focused) return;
			if (
				records &&
				!hasLyricsMarks &&
				!root.hasAttribute("data-cinema-npv-postenter") &&
				!root.hasAttribute("data-cinema-npv-preexit") &&
				root.dataset.lmPage !== "lyrics"
			) {
				let relevant = false;
				for (let i = 0; i < records.length; i++) {
					const t = records[i].target;
					if (t?.nodeType === 1 && !t.closest?.(LYRICS_IGNORE_CLOSEST)) {
						relevant = true;
						break;
					}
				}
				if (!relevant) return;
			}
			timer = setTimeout(() => ((timer = 0), safe(markLyricsViews)), 400);
		};
		// Elements come and go with the view; Spotify flags cinema state on <html> (ignore unrelated root.style changes)
		const bodyObserver = new MutationObserver((records) => schedule(records));
		const rootObserver = new MutationObserver(() => schedule(null));
		const connect = () => {
			if (document.hidden) return;
			bodyObserver.observe(document.body, { childList: true, subtree: true });
			rootObserver.observe(root, { attributes: true, attributeFilter: ["data-cinema-npv-postenter", "data-cinema-npv-preexit", "data-lm-page"] });
		};
		const disconnect = () => {
			bodyObserver.disconnect();
			rootObserver.disconnect();
			if (timer) {
				clearTimeout(timer);
				timer = 0;
			}
		};
		connect();
		window.addEventListener("focus", () => schedule(null));
		document.addEventListener("visibilitychange", () => {
			if (document.hidden) disconnect();
			else {
				connect();
				schedule(null);
			}
		});
		safe(markLyricsViews);
	}

	// ivLyrics (custom app) opens its toolbar's menus (Current track, More…) beside the button that opened them and
	// keeps them inside its page, which runs on under the floating pill: a menu opened from a low button ended under
	// it. user.css lifts the toolbar above the pill; a menu still too low moves up just enough, within the page.
	// ivLyrics places the menu when it opens or changes view (both after a click in the toolbar) and on resize;
	// it measures over a few frames, so the check follows for a few frames too.
	function keepIvLyricsMenusAbovePill() {
		const GAP = 12;
		const check = () => {
			const fly = document.querySelector(".lyrics-lyricsContainer-LyricsContainer:not(.fullscreen-active) .ivl-tb-fly");
			const pill = document.querySelector(".Root__now-playing-bar");
			if (!fly || !pill) return;
			const box = fly.getBoundingClientRect();
			const bar = pill.getBoundingClientRect();
			const overlap = box.bottom - (bar.top - GAP);
			if (overlap <= 0 || box.right <= bar.left || box.left >= bar.right) return;
			const page = fly.closest(".lyrics-lyricsContainer-LyricsContainer").getBoundingClientRect();
			const shift = Math.min(overlap, box.top - (page.top + GAP));
			if (shift > 0) fly.style.top = Math.round(parseFloat(getComputedStyle(fly).top) - shift) + "px";
		};
		let frames = 0;
		const follow = () => {
			safe(check);
			if (--frames > 0) requestAnimationFrame(follow);
		};
		const start = () => {
			if (frames <= 0) requestAnimationFrame(follow);
			frames = 6;
		};
		document.addEventListener("click", (event) => event.target.closest?.(".ivl-tb") && start(), true);
		window.addEventListener("resize", start);
	}

	// Marks a track list's column header while it is stuck under the page's sticky bar: user.css then draws one
	// glass layer behind the two (see .main-trackList-trackListHeader). CSS can't tell the bar that the header is
	// stuck, and Spotify's own mark, a class, comes late on a fast scroll: the header's background lingered after
	// it had left. Checked as the page scrolls, once per frame: a few rectangles, nothing when they haven't changed.
	let syncStuckHeaders = () => {};
	function watchStuckListHeaders() {
		let pending = 0;
		let cachedMainView = null;
		let cachedBar = null;
		const update = () => {
			pending = 0;
			if (document.hidden) return;
			if (!cachedMainView || !cachedMainView.isConnected) {
				cachedMainView = document.querySelector(".Root__main-view, #main-view");
			}
			const mainView = cachedMainView;
			const scope = mainView || document;
			const headers = scope.querySelectorAll(".main-trackList-trackListHeader");
			if (!headers.length) {
				if (mainView?.hasAttribute("data-lm-header-stuck")) mainView.removeAttribute("data-lm-header-stuck");
				return;
			}
			if (!cachedBar || !cachedBar.isConnected) {
				cachedBar = scope.querySelector("[data-testid='topbar']");
			}
			const edge = cachedBar ? cachedBar.getBoundingClientRect().bottom : null;
			const stuckStates = [];
			let anyStuck = false;
			for (let i = 0; i < headers.length; i++) {
				const h = headers[i];
				const stuck = edge !== null && Math.abs(h.getBoundingClientRect().top - edge) < 1;
				stuckStates.push(stuck);
				if (stuck) anyStuck = true;
			}
			for (let i = 0; i < headers.length; i++) {
				const h = headers[i];
				const stuck = stuckStates[i];
				if (stuck !== h.hasAttribute("data-lm-stuck")) h.toggleAttribute("data-lm-stuck", stuck);
			}
			if (mainView && anyStuck !== mainView.hasAttribute("data-lm-header-stuck")) {
				mainView.toggleAttribute("data-lm-header-stuck", anyStuck);
			}
		};
		syncStuckHeaders = update;
		// Scroll events don't bubble: ignore sidebars/modals/dropdowns and only check when scrolling inside #main-view.
		document.addEventListener(
			"scroll",
			(event) => {
				if (document.hidden) return;
				const target = event?.target;
				if (target && target.nodeType === 1 && !target.closest?.("#main-view, .Root__main-view")) return;
				pending ||= requestAnimationFrame(() => safe(update));
			},
			{ capture: true, passive: true },
		);
		setRootDataIfChanged("lmStuckHeaders", "on");
	}
	safe(watchStuckListHeaders);

	// After a Spotify update, GlassCanvas.hooks() in the DevTools console lists the names the theme styles that are
	// missing from the current page, i.e. what broke. Some only exist on some pages (track rows on playlists,
	// cards on home) or with the right panel open: check a few pages.
	const PAGE_SPECIFIC = /^(main-entityHeader|main-trackList|main-topBar|main-actionBar|playlist-|main-card|main-nowPlayingView-(canvas|aboutArtist))/;
	window.GlassCanvas.hooks = () => {
		const missing = missingClassNames(CLASS_HOOKS, (name) => !!document.querySelector("." + CSS.escape(name)));
		// The [data-npv-root] Now Playing panel has no counterpart for some of the other panel's names
		const npvRootNames = document.querySelector("[data-npv-root]") ? new Set(NPV_ROOT_HOOKS.map(([name]) => name)) : null;
		const expected = (name) => !PAGE_SPECIFIC.test(name) && !(npvRootNames && name.startsWith("main-nowPlayingView-") && !npvRootNames.has(name));
		const report = {
			translator: root.dataset.lmClassHooks === "on" ? "on (restoring names)" : "off (Spicetify's class map covers this Spotify)",
			page: Spicetify.Platform?.History?.location?.pathname ?? location.pathname,
			// Expected on every page (with the right panel open): any name here is broken
			missing: missing.filter(expected),
			// Page headers, track lists, cards, Canvas…: only a problem on a page (or Now Playing panel) that shows them
			notOnThisPage: missing.filter((name) => !expected(name)),
		};
		console.info("[GlassCanvas]", report.missing.length ? `${report.missing.length} names missing` : "nothing missing", report);
		return report;
	};

	function setRootPropIfChanged(name, value) {
		if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value);
	}
	function removeRootPropIfPresent(name) {
		if (root.style.getPropertyValue(name)) root.style.removeProperty(name);
	}
	function setRootDataIfChanged(key, value) {
		if (root.dataset[key] !== value) root.dataset[key] = value;
	}

	function setSpice(name, rgb) {
		setRootPropIfChanged(`--spice-${name}`, toHex(rgb));
		setRootPropIfChanged(`--spice-rgb-${name}`, `${rgb.r},${rgb.g},${rgb.b}`);
	}

	// Thickens the translucent panels just enough for the current artwork and returns the rendered surface
	// the accent has to contrast with (the opaque reference when the panels are solid).
	function applySurfaces() {
		if (mqSolid.matches) {
			for (const prop of ["--lm-bg-content", "--lm-glass-thick-bg", "--lm-glass-regular-bg", "--lm-glass-thin-bg"]) {
				removeRootPropIfPresent(prop);
			}
			return CONTENT_BG[state.mode];
		}
		const baseArtwork = representativeColor(state.swatches) || (state.hasImage ? UNKNOWN_ARTWORK : WINDOW_BG[state.mode]);
		const panel = panelsMode();
		const prefs = glassPrefs();
		const rgba = (rgb, alpha) => `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.round(alpha * 1000) / 1000})`;
		const clampAlpha = (v, min = 0, max = MAX_SURFACE_ALPHA) => Math.min(max, Math.max(min, v));

		// Clear panels: backdrop is graded like Spicy Lyrics' card; clearTint lets the user dial in extra dark/light
		// tint across panels, playbar, toolbar, sticky bars, and menus.
		if (panel === "clear") {
			removeRootPropIfPresent("--lm-bg-content");
			removeRootPropIfPresent("--lm-glass-thick-bg");
			removeRootPropIfPresent("--lm-glass-regular-bg");
			removeRootPropIfPresent("--lm-glass-thin-bg");
			const grade = state.mode === "dark" ? (c) => c * 0.6 : (c) => Math.min(255, c * 0.68 + 130);
			const graded = { r: Math.round(grade(baseArtwork.r)), g: Math.round(grade(baseArtwork.g)), b: Math.round(grade(baseArtwork.b)) };
			const t = prefs.clearTint / 100;
			const tintRgb = state.mode === "light" ? WHITE : { r: 22, g: 22, b: 24 };
			return t > 0 ? compositeOver(tintRgb, t, graded) : graded;
		}

		// Over a moving Canvas video, reuse adaptSurfaces with a dim-adjusted busy-backdrop estimate so text stays legible
		const artwork = isCanvasBackdropVisible() ? canvasSurfaceArtwork(baseArtwork, state.mode) : baseArtwork;
		const isLiquid = panel === "liquid";
		const defTint = isLiquid ? GLASS_DEFAULTS.liquidTint : GLASS_DEFAULTS.frostTint;
		const userTint = isLiquid ? prefs.liquidTint : prefs.frostTint;
		const materials = isLiquid ? LIQUID_SURFACES : SURFACES;
		const mat = materials[state.mode] || materials.dark;
		const regRgb = state.mode === "light" ? WHITE : (isLiquid ? { r: 24, g: 24, b: 28 } : { r: 40, g: 40, b: 44 });
		const thinRgb = state.mode === "light" ? { r: 252, g: 252, b: 254 } : { r: 44, g: 44, b: 48 };

		if (userTint === defTint) {
			const s = adaptSurfaces(artwork, state.mode, isLiquid);
			setRootPropIfChanged("--lm-bg-content", rgba(s.content.rgb, s.content.alpha));
			setRootPropIfChanged("--lm-glass-thick-bg", rgba(s.glass.rgb, s.glass.alpha));
			removeRootPropIfPresent("--lm-glass-regular-bg");
			removeRootPropIfPresent("--lm-glass-thin-bg");
			return s.worst;
		}

		const a = userTint / 100;
		const lightLift = state.mode === "light" ? (isLiquid ? 0.08 : 0.05) : 0;
		const thickA = clampAlpha(a + lightLift, 0, 0.96);
		const contentA = clampAlpha(a + lightLift + (isLiquid ? 0.04 : 0.07), 0, 0.96);
		const regularA = clampAlpha(a + (state.mode === "light" ? (isLiquid ? 0.06 : 0) : (isLiquid ? 0 : -0.05)), 0, 0.96);
		const thinA = clampAlpha(Math.max(state.mode === "light" ? 0.6 : 0.55, a + 0.27), 0.55, 0.96);
		setRootPropIfChanged("--lm-bg-content", rgba(mat.content.rgb, contentA));
		setRootPropIfChanged("--lm-glass-thick-bg", rgba(mat.glass.rgb, thickA));
		setRootPropIfChanged("--lm-glass-regular-bg", rgba(regRgb, regularA));
		setRootPropIfChanged("--lm-glass-thin-bg", rgba(thinRgb, thinA));

		const backdropRgb = compositeOver(mat.scrim.rgb, mat.scrim.alpha, artwork);
		const effContent = compositeOver(mat.content.rgb, contentA, backdropRgb);
		const effGlass = compositeOver(mat.glass.rgb, thickA, backdropRgb);
		const brighter = relativeLuminance(effContent) >= relativeLuminance(effGlass) ? effContent : effGlass;
		const darker = brighter === effContent ? effGlass : effContent;
		return state.mode === "light" ? darker : brighter;
	}

	let accentTintFlood = null;
	let lastAccentTintHex = null;
	function syncAccentTintFilter(hex) {
		if (typeof document === "undefined") return;
		const host = document.body || document.documentElement;
		if (!host) return;
		if (!accentTintFlood || !accentTintFlood.isConnected) {
			const ns = "http://www.w3.org/2000/svg";
			let svg = document.getElementById("lm-accent-tint-svg");
			if (!svg) {
				svg = document.createElementNS(ns, "svg");
				svg.id = "lm-accent-tint-svg";
				svg.setAttribute("aria-hidden", "true");
				svg.setAttribute("style", "position:fixed;width:0;height:0;overflow:hidden;pointer-events:none");
				const defs = document.createElementNS(ns, "defs");
				const filter = document.createElementNS(ns, "filter");
				filter.id = "lm-accent-tint";
				filter.setAttribute("color-interpolation-filters", "sRGB");
				const flood = document.createElementNS(ns, "feFlood");
				flood.id = "lm-accent-tint-flood";
				flood.setAttribute("result", "flood");
				const comp = document.createElementNS(ns, "feComposite");
				comp.setAttribute("in", "flood");
				comp.setAttribute("in2", "SourceAlpha");
				comp.setAttribute("operator", "in");
				filter.append(flood, comp);
				defs.append(filter);
				svg.append(defs);
				host.append(svg);
			}
			accentTintFlood = svg.querySelector("#lm-accent-tint-flood");
		}
		if (accentTintFlood) {
			if (lastAccentTintHex !== hex) {
				lastAccentTintHex = hex;
				accentTintFlood.setAttribute("flood-color", hex);
			}
			setRootDataIfChanged("lmAccentFilter", "1");
		}
	}

	function applyAccent() {
		const background = applySurfaces();
		const cfg = activeEngineConfig();
		const picked = cfg.dynamicAccent ? (pickAccent(state.swatches, state.mode) || FALLBACK_ACCENT) : (parseColor(cfg.customAccentHex) || FALLBACK_ACCENT);
		const accent = ensureContrast(picked, background, cfg.accentMinContrast || MIN_CONTRAST);
		state.accent = accent;
		const accentHex = toHex(accent);
		setRootPropIfChanged("--lm-accent", accentHex);
		setRootPropIfChanged("--lm-on-accent", toHex(onAccent(accent)));
		syncAccentTintFilter(accentHex);
		for (const name of ["button", "button-active", "notification"]) setSpice(name, accent);
	}

	function applyMode() {
		const appearance = appearanceMode();
		Object.assign(state, resolveMode(appearance === "default" ? Spicetify.Config?.color_scheme : appearance, mqLight.matches));
		setRootDataIfChanged("lmTheme", state.mode);
		root.classList.toggle("lm-light", state.mode === "light");
		for (const [name, hex] of Object.entries(NEUTRALS[state.mode])) {
			if (state.auto || appearance !== "default") setSpice(name, parseColor(hex));
			// A fixed scheme gets its colours from color.ini (or the Marketplace): drop what auto mode set inline
			else for (const prefix of ["--spice-", "--spice-rgb-"]) removeRootPropIfPresent(prefix + name);
		}
		applyCustomThemeTokens();
		applyGlassStyle();
		applyAccent();
	}

	// The Marketplace switches schemes live: it sets Config.color_scheme, then swaps in a
	// <style class="marketplaceScheme"> with the new colours (appended to <body> today; <head> watched too).
	function watchMarketplaceScheme() {
		const isScheme = (node) => node.nodeType === 1 && node.matches("style.marketplaceScheme");
		const observer = new MutationObserver((records) => {
			if (records.some((r) => [...r.addedNodes].some(isScheme))) safe(applyMode);
		});
		for (const parent of [document.head, document.body]) observer.observe(parent, { childList: true });
	}

	function backdrop() {
		let el = document.getElementById("lm-backdrop");
		if (!el) {
			el = document.createElement("div");
			el.id = "lm-backdrop";
			el.setAttribute("aria-hidden", "true");
			for (let i = 0; i < 2; i++) {
				const layer = document.createElement("div");
				layer.className = "lm-backdrop-layer";
				el.append(layer);
			}
			const canvas = document.createElement("canvas");
			canvas.className = "lm-backdrop-canvas";
			el.append(canvas);
			document.body.prepend(el);
		}
		return el;
	}

	function showBackdrop(url) {
		const layers = backdrop().children;
		const incoming = layers[1 - state.layer];
		incoming.style.backgroundImage = url ? `url("${url}")` : "none";
		incoming.classList.add("is-visible");
		layers[state.layer].classList.remove("is-visible");
		state.layer = 1 - state.layer;
		safe(() => windowControlsState.sample?.());
	}

	// ---- Kawarp background (WebGL), tuned like Spicy Lyrics' "Dynamic (Kawarp)" background: same options, same
	// colour grade (user.css), speed following the song's tempo, loudness and beats, a slow drift while paused.
	// The blurred CSS layers above stay as the fallback (no WebGL, artwork that won't load).
	// Two settings, kept in localStorage and picked from the profile menu: "static" (default) lets the cross-fade
	// play and then freezes the frame; "animated" keeps it moving.
	const PERF_KEY = "lcl-perf-profile";
	const PERF_SETTINGS_KEY = "lcl-perf-settings";
	const POWER_DEFAULTS_KEY = "lcl-power-defaults";
	const PERF_MODES = [
		["max-effect", "Max Effect"],
		["memory-saver", "Memory Saver"],
		["battery-saver", "Battery Saver"],
		["max-saver", "Max Saver"],
		["custom", "Custom"],
	];
	const PERF_INFO = {
		"max-effect": "Defaults: Canvas (Highest res), full glass blur/refraction, 8 MB cache. Freely editable.",
		"memory-saver": "Defaults: Static Fluid (15% scale), 0 MB cache, 480p Canvas, instant unload, keeps glass effects. Freely editable.",
		"battery-saver": "Defaults: Static Blur (no WebGL), 10px glass, no shadows/wobble/refraction, 15 fps Canvas cap. Freely editable.",
		"max-saver": "Defaults: Static Blur, 0px glass blur, no shadows, animations, or cache, 12 fps Canvas cap. Freely editable.",
		custom: "Full engine, battery, focus, memory, colour, layout, and glass customization.",
	};
	const BG_KEY = "lcl-background";
	// Preserve existing choices and the frosted-glass default; Liquid Glass is opt-in.
	const BG_MODES = [
		["classic", "Blur"],
		["static", "Fluid"],
		["animated", "Animated"],
		["canvas", "Canvas"],
		["visualizer", "Visualizer"],
	];
	const APPEARANCE_KEY = "lcl-appearance";
	const APPEARANCE_MODES = [
		["default", "Default"],
		["auto", "System"],
		["dark", "Dark"],
		["light", "Light"],
	];
	const PANELS_KEY = "lcl-panels";
	const PANEL_MODES = [
		["glass", "Frosted"],
		["liquid", "Liquid"],
		["clear", "Clear"],
	];
	// The player: controls at the left and the track in the middle (default), or Spotify's order (issue #10); a pill
	// or the window's whole width (issue #12)
	const PLAYER_LAYOUT_KEY = "lcl-player-layout";
	const PLAYER_LAYOUTS = [
		["controls-left", "Left"],
		["controls-centre", "Centre"],
	];
	const PLAYER_WIDTH_KEY = "lcl-player-width";
	const PLAYER_WIDTHS = [
		["pill", "Pill"],
		["full", "Wide"],
	];
	const BG_SCALE = 0.25; // Kawarp blurs at 128×128 internally: 0.25× on 2560×1600 still exceeds 128×128 and halves GPU load
	const BG_FPS = 20; // slow dreamy warp looks identical at 20fps and cuts GPU/compositor work on high-Hz displays
	const PAUSED_SPEED = 0.1;
	const KAWARP_OPTIONS = {
		warpIntensity: 1,
		blurPasses: 8,
		animationSpeed: PAUSED_SPEED,
		saturation: 1.5,
		dithering: 0.008,
		tintIntensity: 0,
		scale: 1,
		transitionDuration: 500, // the first cover; later ones cross-fade over KAWARP_TRANSITION
	};
	const KAWARP_TRANSITION = 1000;
	const COVER_PREVIEW_AFTER_MS = 250; // full-size cover not in by then: show the small one first

	const storageCache = new Map();
	if (typeof window !== "undefined") {
		window.addEventListener("storage", (e) => {
			if (!e || !e.key) storageCache.clear();
			else storageCache.delete(e.key);
		});
	}

	function storedChoice(key, modes, fallback = null) {
		const def = fallback !== null ? fallback : modes[0][0];
		try {
			let value;
			if (storageCache.has(key)) {
				value = storageCache.get(key);
			} else {
				value = localStorage.getItem(key);
				storageCache.set(key, value);
			}
			return modes.some(([id]) => id === value) ? value : def;
		} catch {
			return def;
		}
	}
	let refreshSettingsMenu = () => {};
	let activeSettingsTeardown = null;
	const perfProfile = () => storedChoice(PERF_KEY, PERF_MODES);
	const appearanceMode = () => {
		if (perfProfile() === "custom") {
			const o = activeEngineConfig().appearanceMode;
			if (o && o !== "inherit" && APPEARANCE_MODES.some(([m]) => m === o)) return o;
		}
		return storedChoice(APPEARANCE_KEY, APPEARANCE_MODES);
	};
	const backgroundMode = () => {
		const b = activePerfPrefs().bgMode;
		return BG_MODES.some(([m]) => m === b) ? b : storedChoice(BG_KEY, BG_MODES, "canvas");
	};
	const panelsMode = () => {
		if (perfProfile() === "custom") {
			const o = activeEngineConfig().panelsMode;
			if (o && o !== "inherit" && PANEL_MODES.some(([m]) => m === o)) return o;
		}
		return storedChoice(PANELS_KEY, PANEL_MODES, "liquid");
	};
	const playerLayout = () => {
		if (perfProfile() === "custom") {
			const o = activeEngineConfig().playerLayout;
			if (o && o !== "inherit" && PLAYER_LAYOUTS.some(([m]) => m === o)) return o;
		}
		return storedChoice(PLAYER_LAYOUT_KEY, PLAYER_LAYOUTS, "controls-centre");
	};
	const playerWidth = () => {
		if (perfProfile() === "custom") {
			const o = activeEngineConfig().playerWidth;
			if (o && o !== "inherit" && PLAYER_WIDTHS.some(([m]) => m === o)) return o;
		}
		return storedChoice(PLAYER_WIDTH_KEY, PLAYER_WIDTHS);
	};

	// ---------------------------------------------------- GlassCanvasLauncher preferences
	const LAUNCHER_PREFS_KEY = "lcl-launcher-prefs";
	const LAUNCHER_DEFAULTS = {
		osMode: true,
		animatedCovers: true,
		theaterAutoHide: true,
		showHomePinned: true,
		showHomeUpNext: true,
		miniVisualizer: true,
		spotlightShortcut: true,
		mouseNavButtons: true,
	};
	let launcherPrefsCache = null;
	let onLauncherPrefsChanged = () => {};

	function readLauncherPrefs() {
		const cfg = activeEngineConfig();
		const out = { ...LAUNCHER_DEFAULTS };
		for (const k of Object.keys(LAUNCHER_DEFAULTS)) {
			if (typeof cfg?.[k] === "boolean") out[k] = cfg[k];
		}
		return out;
	}

	function applyLauncherFlags() {
		const p = readLauncherPrefs();
		setRootDataIfChanged("lclLauncher", "1");
		setRootDataIfChanged("lclOs", p.osMode ? "1" : "0");
		setRootDataIfChanged("lclAnimatedCovers", p.animatedCovers ? "1" : "0");
		setRootDataIfChanged("lclTheaterAutohide", p.theaterAutoHide ? "1" : "0");
		setRootDataIfChanged("lclHomePinned", p.showHomePinned ? "1" : "0");
		setRootDataIfChanged("lclHomeUpnext", p.showHomeUpNext ? "1" : "0");
		setRootDataIfChanged("lclMiniViz", p.miniVisualizer ? "1" : "0");
		setRootDataIfChanged("lclSpotlight", p.spotlightShortcut ? "1" : "0");
		setRootDataIfChanged("lclMouseNav", p.mouseNavButtons ? "1" : "0");
	}

	function setLauncherPref(key, value, slot = liveCustomSlot()) {
		if (!(key in LAUNCHER_DEFAULTS)) return;
		writeCustomEnginePref(key, !!value, slot);
		refreshSettingsMenu();
	}

	function resetLauncherPrefs(slot = liveCustomSlot()) {
		const map = readPerfSettingsStore();
		const storeKey = customStoreKeyForSlot(slot);
		const next = { ...map[storeKey] };
		for (const k of Object.keys(LAUNCHER_DEFAULTS)) next[k] = PERF_DEFAULTS[storeKey][k];
		map[storeKey] = next;
		savePerfSettingsStore(true);
		if (perfProfile() === "custom" && slot === liveCustomSlot()) {
			applyLauncherFlags();
			safe(() => onLauncherPrefsChanged("*", readLauncherPrefs()));
			refreshSettingsMenu();
		}
	}

	const FONT_STACKS = {
		inter: '"Inter", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable", "Segoe UI", "Ubuntu", "Cantarell", "Noto Sans", system-ui, sans-serif',
		system: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable", "Segoe UI", "Ubuntu", "Cantarell", "Noto Sans", system-ui, sans-serif',
		rounded: '"Figtree", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Ubuntu", system-ui, sans-serif',
		geometric: '"Bricolage Grotesque", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI Variable", "Ubuntu", system-ui, sans-serif',
		editorial: '"Lora", Georgia, "Times New Roman", serif',
		mono: '"JetBrains Mono", "SF Mono", "Cascadia Code", Menlo, Consolas, "DejaVu Sans Mono", ui-monospace, monospace',
	};
	const FONT_URLS = {
		rounded: "https://fonts.googleapis.com/css2?family=Figtree:wght@400..800&display=swap",
		geometric: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400..800&display=swap",
		editorial: "https://fonts.googleapis.com/css2?family=Lora:wght@400..700&display=swap",
		mono: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400..700&display=swap",
	};
	function ensureFontLoaded(id) {
		const url = FONT_URLS[id];
		if (!url) return;
		const elId = `lm-font-${id}`;
		if (document.getElementById(elId)) return;
		const link = document.createElement("link");
		link.id = elId;
		link.rel = "stylesheet";
		link.href = url;
		link.onerror = () => {};
		(document.head || document.documentElement).append(link);
	}
	const ENGINE_SPEC = {
		unfocusedAction: { type: "enum", values: ["play", "pause", "unload"] },
		deepSleepMinimized: { type: "bool" },
		hiddenReleaseSec: { type: "num", min: 0, max: 30, step: 1 },
		pauseOnTrackPause: { type: "bool" },
		heavyBgMode: { type: "enum", values: ["enabled", "freeze", "static"] },
		kawarpEnabled: { type: "bool" },
		kawarpScale: { type: "num", min: 15, max: 60, step: 5 },
		kawarpFps: { type: "num", min: 5, max: 60, step: 5 },
		kawarpAudioReactive: { type: "bool" },
		kawarpWarpIntensity: { type: "num", min: 0, max: 100, step: 5 },
		kawarpBlurPasses: { type: "num", min: 0, max: 24, step: 1 },
		kawarpSaturation: { type: "num", min: 50, max: 300, step: 10 },
		kawarpSpeedMul: { type: "num", min: 10, max: 300, step: 10 },
		kawarpDithering: { type: "float", min: 0, max: 0.03, step: 0.002, dec: 3 },
		kawarpZoom: { type: "num", min: 50, max: 200, step: 5 },
		kawarpTransitionMs: { type: "num", min: 0, max: 2500, step: 100 },
		classicBlur: { type: "num", min: 0, max: 120, step: 2 },
		classicSaturation: { type: "num", min: 50, max: 300, step: 10 },
		backdropScrim: { type: "num", min: 0, max: 85, step: 5 },
		canvasQuality: { type: "enum", values: ["max", "auto", "1080", "720", "480", "360"] },
		canvasFps: { type: "num", min: 0, max: 60, step: 5 },
		canvasSaturation: { type: "num", min: 50, max: 200, step: 5 },
		canvasOverscan: { type: "float", min: 0, max: 0.01, step: 0.001, dec: 3 },
		canvasFadeMs: { type: "num", min: 0, max: 1500, step: 100 },
		motionArtworkEnabled: { type: "bool" },
		keepBgWithSidebar: { type: "bool" },
		suppressSidebarCanvas: { type: "bool" },
		canvasDownscaleBlur: { type: "bool" },
		canvasCacheTracks: { type: "num", min: 0, max: 12, step: 1 },
		canvasCacheMb: { type: "num", min: 0, max: 16, step: 1 },
		disableAllBlur: { type: "bool" },
		dynamicAccent: { type: "bool" },
		customAccentHex: { type: "color" },
		accentMinContrast: { type: "float", min: 3, max: 7, step: 0.5, dec: 1 },
		lcdGlowStrength: { type: "num", min: 0, max: 100, step: 5 },
		panelGap: { type: "num", min: 0, max: 24, step: 1 },
		panelRadius: { type: "num", min: 0, max: 32, step: 1 },
		artRadius: { type: "num", min: 0, max: 20, step: 1 },
		menuRadius: { type: "num", min: 0, max: 24, step: 1 },
		pillHeight: { type: "num", min: 58, max: 96, step: 2 },
		toolbarHeight: { type: "num", min: 40, max: 68, step: 2 },
		edgeWidth: { type: "float", min: 0, max: 2, step: 0.5, dec: 1 },
		fontFamily: { type: "enum", values: ["inter", "system", "rounded", "geometric", "editorial", "mono"] },
		uiShadows: { type: "bool" },
		menuFadeAnim: { type: "bool" },
		cardHoverZoom: { type: "bool" },
		osMode: { type: "bool" },
		animatedCovers: { type: "bool" },
		theaterAutoHide: { type: "bool" },
		showHomePinned: { type: "bool" },
		showHomeUpNext: { type: "bool" },
		miniVisualizer: { type: "bool" },
		spotlightShortcut: { type: "bool" },
		mouseNavButtons: { type: "bool" },
		panelsMode: { type: "enum", values: ["inherit", "glass", "liquid", "clear"] },
		appearanceMode: { type: "enum", values: ["inherit", "default", "auto", "dark", "light"] },
		playerLayout: { type: "enum", values: ["inherit", "controls-left", "controls-centre"] },
		playerWidth: { type: "enum", values: ["inherit", "pill", "full"] },
		vivyFps: { type: "enum", values: ["0", "30", "60", "120"] },
	};
	const THEME_CUSTOM_DEFAULTS = {
		kawarpWarpIntensity: 100,
		kawarpBlurPasses: 8,
		kawarpSaturation: 150,
		kawarpSpeedMul: 100,
		kawarpDithering: 0.008,
		kawarpZoom: 100,
		kawarpTransitionMs: 1000,
		classicBlur: 80,
		classicSaturation: 160,
		backdropScrim: 45,
		canvasSaturation: 118,
		canvasOverscan: 0.002,
		canvasFadeMs: 300,
		dynamicAccent: true,
		customAccentHex: "#fa2d48",
		accentMinContrast: 4.5,
		lcdGlowStrength: 35,
		panelGap: 10,
		panelRadius: 20,
		artRadius: 12,
		menuRadius: 12,
		pillHeight: 66,
		toolbarHeight: 52,
		edgeWidth: 0.5,
		fontFamily: "inter",
		uiShadows: true,
		menuFadeAnim: true,
		cardHoverZoom: true,
		...LAUNCHER_DEFAULTS,
		panelsMode: "inherit",
		appearanceMode: "inherit",
		playerLayout: "inherit",
		playerWidth: "inherit",
		vivyFps: "0",
	};
	const PERF_ENGINE_DEFAULTS = {
		"max-effect": {
			...THEME_CUSTOM_DEFAULTS,
			unfocusedAction: "pause",
			deepSleepMinimized: true,
			hiddenReleaseSec: 5,
			pauseOnTrackPause: true,
			heavyBgMode: "enabled",
			kawarpEnabled: true,
			kawarpScale: 25,
			kawarpFps: 20,
			kawarpAudioReactive: true,
			canvasQuality: "max",
			canvasFps: 0,
			motionArtworkEnabled: true,
			keepBgWithSidebar: true,
			suppressSidebarCanvas: false,
			canvasDownscaleBlur: true,
			canvasCacheTracks: 6,
			canvasCacheMb: 8,
			disableAllBlur: false,
		},
		"memory-saver": {
			...THEME_CUSTOM_DEFAULTS,
			animatedCovers: false,
			vivyFps: "60",
			unfocusedAction: "unload",
			deepSleepMinimized: true,
			hiddenReleaseSec: 0,
			pauseOnTrackPause: true,
			heavyBgMode: "enabled",
			kawarpEnabled: true,
			kawarpScale: 15,
			kawarpBlurPasses: 4,
			kawarpFps: 15,
			kawarpAudioReactive: false,
			canvasQuality: "480",
			canvasFps: 0,
			motionArtworkEnabled: false,
			keepBgWithSidebar: false,
			suppressSidebarCanvas: true,
			canvasDownscaleBlur: true,
			canvasCacheTracks: 0,
			canvasCacheMb: 0,
			disableAllBlur: false,
		},
		"battery-saver": {
			...THEME_CUSTOM_DEFAULTS,
			animatedCovers: false,
			miniVisualizer: false,
			vivyFps: "30",
			unfocusedAction: "pause",
			deepSleepMinimized: true,
			hiddenReleaseSec: 5,
			pauseOnTrackPause: true,
			heavyBgMode: "enabled",
			kawarpEnabled: true,
			kawarpScale: 20,
			kawarpBlurPasses: 6,
			kawarpFps: 10,
			kawarpAudioReactive: false,
			canvasQuality: "480",
			canvasFps: 15,
			motionArtworkEnabled: true,
			keepBgWithSidebar: false,
			suppressSidebarCanvas: true,
			canvasDownscaleBlur: true,
			canvasCacheTracks: 5,
			canvasCacheMb: 6,
			disableAllBlur: false,
			uiShadows: false,
			menuFadeAnim: false,
			cardHoverZoom: false,
		},
		"max-saver": {
			...THEME_CUSTOM_DEFAULTS,
			animatedCovers: false,
			miniVisualizer: false,
			vivyFps: "30",
			unfocusedAction: "unload",
			deepSleepMinimized: true,
			hiddenReleaseSec: 0,
			pauseOnTrackPause: true,
			heavyBgMode: "enabled",
			kawarpEnabled: true,
			kawarpScale: 15,
			kawarpBlurPasses: 4,
			kawarpFps: 10,
			kawarpAudioReactive: false,
			canvasQuality: "360",
			canvasFps: 12,
			motionArtworkEnabled: false,
			keepBgWithSidebar: false,
			suppressSidebarCanvas: true,
			canvasDownscaleBlur: true,
			canvasCacheTracks: 0,
			canvasCacheMb: 0,
			disableAllBlur: false,
			uiShadows: false,
			menuFadeAnim: false,
			cardHoverZoom: false,
		},
	};
	PERF_ENGINE_DEFAULTS.custom = { ...PERF_ENGINE_DEFAULTS["max-effect"] };

	const POWER_DEFAULT_OPTIONS = [["none", "Off (Manual)"], ...PERF_MODES];
	let powerDefaultsCache = null;
	function readPowerDefaults() {
		if (powerDefaultsCache) return powerDefaultsCache;
		const out = { ac: "none", battery: "none" };
		try {
			const raw = JSON.parse(localStorage.getItem(POWER_DEFAULTS_KEY) || "null");
			if (raw && typeof raw === "object") {
				if (POWER_DEFAULT_OPTIONS.some(([id]) => id === raw.ac)) out.ac = raw.ac;
				if (POWER_DEFAULT_OPTIONS.some(([id]) => id === raw.battery)) out.battery = raw.battery;
			}
		} catch {}
		powerDefaultsCache = out;
		return out;
	}
	function setPowerDefault(source, profileId) {
		if (source !== "ac" && source !== "battery") return;
		if (!POWER_DEFAULT_OPTIONS.some(([id]) => id === profileId)) return;
		const next = { ...readPowerDefaults(), [source]: profileId };
		powerDefaultsCache = next;
		store(POWER_DEFAULTS_KEY, JSON.stringify(next));
		const currentlyBattery = !!canvasState.onBattery;
		if (profileId !== "none" && ((source === "battery" && currentlyBattery) || (source === "ac" && !currentlyBattery))) {
			if (perfProfile() !== profileId) setPerfProfile(profileId);
		}
		refreshSettingsMenu();
	}
	function resetPowerDefaults() {
		powerDefaultsCache = { ac: "none", battery: "none" };
		store(POWER_DEFAULTS_KEY, JSON.stringify(powerDefaultsCache));
	}

	function customStoreKeyForSlot(slot) {
		return slot === "battery" ? "customBattery" : "custom";
	}
	function liveCustomSlot() {
		return canvasState.onBattery ? "battery" : "ac";
	}
	function defaultCustomEditSlot() {
		const d = readPowerDefaults();
		if (d.ac === "custom" && d.battery !== "custom") return "ac";
		if (d.battery === "custom" && d.ac !== "custom") return "battery";
		return liveCustomSlot();
	}

	function activeEngineConfig() {
		const id = perfProfile();
		if (id === "custom") return readPerfSettingsStore()[customStoreKeyForSlot(liveCustomSlot())];
		return PERF_ENGINE_DEFAULTS[id] || PERF_ENGINE_DEFAULTS["max-effect"];
	}
	function isEffectivelyFocused() {
		const cfg = activeEngineConfig();
		if (cfg.unfocusedAction === "play") return true;
		return canvasState.focused;
	}
	function perfDisablesHeavyBg() {
		return activeEngineConfig().heavyBgMode === "static";
	}
	function perfFreezesMotion() {
		const mode = activeEngineConfig().heavyBgMode;
		return mode === "freeze" || mode === "static";
	}
	function perfDisablesKawarp() {
		const cfg = activeEngineConfig();
		return !cfg.kawarpEnabled || perfDisablesHeavyBg();
	}
	function perfCanvasCacheLimits() {
		const cfg = activeEngineConfig();
		const max = Math.max(0, Math.round(cfg.canvasCacheTracks));
		const mb = Math.max(0, Math.round(cfg.canvasCacheMb));
		if (max <= 0 || mb <= 0) return { max: 0, bytes: 0 };
		return { max, bytes: mb * 1024 * 1024 };
	}
	function perfHiddenReleaseDelayMs() {
		const cfg = activeEngineConfig();
		if (!cfg.deepSleepMinimized) return -1;
		return Math.max(0, Math.round(cfg.hiddenReleaseSec)) * 1000;
	}

	// The player's layout and width live on <html> for user.css
	function applyPlayerMode() {
		setRootDataIfChanged("lmPlayerLayout", playerLayout());
		setRootDataIfChanged("lmPlayerWidth", playerWidth());
	}

	// Per-theme Glass & Background customization sliders, stored independently per Performance profile.
	const GLASS_PREFS_KEY = "lcl-glass-prefs";
	const GLASS_DEFAULTS = {
		frostTint: 55,
		frostBlur: 30,
		frostGrain: 0,
		frostSidebarBlur: 24,
		frostMainBlur: 0,
		liquidTint: 24,
		liquidRefract: 40,
		liquidFrost: 3,
		liquidGloss: 100,
		liquidSwell: 100,
		liquidSidebarBlur: 18,
		liquidMainBlur: 0,
		clearTint: 0,
		clearBlur: 0,
		clearSidebarBlur: 8,
		clearMainBlur: 0,
	};
	const GLASS_RANGES = {
		frostTint: [10, 90, 1],
		frostBlur: [0, 60, 1],
		frostGrain: [0, 100, 1],
		frostSidebarBlur: [0, 40, 1],
		frostMainBlur: [0, 40, 1],
		liquidTint: [0, 75, 1],
		liquidRefract: [0, 100, 1],
		liquidFrost: [0, 16, 0.5],
		liquidGloss: [0, 250, 5],
		liquidSwell: [0, 200, 5],
		liquidSidebarBlur: [0, 40, 1],
		liquidMainBlur: [0, 30, 1],
		clearTint: [0, 80, 1],
		clearBlur: [0, 24, 1],
		clearSidebarBlur: [0, 24, 1],
		clearMainBlur: [0, 24, 1],
	};
	const SLIDER_RANGES = {
		...GLASS_RANGES,
		canvasBlur: [0, 60, 1],
		canvasDim: [0, 0.85, 0.05],
		vivyDim: [0, 0.9, 0.01],
		lcdGlowStrength: [0, 100, 5],
	};
	const PERF_DEFAULTS = {
		"max-effect": {
			...GLASS_DEFAULTS,
			bgMode: "canvas",
			canvasBlur: 20,
			canvasDim: 0.35,
			vivyDim: 0.35,
			lcdGlowStrength: THEME_CUSTOM_DEFAULTS.lcdGlowStrength,
		},
		"memory-saver": {
			bgMode: "static",
			frostTint: 55,
			frostBlur: 18,
			frostGrain: 0,
			frostSidebarBlur: 16,
			frostMainBlur: 0,
			liquidTint: 26,
			liquidRefract: 25,
			liquidFrost: 2,
			liquidGloss: 100,
			liquidSwell: 100,
			liquidSidebarBlur: 12,
			liquidMainBlur: 0,
			clearTint: 4,
			clearBlur: 0,
			clearSidebarBlur: 0,
			clearMainBlur: 0,
			canvasBlur: 20,
			canvasDim: 0.35,
			vivyDim: 0.35,
			lcdGlowStrength: THEME_CUSTOM_DEFAULTS.lcdGlowStrength,
		},
		"battery-saver": {
			bgMode: "classic",
			frostTint: 58,
			frostBlur: 10,
			frostGrain: 0,
			frostSidebarBlur: 8,
			frostMainBlur: 0,
			liquidTint: 30,
			liquidRefract: 0,
			liquidFrost: 1,
			liquidGloss: 100,
			liquidSwell: 0,
			liquidSidebarBlur: 6,
			liquidMainBlur: 0,
			clearTint: 8,
			clearBlur: 0,
			clearSidebarBlur: 0,
			clearMainBlur: 0,
			canvasBlur: 20,
			canvasDim: 0.35,
			vivyDim: 0.35,
			lcdGlowStrength: THEME_CUSTOM_DEFAULTS.lcdGlowStrength,
		},
		"max-saver": {
			bgMode: "classic",
			frostTint: 62,
			frostBlur: 0,
			frostGrain: 0,
			frostSidebarBlur: 0,
			frostMainBlur: 0,
			liquidTint: 36,
			liquidRefract: 0,
			liquidFrost: 0,
			liquidGloss: 80,
			liquidSwell: 0,
			liquidSidebarBlur: 0,
			liquidMainBlur: 0,
			clearTint: 12,
			clearBlur: 0,
			clearSidebarBlur: 0,
			clearMainBlur: 0,
			canvasBlur: 20,
			canvasDim: 0.35,
			vivyDim: 0.35,
			lcdGlowStrength: THEME_CUSTOM_DEFAULTS.lcdGlowStrength,
		},
	};
	PERF_DEFAULTS.custom = { ...PERF_DEFAULTS["max-effect"], bgMode: "canvas", ...PERF_ENGINE_DEFAULTS.custom };
	PERF_DEFAULTS.customBattery = { ...PERF_DEFAULTS["battery-saver"], bgMode: "classic", ...PERF_ENGINE_DEFAULTS["battery-saver"] };

	function profileDefault(key, profile = perfProfile()) {
		const lookup = profile === "custom" ? customStoreKeyForSlot(liveCustomSlot()) : profile;
		const defaults = PERF_DEFAULTS[lookup] || PERF_DEFAULTS["max-effect"];
		if (key in defaults) return defaults[key];
		const eng = PERF_ENGINE_DEFAULTS[lookup] || PERF_ENGINE_DEFAULTS["max-effect"];
		return eng[key];
	}

	function clampSliderValue(key, value, fallback) {
		const range = SLIDER_RANGES[key];
		if (!range) return fallback;
		const [min, max] = range;
		const num = Number(value);
		return Number.isFinite(num) ? Math.round(Math.min(max, Math.max(min, num)) * 100) / 100 : fallback;
	}

	function sanitizeEngineValue(key, value, fallback) {
		const spec = ENGINE_SPEC[key];
		if (!spec) return fallback;
		if (spec.type === "bool") return typeof value === "boolean" ? value : fallback;
		if (spec.type === "enum") return spec.values.includes(value) ? value : fallback;
		if (spec.type === "color") return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value.trim()) ? value.trim().toLowerCase() : fallback;
		if (spec.type === "float") {
			const num = Number(value);
			if (!Number.isFinite(num)) return fallback;
			const factor = 10 ** (spec.dec ?? 2);
			return Math.round(Math.min(spec.max, Math.max(spec.min, num)) * factor) / factor;
		}
		if (spec.type === "num") {
			const num = Number(value);
			return Number.isFinite(num) ? Math.round(Math.min(spec.max, Math.max(spec.min, num))) : fallback;
		}
		return fallback;
	}

	let perfSettingsCache = null;
	function readPerfSettingsStore() {
		if (perfSettingsCache) return perfSettingsCache;
		const map = {};
		const allKeys = [...PERF_MODES.map(([id]) => id), "customBattery"];
		for (const id of allKeys) map[id] = { ...PERF_DEFAULTS[id] };
		let foundSaved = false;
		try {
			const raw = JSON.parse(localStorage.getItem(PERF_SETTINGS_KEY) || "null");
			if (raw && typeof raw === "object") {
				foundSaved = true;
				for (const id of allKeys) {
					const src = raw[id];
					if (src && typeof src === "object") {
						for (const key of Object.keys(SLIDER_RANGES)) {
							if (src[key] !== undefined) map[id][key] = clampSliderValue(key, src[key], PERF_DEFAULTS[id][key]);
						}
						if (id !== "custom" && id !== "customBattery") {
							if (BG_MODES.some(([m]) => m === src.bgMode)) map[id].bgMode = src.bgMode;
							else if (id === "max-effect") {
								const curBg = storedChoice(BG_KEY, BG_MODES);
								if (curBg) map[id].bgMode = curBg;
							}
						}
						if (id === "custom" || id === "customBattery") {
							if (BG_MODES.some(([m]) => m === src.bgMode)) map[id].bgMode = src.bgMode;
							for (const key of Object.keys(ENGINE_SPEC)) {
								if (src[key] !== undefined) map[id][key] = sanitizeEngineValue(key, src[key], PERF_DEFAULTS[id][key]);
							}
						}
					}
				}
			}
		} catch {}
		if (!foundSaved) {
			// One-time migration: preserve existing user slider customizations in Max Effect.
			const maxEf = map["max-effect"];
			try {
				const legacyGlass = JSON.parse(localStorage.getItem(GLASS_PREFS_KEY) || "null");
				if (legacyGlass && typeof legacyGlass === "object") {
					for (const key of Object.keys(GLASS_RANGES)) {
						if (legacyGlass[key] !== undefined) maxEf[key] = clampSliderValue(key, legacyGlass[key], maxEf[key]);
					}
				}
			} catch {}
			try {
				const rawBlur = localStorage.getItem("lm-canvas-blur");
				if (rawBlur !== null && rawBlur !== "") maxEf.canvasBlur = clampSliderValue("canvasBlur", rawBlur, maxEf.canvasBlur);
				const rawDim = localStorage.getItem("lm-canvas-dim");
				if (rawDim !== null && rawDim !== "") maxEf.canvasDim = clampSliderValue("canvasDim", rawDim, maxEf.canvasDim);
			} catch {}
			try {
				const legacyVivy = JSON.parse(localStorage.getItem("lm-vivy-bg") || "null");
				if (legacyVivy && typeof legacyVivy === "object" && legacyVivy.dim !== undefined) {
					maxEf.vivyDim = clampSliderValue("vivyDim", legacyVivy.dim, maxEf.vivyDim);
				}
			} catch {}
			store(PERF_SETTINGS_KEY, JSON.stringify(map));
			store("lcl-perf-rebal-v2", "1");
		} else {
			try {
				if (localStorage.getItem("lcl-perf-rebal-v2") !== "1") {
					const oldMem = { bgMode: "classic", frostBlur: 14, liquidTint: 28, liquidRefract: 20, liquidSidebarBlur: 10, clearTint: 6 };
					const oldBat = { bgMode: "static", frostTint: 55, frostBlur: 16, liquidTint: 28, liquidFrost: 2, liquidSidebarBlur: 10, clearTint: 6 };
					for (const [k, oldVal] of Object.entries(oldMem)) {
						if (map["memory-saver"][k] === oldVal) map["memory-saver"][k] = PERF_DEFAULTS["memory-saver"][k];
					}
					for (const [k, oldVal] of Object.entries(oldBat)) {
						if (map["battery-saver"][k] === oldVal) map["battery-saver"][k] = PERF_DEFAULTS["battery-saver"][k];
					}
					const activeId = perfProfile();
					const curBg = storedChoice(BG_KEY, BG_MODES, "canvas");
					if ((activeId === "memory-saver" && curBg === oldMem.bgMode) || (activeId === "battery-saver" && curBg === oldBat.bgMode)) {
						store(BG_KEY, map[activeId].bgMode);
					}
					store(PERF_SETTINGS_KEY, JSON.stringify(map));
					store("lcl-perf-rebal-v2", "1");
				}
			} catch {}
		}
		perfSettingsCache = map;
		return map;
	}

	let perfSettingsSaveTimer = 0;
	function flushPerfSettingsStore() {
		if (perfSettingsSaveTimer) {
			clearTimeout(perfSettingsSaveTimer);
			perfSettingsSaveTimer = 0;
		}
		if (!perfSettingsCache) return;
		store(PERF_SETTINGS_KEY, JSON.stringify(perfSettingsCache));
	}
	function savePerfSettingsStore(immediate = false) {
		if (!perfSettingsCache) return;
		if (immediate) {
			flushPerfSettingsStore();
			return;
		}
		if (perfSettingsSaveTimer) return;
		perfSettingsSaveTimer = setTimeout(() => {
			perfSettingsSaveTimer = 0;
			flushPerfSettingsStore();
		}, 150);
	}

	function activePerfStoreKey() {
		const id = perfProfile();
		return id === "custom" ? customStoreKeyForSlot(liveCustomSlot()) : id;
	}

	function activePerfPrefs() {
		const map = readPerfSettingsStore();
		const key = activePerfStoreKey();
		return map[key] || map["max-effect"];
	}

	function setActivePerfPref(key, value) {
		if (!SLIDER_RANGES[key]) return;
		const map = readPerfSettingsStore();
		const storeKey = activePerfStoreKey();
		const clamped = clampSliderValue(key, value, profileDefault(key, storeKey));
		map[storeKey] = { ...map[storeKey], [key]: clamped };
		savePerfSettingsStore();
		return clamped;
	}

	function setCustomSliderPref(key, value, slot = liveCustomSlot()) {
		if (!SLIDER_RANGES[key]) return;
		const map = readPerfSettingsStore();
		const storeKey = customStoreKeyForSlot(slot);
		const clamped = clampSliderValue(key, value, PERF_DEFAULTS[storeKey][key]);
		map[storeKey] = { ...map[storeKey], [key]: clamped };
		savePerfSettingsStore();
		if (slot !== liveCustomSlot()) return clamped;
		if (perfProfile() !== "custom") {
			store(PERF_KEY, "custom");
			const savedBg = map[storeKey]?.bgMode;
			if (BG_MODES.some(([m]) => m === savedBg)) store(BG_KEY, savedBg);
			applyPerfProfile(true);
			return clamped;
		}
		if (key === "canvasBlur" || key === "canvasDim") {
			applyCanvasStyle();
			if (key === "canvasDim" && isCanvasBackdropVisible()) safe(applyAccent);
		} else if (key === "vivyDim") {
			writeVivyBgPrefs({ dim: clamped });
			applyVivyPreviewStyle();
			safe(() => syncVisualizer(false));
		} else {
			applyGlassStyle();
			if (key === "frostTint" || key === "liquidTint" || key === "clearTint") safe(applyAccent);
			if (key === "liquidRefract" || key === "liquidFrost" || key === "liquidSidebarBlur") root.dispatchEvent(new Event("lm-optics-change"));
		}
		return clamped;
	}

	function setCustomBgMode(mode, slot = liveCustomSlot()) {
		if (!BG_MODES.some(([m]) => m === mode)) return;
		const map = readPerfSettingsStore();
		const storeKey = customStoreKeyForSlot(slot);
		map[storeKey] = { ...map[storeKey], bgMode: mode };
		savePerfSettingsStore(true);
		if (slot !== liveCustomSlot()) return;
		if (perfProfile() !== "custom") {
			store(PERF_KEY, "custom");
			store(BG_KEY, mode);
			applyPerfProfile(true);
			return;
		}
		setBackgroundMode(mode);
	}

	function writeCustomEnginePref(key, value, slot = liveCustomSlot()) {
		if (!ENGINE_SPEC[key]) return;
		const map = readPerfSettingsStore();
		const storeKey = customStoreKeyForSlot(slot);
		const clean = sanitizeEngineValue(key, value, PERF_DEFAULTS[storeKey][key]);
		map[storeKey] = { ...map[storeKey], [key]: clean };
		savePerfSettingsStore();
		if (slot !== liveCustomSlot()) return clean;
		if (perfProfile() !== "custom") {
			store(PERF_KEY, "custom");
			const savedBg = map[storeKey]?.bgMode;
			if (BG_MODES.some(([m]) => m === savedBg)) store(BG_KEY, savedBg);
			applyPerfProfile(true);
			return clean;
		}
		if (key === "kawarpScale") {
			if (state.kawarp) {
				sizeKawarp();
				settleKawarp();
			}
			return clean;
		}
		if (
			key === "kawarpWarpIntensity" ||
			key === "kawarpBlurPasses" ||
			key === "kawarpSaturation" ||
			key === "kawarpDithering" ||
			key === "kawarpZoom" ||
			key === "kawarpTransitionMs"
		) {
			applyKawarpOptions();
			return clean;
		}
		if (key === "kawarpSpeedMul" || key === "kawarpFps") {
			syncAnimation();
			return clean;
		}
		if (
			key === "classicBlur" ||
			key === "classicSaturation" ||
			key === "backdropScrim" ||
			key === "canvasSaturation" ||
			key === "canvasOverscan" ||
			key === "canvasFadeMs" ||
			key === "lcdGlowStrength" ||
			key === "panelGap" ||
			key === "panelRadius" ||
			key === "artRadius" ||
			key === "menuRadius" ||
			key === "pillHeight" ||
			key === "toolbarHeight" ||
			key === "edgeWidth" ||
			key === "fontFamily" ||
			key === "uiShadows" ||
			key === "menuFadeAnim" ||
			key === "cardHoverZoom"
		) {
			applyCustomThemeTokens();
			return clean;
		}
		if (key === "dynamicAccent" || key === "customAccentHex" || key === "accentMinContrast") {
			safe(applyAccent);
			return clean;
		}
		if (key === "canvasDownscaleBlur") {
			applyCanvasStyle();
			return clean;
		}
		if (key === "canvasFps") {
			safe(syncCanvasPlayback);
			return clean;
		}
		if (key === "canvasQuality") {
			if (backgroundMode() === "canvas" && !perfDisablesHeavyBg()) {
				canvasState.loadedUri = null;
				canvasState.loadedQuality = null;
				safe(() => loadCanvasForItem(currentItem()));
			}
			return clean;
		}
		if (key === "suppressSidebarCanvas" || key === "keepBgWithSidebar") {
			safe(syncSidebarCanvasVideos);
			safe(checkSpicyLyrics);
			safe(syncCanvasPlayback);
			return clean;
		}
		if (key === "canvasCacheTracks" || key === "canvasCacheMb") {
			trimCanvasCache();
			return clean;
		}
		if (key === "disableAllBlur") {
			applyGlassStyle();
			safe(applyAccent);
			root.dispatchEvent(new Event("lm-optics-change"));
			return clean;
		}
		if (key in LAUNCHER_DEFAULTS) {
			applyLauncherFlags();
			safe(() => onLauncherPrefsChanged(key, readLauncherPrefs()));
			return clean;
		}
		if (key === "panelsMode") {
			applyPanelsMode();
			return clean;
		}
		if (key === "appearanceMode") {
			applyMode();
			return clean;
		}
		if (key === "playerLayout" || key === "playerWidth") {
			applyPlayerMode();
			return clean;
		}
		if (key === "vivyFps") {
			setVivyFps(Number(clean));
			return clean;
		}
		applyPerfProfile(true);
		return clean;
	}

	function copyPresetToCustom(presetId, slot = liveCustomSlot()) {
		if (!PERF_DEFAULTS[presetId] || !PERF_ENGINE_DEFAULTS[presetId]) return;
		const map = readPerfSettingsStore();
		const storeKey = customStoreKeyForSlot(slot);
		map[storeKey] = { ...PERF_DEFAULTS[presetId], ...PERF_ENGINE_DEFAULTS[presetId], bgMode: PERF_DEFAULTS[presetId].bgMode || "canvas" };
		savePerfSettingsStore(true);
		if (slot !== liveCustomSlot()) return;
		store(PERF_KEY, "custom");
		store(BG_KEY, map[storeKey].bgMode);
		applyPerfProfile(true);
	}

	function resetCustomSlot(slot = liveCustomSlot()) {
		const map = readPerfSettingsStore();
		const storeKey = customStoreKeyForSlot(slot);
		map[storeKey] = { ...PERF_DEFAULTS[storeKey] };
		savePerfSettingsStore(true);
		if (perfProfile() === "custom" && slot === liveCustomSlot()) {
			applyPerfProfile(true);
		}
	}

	function glassPrefs() {
		return activePerfPrefs();
	}

	function setGlassPref(key, value) {
		if (!GLASS_RANGES[key]) return;
		setActivePerfPref(key, value);
		applyGlassStyle();
		if (key === "frostTint" || key === "liquidTint" || key === "clearTint") safe(applyAccent);
		if (key === "liquidRefract" || key === "liquidFrost" || key === "liquidSidebarBlur") root.dispatchEvent(new Event("lm-optics-change"));
	}

	function lcdGlowStrength() {
		const v = activePerfPrefs().lcdGlowStrength;
		return Number.isFinite(Number(v)) ? Math.round(Number(v)) : THEME_CUSTOM_DEFAULTS.lcdGlowStrength;
	}

	function setLcdGlowStrength(value) {
		setActivePerfPref("lcdGlowStrength", value);
		applyCustomThemeTokens();
	}

	function resetGlassPrefsForMode(mode) {
		const map = readPerfSettingsStore();
		const storeKey = activePerfStoreKey();
		const next = { ...map[storeKey] };
		const keys =
			mode === "glass"
				? ["frostTint", "frostBlur", "frostGrain", "frostSidebarBlur", "frostMainBlur"]
				: mode === "liquid"
					? ["liquidTint", "liquidRefract", "liquidFrost", "liquidGloss", "liquidSwell", "liquidSidebarBlur", "liquidMainBlur"]
					: mode === "clear"
						? ["clearTint", "clearBlur", "clearSidebarBlur", "clearMainBlur"]
						: Object.keys(GLASS_DEFAULTS);
		for (const k of keys) next[k] = profileDefault(k, storeKey);
		map[storeKey] = next;
		savePerfSettingsStore(true);
		applyGlassStyle();
		safe(applyAccent);
		root.dispatchEvent(new Event("lm-optics-change"));
	}

	function resetActivePerfProfile() {
		const map = readPerfSettingsStore();
		const id = perfProfile();
		if (id === "custom") {
			resetCustomSlot(liveCustomSlot());
			return;
		}
		map[id] = { ...PERF_DEFAULTS[id] };
		savePerfSettingsStore(true);
		if (PERF_DEFAULTS[id]?.bgMode) {
			store(BG_KEY, PERF_DEFAULTS[id].bgMode);
		}
		applyPerfProfile(true);
	}

	// Estimates relative GPU, CPU, Memory, and Battery Life percentage deltas vs. Max Effect defaults (0% baseline).
	// GPU/CPU/Memory: negative % (green) = lower usage / saving; positive % (red) = heavier load.
	// Battery Life: positive % (green) = longer battery life; negative % (red) = faster drain.
	function estimatePerformanceImpact(prefsOverride = null, cfgOverride = null, bgOverride = null, panelOverride = null) {
		const p = prefsOverride || activePerfPrefs();
		const cfg = cfgOverride || activeEngineConfig();
		const bg = bgOverride || backgroundMode();
		const panel = panelOverride || panelsMode();

		let gpu = 0;
		let cpu = 0;
		let mem = 0;
		let batBonus = 0;

		// 1. Background engine cost (baseline = Canvas enabled + Kawarp available)
		const effectiveBg = cfg.heavyBgMode === "static" ? "classic" : bg;
		if (effectiveBg === "classic") {
			gpu -= 48;
			cpu -= 44;
			mem -= 36;
		} else if (effectiveBg === "static") {
			gpu -= cfg.kawarpEnabled ? 28 : 48;
			cpu -= cfg.kawarpEnabled ? 28 : 44;
			mem -= cfg.kawarpEnabled ? 12 : 36;
		} else if (effectiveBg === "animated") {
			gpu -= cfg.kawarpEnabled ? 12 : 48;
			cpu -= cfg.kawarpEnabled ? 18 : 44;
			mem -= cfg.kawarpEnabled ? 10 : 36;
		} else if (effectiveBg === "visualizer") {
			gpu += 6;
			cpu += 12;
			mem -= 8;
		}

		// Freeze mode slashes live GPU/CPU of active animated backgrounds while retaining 1 frame in RAM
		if (cfg.heavyBgMode === "freeze" && effectiveBg !== "classic") {
			gpu -= effectiveBg === "static" ? 8 : 34;
			cpu -= effectiveBg === "static" ? 8 : 30;
		}

		// 2. WebGL Kawarp engine knobs
		if (!cfg.kawarpEnabled && effectiveBg !== "classic") {
			gpu -= effectiveBg === "animated" || effectiveBg === "static" ? 10 : 6;
			cpu -= 5;
			mem -= 16;
		} else if (cfg.kawarpEnabled && (effectiveBg === "animated" || effectiveBg === "static" || effectiveBg === "canvas")) {
			const scaleWeight = effectiveBg === "canvas" ? 0.35 : 1;
			const scaleFactor = (cfg.kawarpScale / 25) ** 2 - 1;
			gpu += Math.round(scaleFactor * 14 * scaleWeight);
			mem += Math.round(scaleFactor * 10 * scaleWeight);
			if (effectiveBg === "animated" || effectiveBg === "canvas") {
				const fpsFactor = (cfg.kawarpFps - 20) / 20;
				const fpsWeight = effectiveBg === "animated" ? 1 : 0.35;
				gpu += Math.round(fpsFactor * 16 * fpsWeight);
				cpu += Math.round(fpsFactor * 10 * fpsWeight);
			}
			if (!cfg.kawarpAudioReactive) {
				cpu -= 3;
				mem -= 2;
			}
			if (cfg.kawarpBlurPasses !== 8) {
				gpu += Math.round(((cfg.kawarpBlurPasses - 8) / 16) * 10);
			}
		}
		if (effectiveBg === "classic" && cfg.classicBlur === 0) {
			gpu -= 6;
		}
		if (!cfg.uiShadows) {
			gpu -= 4;
		}
		if (!cfg.menuFadeAnim) {
			gpu -= 1;
			cpu -= 1;
		}
		if (!cfg.cardHoverZoom) {
			gpu -= 2;
			cpu -= 1;
		}
		if (!cfg.animatedCovers) {
			gpu -= 3;
			cpu -= 2;
			mem -= 4;
		}
		if (!cfg.miniVisualizer) {
			gpu -= 1;
			cpu -= 1;
		}

		// 3. Canvas & Motion Artwork knobs (baseline = Highest resolution + Native FPS)
		if (effectiveBg === "canvas") {
			if (cfg.canvasQuality === "auto") {
				gpu -= 3;
				cpu -= 4;
				mem -= 5;
			} else if (cfg.canvasQuality === "720") {
				gpu -= 3;
				cpu -= 4;
				mem -= 6;
			} else if (cfg.canvasQuality === "480") {
				gpu -= 8;
				cpu -= 10;
				mem -= 14;
			} else if (cfg.canvasQuality === "360") {
				gpu -= 12;
				cpu -= 14;
				mem -= 18;
			}
			if (cfg.canvasFps > 0) {
				const fpsSave = Math.max(0, (30 - Math.min(30, cfg.canvasFps)) / 25);
				gpu -= Math.round(3 + fpsSave * 16);
				cpu -= Math.round(1 + fpsSave * 6);
			}
			if (!cfg.motionArtworkEnabled) {
				cpu -= 2;
				mem -= 4;
			}
			if (cfg.suppressSidebarCanvas) {
				gpu -= 12;
				cpu -= 18;
				mem -= 14;
			} else if (!cfg.keepBgWithSidebar) {
				gpu -= 10;
				cpu -= 14;
				mem -= 10;
			}
			if (p.canvasBlur === 0) {
				gpu -= 6;
			} else if (!cfg.canvasDownscaleBlur) {
				gpu += Math.round(12 + (p.canvasBlur / 60) * 24);
				mem += 10;
			}
		} else if (effectiveBg === "visualizer") {
			const vf = Number(cfg.vivyFps ?? vivyFps());
			if (vf === 30) {
				gpu -= 18;
				cpu -= 16;
			} else if (vf === 60) {
				gpu -= 10;
				cpu -= 8;
			} else if (vf === 120) {
				gpu -= 4;
				cpu -= 3;
			}
		}

		// 4. Canvas cache memory limits (baseline: 6 tracks, 8 MB)
		const effMb = cfg.canvasCacheTracks === 0 ? 0 : cfg.canvasCacheMb;
		mem += Math.round(((effMb - 8) / 8) * 14 + ((cfg.canvasCacheTracks - 6) / 6) * 4);

		// 5. Focus & Sleep automation
		if (cfg.unfocusedAction === "play") {
			gpu += 16;
			cpu += 14;
		} else if (cfg.unfocusedAction === "unload") {
			mem -= 12;
			gpu -= 3;
		}
		if (!cfg.deepSleepMinimized) {
			mem += 18;
			gpu += 5;
			cpu += 5;
		} else {
			if (cfg.hiddenReleaseSec === 0) mem -= 5;
			else if (cfg.hiddenReleaseSec > 10) mem += Math.round(((cfg.hiddenReleaseSec - 5) / 25) * 8);
		}
		if (!cfg.pauseOnTrackPause) {
			gpu += 8;
			cpu += 6;
		}

		// 6. Glass & backdrop-filter compositor surfaces (baseline = Frosted 30px, 0px sidebar/main blur)
		if (cfg.disableAllBlur) {
			gpu -= 22;
			cpu -= 6;
			mem -= 18;
		} else if (panel === "glass") {
			gpu += Math.round(((p.frostBlur - 30) / 30) * 16);
			mem += Math.round(((p.frostBlur - 30) / 30) * 12);
			if (p.frostGrain > 0) {
				gpu += 2;
				mem += 2;
			}
			if (p.frostSidebarBlur !== 24) {
				gpu += Math.round(((p.frostSidebarBlur - 24) / 24) * 18);
				mem += Math.round(((p.frostSidebarBlur - 24) / 24) * 20);
			}
			if (p.frostMainBlur > 0) {
				gpu += Math.round((p.frostMainBlur / 40) * 28);
				mem += Math.round((p.frostMainBlur / 40) * 30);
			}
		} else if (panel === "liquid") {
			if (p.liquidRefract === 0) {
				gpu -= p.liquidFrost === 0 ? 22 : 12;
				cpu -= 6;
				mem -= p.liquidFrost === 0 ? 18 : 10;
			} else {
				gpu += Math.round(((p.liquidRefract - 40) / 60) * 10);
				cpu += Math.round(((p.liquidRefract - 40) / 60) * 4);
				mem += Math.round(((p.liquidRefract - 40) / 60) * 6);
			}
			if (p.liquidSwell === 0) {
				cpu -= 4;
				gpu -= 2;
			} else if (p.liquidSwell > 100) {
				cpu += Math.round(((p.liquidSwell - 100) / 100) * 3);
			}
			if (p.liquidSidebarBlur !== 18) {
				gpu += Math.round(((p.liquidSidebarBlur - 18) / 22) * 18);
				mem += Math.round(((p.liquidSidebarBlur - 18) / 22) * 20);
			}
			if (p.liquidMainBlur > 0) {
				gpu += Math.round((p.liquidMainBlur / 30) * 24);
				mem += Math.round((p.liquidMainBlur / 30) * 26);
			}
		} else if (panel === "clear") {
			gpu -= 16;
			mem -= 14;
			if (p.clearBlur > 0) {
				gpu += Math.round((p.clearBlur / 24) * 14);
				mem += Math.round((p.clearBlur / 24) * 10);
			}
			if (p.clearSidebarBlur !== 8) {
				gpu += Math.round(((p.clearSidebarBlur - 8) / 16) * 16);
				mem += Math.round(((p.clearSidebarBlur - 8) / 16) * 18);
			}
			if (p.clearMainBlur > 0) {
				gpu += Math.round((p.clearMainBlur / 24) * 22);
				mem += Math.round((p.clearMainBlur / 24) * 24);
			}
		}

		const clampPct = (v, min, max) => Math.round(Math.min(max, Math.max(min, v)));
		const gpuPct = clampPct(gpu, -92, 150);
		const cpuPct = clampPct(cpu, -90, 120);
		const memPct = clampPct(mem, -88, 140);
		// Positive battery % = longer battery life (saving); negative % = faster drain
		const batteryPct = clampPct(-(gpu * 0.55 + cpu * 0.35 + mem * 0.1) + batBonus, -85, 92);
		return { gpu: gpuPct, cpu: cpuPct, mem: memPct, battery: batteryPct };
	}

	// Lazily baked 128×128 monochrome noise tile for Frosted Acrylic Grain (0 KB allocated when grain = 0%).
	let acrylicNoiseSeed = null;
	let acrylicNoiseCanvas = null;
	let acrylicNoiseCtx = null;
	let acrylicNoiseImg = null;
	const acrylicNoiseCache = new Map();

	function getAcrylicNoiseUrl(grainPercent, mode) {
		const pct = Math.round(Math.min(100, Math.max(0, grainPercent)));
		if (pct <= 0) return "none";
		const key = `${pct}:${mode}`;
		const cached = acrylicNoiseCache.get(key);
		if (cached) {
			acrylicNoiseCache.delete(key);
			acrylicNoiseCache.set(key, cached);
			return cached;
		}
		if (!acrylicNoiseSeed) {
			acrylicNoiseSeed = new Uint8Array(128 * 128);
			let seed = 0x9e3779b9;
			for (let i = 0; i < acrylicNoiseSeed.length; i++) {
				seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
				acrylicNoiseSeed[i] = seed >>> 24;
			}
		}
		if (!acrylicNoiseCanvas) {
			acrylicNoiseCanvas = document.createElement("canvas");
			acrylicNoiseCanvas.width = 128;
			acrylicNoiseCanvas.height = 128;
			acrylicNoiseCtx = acrylicNoiseCanvas.getContext("2d");
		}
		if (!acrylicNoiseCtx) return "none";
		acrylicNoiseImg ??= acrylicNoiseCtx.createImageData(128, 128);
		const data = acrylicNoiseImg.data;
		const maxAlpha = (pct / 100) * (mode === "light" ? 28 : 34); // subtle matte Windows Acrylic grain
		for (let i = 0; i < acrylicNoiseSeed.length; i++) {
			const v = acrylicNoiseSeed[i];
			const p = i * 4;
			// Bipolar light/dark grain centered around mid-grey so it adds crisp texture without washing out colour
			const shade = v > 127 ? 255 : 0;
			const a = Math.round((Math.abs(v - 127.5) / 127.5) * maxAlpha);
			data[p] = shade;
			data[p + 1] = shade;
			data[p + 2] = shade;
			data[p + 3] = a;
		}
		acrylicNoiseCtx.putImageData(acrylicNoiseImg, 0, 0);
		const url = `url("${acrylicNoiseCanvas.toDataURL("image/png")}")`;
		acrylicNoiseCache.set(key, url);
		while (acrylicNoiseCache.size > 24) {
			acrylicNoiseCache.delete(acrylicNoiseCache.keys().next().value);
		}
		return url;
	}

	function applyGlassStyle() {
		const p = glassPrefs();
		const noBlur = !!activeEngineConfig().disableAllBlur;
		const panel = panelsMode();
		const isLight = state.mode === "light";
		setRootDataIfChanged("lmNoBlur", noBlur ? "1" : "0");
		// Smoothly ramp saturation from 100% at 0px up to target% so dragging a blur slider off 0px never flashes/pops.
		const satRamp = (blurPx, maxSat, rampPx = 16) => `${Math.round(100 + Math.min(1, Math.max(0, blurPx) / rampPx) * (maxSat - 100))}%`;

		// Frosted tokens
		const frostReg = noBlur ? 0 : Math.round(p.frostBlur);
		const frostThick = noBlur ? 0 : Math.round(p.frostBlur * 1.333);
		const frostThin = noBlur ? 0 : Math.round(p.frostBlur * 0.667);
		const frostSide = noBlur ? 0 : Math.round(p.frostSidebarBlur);
		const frostMain = noBlur ? 0 : Math.round(p.frostMainBlur);
		setRootPropIfChanged("--lm-frost-blur-regular", `${frostReg}px`);
		setRootPropIfChanged("--lm-frost-blur-thick", `${frostThick}px`);
		setRootPropIfChanged("--lm-frost-blur-thin", `${frostThin}px`);
		setRootPropIfChanged("--lm-frost-sat", satRamp(frostReg, 180, 12));
		setRootPropIfChanged("--lm-frost-sidebar-blur", `${frostSide}px`);
		setRootPropIfChanged("--lm-frost-sidebar-sat", satRamp(frostSide, 180, 16));
		setRootPropIfChanged("--lm-frost-main-blur", `${frostMain}px`);
		setRootPropIfChanged("--lm-frost-main-sat", satRamp(frostMain, 180, 16));
		setRootDataIfChanged("lmFrostBlur", frostReg > 0 ? "1" : "0");
		setRootDataIfChanged("lmFrostSidebarBlur", frostSide > 0 ? "1" : "0");
		setRootDataIfChanged("lmFrostMainBlur", frostMain > 0 ? "1" : "0");
		const wantGrain = panel === "glass" && p.frostGrain > 0 && !mqSolid.matches;
		setRootDataIfChanged("lmFrostGrain", wantGrain ? "1" : "0");
		setRootPropIfChanged("--lm-acrylic-noise", wantGrain ? getAcrylicNoiseUrl(p.frostGrain, state.mode) : "none");

		// Liquid tokens (Centre Frost fallback, Control/Button & Middle Panel Blur, & Gloss / Specular Bevel scale)
		const liqSide = noBlur ? 0 : Math.round(p.liquidSidebarBlur);
		const liqMain = noBlur ? 0 : Math.round(p.liquidMainBlur);
		const liqFrost = noBlur ? 0 : p.liquidFrost;
		setRootPropIfChanged("--lm-liquid-frost", `${liqFrost}px`);
		setRootPropIfChanged("--lm-liquid-sidebar-blur", `${liqSide}px`);
		setRootPropIfChanged("--lm-liquid-sidebar-sat", satRamp(liqSide, 150, 10));
		setRootPropIfChanged("--lm-liquid-main-blur", `${liqMain}px`);
		setRootPropIfChanged("--lm-liquid-main-sat", satRamp(liqMain, 150, 12));
		setRootDataIfChanged("lmLiquidSidebarBlur", liqSide > 0 ? "1" : "0");
		setRootDataIfChanged("lmLiquidMainBlur", liqMain > 0 ? "1" : "0");
		setRootDataIfChanged("lmLiquidOptics", !noBlur && (p.liquidRefract > 0 || p.liquidFrost > 0) ? "1" : "0");
		if (panel === "liquid" && !mqSolid.matches) {
			const g = p.liquidGloss / 100;
			const sc = (base) => Math.min(1, Math.max(0, Math.round(base * g * 1000) / 1000));
			const hi = isLight ? sc(0.95) : sc(0.48);
			const side = isLight ? sc(0.65) : sc(0.2);
			const bot = isLight ? sc(0.6) : sc(0.14);
			const sheen1 = isLight ? sc(0.34) : sc(0.12);
			const sheen2 = isLight ? sc(0.1) : sc(0.035);
			setRootPropIfChanged("--lm-glass-highlight", `rgba(255, 255, 255, ${hi})`);
			setRootPropIfChanged("--lm-glass-rim-side", `rgba(255, 255, 255, ${side})`);
			setRootPropIfChanged("--lm-glass-rim-bottom", `rgba(255, 255, 255, ${bot})`);
			setRootPropIfChanged("--lm-glass-sheen", `linear-gradient(155deg, rgba(255, 255, 255, ${sheen1}), transparent 38%, transparent 65%, rgba(255, 255, 255, ${sheen2}))`);
		} else {
			for (const prop of ["--lm-glass-highlight", "--lm-glass-rim-side", "--lm-glass-rim-bottom", "--lm-glass-sheen"]) {
				removeRootPropIfPresent(prop);
			}
		}

		// Clear tokens (panels, playbar & toolbar pills, sticky header, menus, floating blur, and middle panel blur)
		const ct = p.clearTint / 100;
		const cRgb = isLight ? "255, 255, 255" : "20, 20, 24";
		const cMenuRgb = isLight ? "250, 250, 252" : "28, 28, 32";
		const panelA = Math.round(ct * 1000) / 1000;
		const pillA = Math.round(Math.min(0.92, ct + (isLight ? 0.14 : 0.08)) * 1000) / 1000;
		const stickyA = Math.round(Math.min(0.94, ct + (isLight ? 0.24 : 0.18)) * 1000) / 1000;
		const menuA = Math.round(Math.min(0.95, Math.max(isLight ? 0.64 : 0.56, ct + (isLight ? 0.56 : 0.5))) * 1000) / 1000;
		const clrFloat = noBlur ? 0 : Math.round(p.clearBlur);
		const clrSide = noBlur ? 0 : Math.round(p.clearSidebarBlur);
		const clrMain = noBlur ? 0 : Math.round(p.clearMainBlur);
		setRootPropIfChanged("--lm-clear-panel-bg", panelA > 0 ? `rgba(${cRgb}, ${panelA})` : "transparent");
		setRootPropIfChanged("--lm-clear-pill-bg", `rgba(${cRgb}, ${pillA})`);
		setRootPropIfChanged("--lm-clear-sticky-bg", `rgba(${cRgb}, ${stickyA})`);
		setRootPropIfChanged("--lm-clear-menu-bg", `rgba(${cMenuRgb}, ${menuA})`);
		setRootPropIfChanged("--lm-clear-blur", `${clrFloat}px`);
		setRootPropIfChanged("--lm-clear-sat", satRamp(clrFloat, 140, 12));
		setRootPropIfChanged("--lm-clear-sidebar-blur", `${clrSide}px`);
		setRootPropIfChanged("--lm-clear-sidebar-sat", satRamp(clrSide, 140, 12));
		setRootPropIfChanged("--lm-clear-main-blur", `${clrMain}px`);
		setRootPropIfChanged("--lm-clear-main-sat", satRamp(clrMain, 140, 12));
		setRootDataIfChanged("lmClearBlur", clrFloat > 0 ? "1" : "0");
		setRootDataIfChanged("lmClearSidebarBlur", clrSide > 0 ? "1" : "0");
		setRootDataIfChanged("lmClearMainBlur", clrMain > 0 ? "1" : "0");

		// Unified Soft Studio launcher blur & dynamic tint surface tokens
		const clamp01 = (v, lo = 0, hi = 1) => Math.round(Math.min(hi, Math.max(lo, v)) * 1000) / 1000;
		const ctrlBlur = panel === "glass" ? frostSide : panel === "liquid" ? liqSide : clrSide;
		const ctrlSat = panel === "glass" ? satRamp(frostSide, 180, 16) : panel === "liquid" ? satRamp(liqSide, 165, 10) : satRamp(clrSide, 140, 12);
		const mainBlur = panel === "glass" ? frostMain : panel === "liquid" ? liqMain : clrMain;
		const mainSat = panel === "glass" ? satRamp(frostMain, 180, 16) : panel === "liquid" ? satRamp(liqMain, 150, 12) : satRamp(clrMain, 140, 12);
		const floatBlur = panel === "glass" ? frostReg : panel === "liquid" ? (liqFrost === 0 ? 0 : Math.round(liqFrost * 1.5)) : clrFloat;
		const floatSat = panel === "glass" ? satRamp(frostReg, 180, 12) : panel === "liquid" ? satRamp(floatBlur, 175, 12) : satRamp(clrFloat, 140, 12);

		setRootPropIfChanged("--lcl-ctrl-blur", `${ctrlBlur}px`);
		setRootPropIfChanged("--lcl-ctrl-sat", ctrlSat);
		setRootPropIfChanged("--lcl-panel-blur", `${mainBlur}px`);
		setRootPropIfChanged("--lcl-panel-sat", mainSat);
		setRootPropIfChanged("--lcl-float-blur", `${floatBlur}px`);
		setRootPropIfChanged("--lcl-float-sat", floatSat);
		setRootDataIfChanged("lmCtrlBlur", ctrlBlur > 0 && !noBlur ? "1" : "0");
		setRootDataIfChanged("lmMainBlur", mainBlur > 0 && !noBlur ? "1" : "0");
		setRootDataIfChanged("lmFloatBlur", floatBlur > 0 && !noBlur ? "1" : "0");

		let dynCard, dynHover, dynGlass, dynScrolled, dynSheet;
		if (panel === "glass") {
			const t = p.frostTint / 100;
			if (isLight) {
				const ca = clamp01(t * 1.18, 0.18, 0.94);
				dynCard = `rgba(255, 255, 255, ${ca})`;
				dynHover = `rgba(255, 255, 255, ${clamp01(ca + 0.14, 0.28, 0.98)})`;
				dynGlass = `rgba(248, 250, 253, ${clamp01(t * 1.34, 0.22, 0.96)})`;
				dynScrolled = `rgba(244, 248, 252, ${clamp01(t * 1.42, 0.30, 0.97)})`;
				dynSheet = `rgba(244, 248, 252, ${clamp01(t * 1.48, 0.55, 0.98)})`;
			} else {
				const ca = clamp01(t * 0.24, 0.03, 0.34);
				dynCard = `rgba(255, 255, 255, ${ca})`;
				dynHover = `rgba(255, 255, 255, ${clamp01(ca + 0.05, 0.07, 0.42)})`;
				dynGlass = `rgba(22, 28, 40, ${clamp01(t * 1.18, 0.14, 0.94)})`;
				dynScrolled = `rgba(18, 25, 38, ${clamp01(t * 1.28, 0.22, 0.96)})`;
				dynSheet = `rgba(16, 22, 34, ${clamp01(t * 1.38, 0.45, 0.97)})`;
			}
		} else if (panel === "liquid") {
			const t = p.liquidTint / 100;
			if (isLight) {
				const ca = clamp01(0.40 + t * 0.98, 0.14, 0.94);
				dynCard = `rgba(255, 255, 255, ${ca})`;
				dynHover = `rgba(255, 255, 255, ${clamp01(ca + 0.16, 0.26, 0.98)})`;
				dynGlass = `rgba(255, 255, 255, ${clamp01(0.44 + t * 0.98, 0.18, 0.96)})`;
				dynScrolled = `rgba(244, 248, 252, ${clamp01(0.56 + t * 0.98, 0.28, 0.97)})`;
				dynSheet = `rgba(244, 248, 252, ${clamp01(0.68 + t * 0.82, 0.52, 0.98)})`;
			} else {
				const ca = clamp01(0.035 + t * 0.22, 0.02, 0.30);
				dynCard = `rgba(255, 255, 255, ${ca})`;
				dynHover = `rgba(255, 255, 255, ${clamp01(ca + 0.05, 0.06, 0.36)})`;
				dynGlass = `rgba(24, 31, 44, ${clamp01(0.28 + t * 1.16, 0.12, 0.92)})`;
				dynScrolled = `rgba(18, 25, 38, ${clamp01(0.44 + t * 1.16, 0.20, 0.95)})`;
				dynSheet = `rgba(16, 22, 34, ${clamp01(0.60 + t * 1.0, 0.48, 0.96)})`;
			}
		} else {
			const t = p.clearTint / 100;
			if (isLight) {
				const ca = clamp01(0.18 + t * 0.86, 0.12, 0.92);
				dynCard = `rgba(255, 255, 255, ${ca})`;
				dynHover = `rgba(255, 255, 255, ${clamp01(ca + 0.14, 0.22, 0.97)})`;
				dynGlass = `rgba(255, 255, 255, ${clamp01(0.24 + t * 0.84, 0.16, 0.94)})`;
				dynScrolled = `rgba(244, 248, 252, ${clamp01(0.38 + t * 0.72, 0.26, 0.96)})`;
				dynSheet = `rgba(244, 248, 252, ${clamp01(0.64 + t * 0.40, 0.58, 0.97)})`;
			} else {
				const ca = clamp01(0.03 + t * 0.16, 0.02, 0.24);
				dynCard = `rgba(255, 255, 255, ${ca})`;
				dynHover = `rgba(255, 255, 255, ${clamp01(ca + 0.05, 0.06, 0.30)})`;
				dynGlass = `rgba(16, 22, 34, ${clamp01(0.14 + t * 0.86, 0.08, 0.92)})`;
				dynScrolled = `rgba(16, 22, 34, ${clamp01(0.28 + t * 0.80, 0.16, 0.94)})`;
				dynSheet = `rgba(16, 22, 34, ${clamp01(0.56 + t * 0.48, 0.52, 0.96)})`;
			}
		}
		setRootPropIfChanged("--lcl-dyn-card", dynCard);
		setRootPropIfChanged("--lcl-dyn-card-hover", dynHover);
		setRootPropIfChanged("--lcl-dyn-glass", dynGlass);
		setRootPropIfChanged("--lcl-dyn-glass-scrolled", dynScrolled);
		setRootPropIfChanged("--lcl-dyn-glass-sheet", dynSheet);
	}

	function applyCustomThemeTokens() {
		const cfg = activeEngineConfig();
		const isCustom = perfProfile() === "custom";
		setRootPropIfChanged("--lm-classic-blur", `${cfg.classicBlur}px`);
		setRootPropIfChanged("--lm-classic-sat", `${cfg.classicSaturation}%`);
		setRootPropIfChanged("--lm-canvas-sat", String(Math.round((cfg.canvasSaturation / 100) * 100) / 100));
		setRootPropIfChanged("--lm-canvas-overscan", String(cfg.canvasOverscan));
		setRootPropIfChanged("--lm-canvas-fade", `${cfg.canvasFadeMs}ms`);
		setRootDataIfChanged("lmCanvasNofilter", canvasBlur() <= 0 && cfg.canvasSaturation === 100 ? "1" : "0");
		setRootDataIfChanged("lmShadows", cfg.uiShadows ? "1" : "0");
		setRootDataIfChanged("lmMenuAnim", cfg.menuFadeAnim ? "1" : "0");
		setRootDataIfChanged("lmCardHover", cfg.cardHoverZoom ? "1" : "0");

		if (isCustom && cfg.backdropScrim !== THEME_CUSTOM_DEFAULTS.backdropScrim) {
			const a = Math.round((cfg.backdropScrim / 100) * 100) / 100;
			setRootPropIfChanged("--lm-scrim", state.mode === "light" ? `rgba(255, 255, 255, ${a})` : `rgba(0, 0, 0, ${a})`);
		} else {
			removeRootPropIfPresent("--lm-scrim");
		}
		if (isCustom) {
			const a = Math.round((cfg.backdropScrim / 100) * 100) / 100;
			setRootPropIfChanged("--lcl-scrim-override", a <= 0 ? "transparent" : (state.mode === "light" ? `rgba(255, 255, 255, ${a})` : `rgba(0, 0, 0, ${a})`));
		} else {
			removeRootPropIfPresent("--lcl-scrim-override");
		}
		const glow = lcdGlowStrength();
		setRootPropIfChanged("--lm-ambience-strength-custom", `${glow}%`);
		setRootPropIfChanged("--lm-ambience-alpha", String(Math.round((glow / 100) * 1000) / 1000));
		setRootDataIfChanged("lmCustomGlow", "1");

		if (isCustom) {
			setRootPropIfChanged("--lm-gap", `${cfg.panelGap}px`);
			setRootPropIfChanged("--lm-radius-panel", `${cfg.panelRadius}px`);
			setRootPropIfChanged("--lm-radius-art", `${cfg.artRadius}px`);
			setRootPropIfChanged("--lm-radius-art-sm", `${Math.max(0, Math.round(cfg.artRadius * 0.75))}px`);
			setRootPropIfChanged("--lm-radius-art-hero", `${Math.max(0, Math.round(cfg.artRadius * 1.25))}px`);
			setRootPropIfChanged("--lm-radius-menu", `${cfg.menuRadius}px`);
			setRootPropIfChanged("--lm-radius-menu-item", `${Math.max(0, Math.round(cfg.menuRadius * 0.58))}px`);
			setRootPropIfChanged("--lm-pill-h", `${cfg.pillHeight}px`);
			setRootPropIfChanged("--lm-toolbar-h", `${cfg.toolbarHeight}px`);
			setRootPropIfChanged("--lm-edge-w", `${cfg.edgeWidth}px`);
			ensureFontLoaded(cfg.fontFamily);
			setRootPropIfChanged("--lm-font", FONT_STACKS[cfg.fontFamily] || FONT_STACKS.inter);
		} else {
			for (const prop of [
				"--lm-gap",
				"--lm-radius-panel",
				"--lm-radius-art",
				"--lm-radius-art-sm",
				"--lm-radius-art-hero",
				"--lm-radius-menu",
				"--lm-radius-menu-item",
				"--lm-pill-h",
				"--lm-toolbar-h",
				"--lm-edge-w",
				"--lm-font",
			]) {
				removeRootPropIfPresent(prop);
			}
		}
	}

	function applyKawarpOptions() {
		const kawarp = state.kawarp;
		if (!kawarp) return;
		const cfg = activeEngineConfig();
		kawarp.setOptions({
			warpIntensity: cfg.kawarpWarpIntensity / 100,
			blurPasses: cfg.kawarpBlurPasses,
			saturation: cfg.kawarpSaturation / 100,
			dithering: cfg.kawarpDithering,
			scale: cfg.kawarpZoom / 100,
			transitionDuration: state.kawarpShown ? cfg.kawarpTransitionMs : Math.min(500, cfg.kawarpTransitionMs),
		});
		settleKawarp();
	}

	// The panels' look lives on <html> for user.css; the accent is measured against what they now show
	function applyPanelsMode() {
		setRootDataIfChanged("lmPanels", panelsMode());
		applyGlassStyle();
		root.dispatchEvent(new Event("lm-material-change"));
		safe(applyAccent);
		safe(() => lclApi.refresh());
	}

	function sizeKawarp() {
		const canvas = backdrop().querySelector(".lm-backdrop-canvas");
		const scale = Math.max(0.15, Math.min(0.6, (activeEngineConfig().kawarpScale || 25) / 100));
		canvas.width = Math.max(1, Math.round(innerWidth * scale));
		canvas.height = Math.max(1, Math.round(innerHeight * scale));
		state.kawarp?.resize();
	}

	let kawarpResizeBound = false;

	// Free the ANGLE/WebGL context and FBO textures when Kawarp isn't needed (Canvas covering, Blur mode, or minimized)
	function disposeKawarp() {
		if (loop.id) {
			cancelAnimationFrame(loop.id);
			loop.id = 0;
		}
		if (loop.timer) {
			clearTimeout(loop.timer);
			loop.timer = 0;
		}
		state.settleUntil = 0;
		const kawarp = state.kawarp;
		if (!kawarp) return;
		const gl = kawarp.gl;
		try {
			kawarp.dispose();
		} catch {}
		try {
			gl?.getExtension("WEBGL_lose_context")?.loseContext();
		} catch {}
		state.kawarp = undefined;
		state.kawarpShown = false;
		state.kawarpStale = true;
		setKawarpActive(false);
		const host = document.getElementById("lm-backdrop");
		const oldCanvas = host?.querySelector(".lm-backdrop-canvas");
		if (oldCanvas) {
			const fresh = document.createElement("canvas");
			fresh.className = "lm-backdrop-canvas";
			oldCanvas.replaceWith(fresh);
		}
	}

	function clearBackdropLayers() {
		const host = document.getElementById("lm-backdrop");
		if (!host) return;
		const layers = host.querySelectorAll(".lm-backdrop-layer");
		for (let i = 0; i < layers.length; i++) {
			layers[i].style.backgroundImage = "none";
			layers[i].classList.remove("is-visible");
		}
	}

	// undefined = not tried yet, null = unavailable (no WebGL, bundle missing): the CSS layers take over
	function ensureKawarp() {
		if (state.kawarp !== undefined) return state.kawarp;
		state.kawarp = null;
		try {
			const Kawarp = window.__lmKawarp;
			if (!Kawarp) throw new Error("Kawarp shader bundle missing");
			const canvas = backdrop().querySelector(".lm-backdrop-canvas");
			sizeKawarp();
			const cfg = activeEngineConfig();
			state.kawarp = new Kawarp(canvas, {
				...KAWARP_OPTIONS,
				warpIntensity: cfg.kawarpWarpIntensity / 100,
				blurPasses: cfg.kawarpBlurPasses,
				saturation: cfg.kawarpSaturation / 100,
				dithering: cfg.kawarpDithering,
				scale: cfg.kawarpZoom / 100,
				transitionDuration: Math.min(500, cfg.kawarpTransitionMs),
			});
			state.kawarpError = null;
			state.speed = PAUSED_SPEED;
			canvas.addEventListener("webglcontextlost", (e) => {
				e.preventDefault();
				warn("WebGL context lost; recovering backdrop");
				disposeKawarp();
				loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
			}, { once: true });
			if (!kawarpResizeBound) {
				kawarpResizeBound = true;
				let pending = 0;
				addEventListener("resize", () => {
					if (!state.kawarp) return;
					cancelAnimationFrame(pending);
					pending = requestAnimationFrame(() => {
						if (!state.kawarp) return;
						if (isCanvasCovering()) {
							state.kawarpStale = true;
							return;
						}
						sizeKawarp(); // resizing clears the canvas: draw it again
						settleKawarp();
					});
				});
			}
		} catch (e) {
			state.kawarpError = e?.message || "WebGL unavailable";
			warn("Kawarp unavailable, using the CSS backdrop:", e);
			const bg = backgroundMode();
			if (bg === "static" || bg === "animated") {
				notifyUser("webgl-unavailable", "WebGL is unavailable (falling back to Blur). Enable Hardware Acceleration in Spotify settings for Fluid/Animated backgrounds.", true, 6500);
			}
			refreshSettingsMenu();
		}
		return state.kawarp;
	}

	function setKawarpActive(active) {
		backdrop().classList.toggle("lm-kawarp", active);
		safe(() => windowControlsState.sample?.());
	}

	// Kawarp's own start() runs an uncapped requestAnimationFrame loop: the theme renders from its own capped loop.
	// start() still seeds Kawarp's clock (so the first frame doesn't jump by the time it was stopped); the loop it
	// queues is cancelled at once (`animationId` is private, but a plain field), as Spicy Lyrics does.
	const loop = { id: 0, timer: 0, last: 0 };

	function usesClassicBackdrop(mode) {
		if (perfDisablesHeavyBg()) return true;
		if (mode === "classic") return true;
		if (perfDisablesKawarp() && (mode === "static" || mode === "animated")) return true;
		return (mode === "canvas" || mode === "visualizer") && mqMotion.matches;
	}

	function loopWanted() {
		const mode = backgroundMode();
		if (isCanvasCovering() || isVisualizerCovering() || perfDisablesKawarp()) return false;
		const allowMotion = isEffectivelyFocused() && !perfFreezesMotion();
		const animated = allowMotion && (mode === "animated" || (mode === "canvas" && !mqMotion.matches));
		return (
			!!state.kawarp &&
			!document.hidden &&
			!mqTransparency.matches &&
			(animated || performance.now() < state.settleUntil)
		);
	}

	function scheduleNextKawarpTick(fps) {
		if (fps >= 55) {
			loop.id = requestAnimationFrame(tick);
			return;
		}
		const wait = Math.max(4, Math.floor(1000 / fps - 4));
		loop.timer = setTimeout(() => {
			loop.timer = 0;
			if (!loopWanted()) {
				state.kawarp?.stop();
				return;
			}
			loop.id = requestAnimationFrame(tick);
		}, wait);
	}

	function tick(now) {
		loop.id = 0;
		const kawarp = state.kawarp;
		if (!loopWanted()) return kawarp?.stop();
		const fps = Math.max(5, Math.min(60, activeEngineConfig().kawarpFps || BG_FPS));
		if (fps >= 55 && now - loop.last < 1000 / fps - 2) {
			loop.id = requestAnimationFrame(tick);
			return;
		}
		loop.last = now;
		kawarp.renderFrame();
		scheduleNextKawarpTick(fps);
	}

	function syncAnimation() {
		const kawarp = state.kawarp;
		if (!kawarp) return;
		applySpeed();
		const wanted = loopWanted();
		if (wanted && !loop.id && !loop.timer) {
			kawarp.start();
			if (kawarp.animationId != null) cancelAnimationFrame(kawarp.animationId);
			kawarp.animationId = null;
			loop.last = 0;
			loop.id = requestAnimationFrame(tick);
		} else if (!wanted && (loop.id || loop.timer)) {
			if (loop.id) {
				cancelAnimationFrame(loop.id);
				loop.id = 0;
			}
			if (loop.timer) {
				clearTimeout(loop.timer);
				loop.timer = 0;
			}
			kawarp.stop();
		}
	}

	// After a new image (or a resize) the loop runs while the cross-fade plays, then a static background freezes.
	// While unfocused or in a motion-freezing profile, draw a single instant frame and sleep at 0% GPU instead of a 1s cross-fade.
	function settleKawarp() {
		const kawarp = state.kawarp;
		if (!kawarp || document.hidden) return;
		if (!isEffectivelyFocused() || perfFreezesMotion()) {
			const prev = kawarp.transitionDuration;
			kawarp.transitionDuration = 0;
			kawarp.renderFrame();
			kawarp.transitionDuration = state.kawarpShown ? KAWARP_TRANSITION : prev;
			state.settleUntil = 0;
			syncAnimation();
			return;
		}
		state.settleUntil = performance.now() + kawarp.transitionDuration + 150;
		syncAnimation();
	}

	// ---- Speed: the song's audio analysis (see speedFromAnalysis), the paused drift otherwise
	const analysis = { uri: null, data: null };

	async function loadAnalysis(uri, force = false) {
		analysis.uri = uri;
		analysis.data = null;
		if (document.hidden || !isEffectivelyFocused() || perfFreezesMotion() || perfDisablesKawarp() || !activeEngineConfig().kawarpAudioReactive) return;
		const mode = backgroundMode();
		const wantsAnalysis = mode === "animated" || (force && mode === "canvas" && !matchMedia(MOTION_QUERY).matches);
		if (!wantsAnalysis || !uri?.startsWith("spotify:track:")) return;
		if (typeof Spicetify.getAudioData !== "function") return;
		try {
			const data = await Spicetify.getAudioData(uri);
			if (analysis.uri === uri && data?.track && Array.isArray(data.sections) && Array.isArray(data.beats)) {
				analysis.data = data;
			}
		} catch {
			// Many tracks have no analysis (404): they animate at the base speed
		}
	}

	function targetSpeed() {
		const cfg = activeEngineConfig();
		const mul = (cfg.kawarpSpeedMul || 100) / 100;
		if (cfg.pauseOnTrackPause && !Spicetify.Player.isPlaying?.()) return PAUSED_SPEED * mul;
		const seconds = (Spicetify.Player.getProgress?.() || 0) / 1000;
		const speed = (analysis.data ? speedFromAnalysis(seconds, analysis.data) : 1) * mul;
		return matchMedia(MOTION_QUERY).matches ? Math.min(speed, PAUSED_SPEED) : speed; // reduced motion: the drift
	}

	// Kawarp eases between speeds itself
	function applySpeed() {
		const kawarp = state.kawarp;
		if (!kawarp) return;
		const speed = targetSpeed();
		if (speed === state.speed) return;
		state.speed = speed;
		kawarp.animationSpeed = speed;
	}

	function store(key, value) {
		const str = String(value);
		storageCache.set(key, str);
		try {
			localStorage.setItem(key, str);
		} catch {}
	}

	function applyPerfProfile(reloadBackdrops = true) {
		const profile = perfProfile();
		setRootDataIfChanged("lmPerf", profile);
		applyMode();
		applyPanelsMode();
		applyPlayerMode();
		applyLauncherFlags();
		safe(() => onLauncherPrefsChanged("*", readLauncherPrefs()));
		const targetVivyFps = Number(activeEngineConfig().vivyFps ?? 0);
		if (vivyFps() !== targetVivyFps) safe(() => setVivyFps(targetVivyFps));
		trimCanvasCache();
		writeVivyBgPrefs({ dim: vivyDim() });
		applyCanvasStyle();
		safe(syncSidebarCanvasVideos);
		safe(checkSpicyLyrics);
		applyVivyPreviewStyle();
		applyKawarpOptions();
		root.dispatchEvent(new Event("lm-optics-change"));
		if (!reloadBackdrops) return;
		const bg = backgroundMode();
		if (perfDisablesHeavyBg()) {
			deactivateCanvas(true);
			disposeKawarp();
			analysis.data = null;
			safe(syncVisualizer);
			loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
		} else {
			if (bg !== "canvas") deactivateCanvas(bg === "visualizer" || bg === "classic");
			if (perfDisablesKawarp() || usesClassicBackdrop(bg) || bg === "visualizer") {
				disposeKawarp();
				analysis.data = null;
			}
			if (bg === "canvas") {
				const needQualityReload = canvasState.active && canvasState.source === "canvas" && canvasState.loadedQuality !== canvasQualityTag();
				if ((!canvasState.active || needQualityReload) && !matchMedia(MOTION_QUERY).matches && !matchMedia(TRANSPARENCY_QUERY).matches) {
					if (needQualityReload) {
						canvasState.loadedUri = null;
						canvasState.loadedQuality = null;
					}
					safe(() => loadCanvasForItem(currentItem()));
				} else {
					safe(syncCanvasPlayback);
				}
				if (!isCanvasCovering()) {
					loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
				}
			} else if (bg === "visualizer") {
				safe(() => syncVisualizer(true));
			} else {
				loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
				if (bg === "animated" && !perfFreezesMotion() && !perfDisablesKawarp() && !analysis.data) {
					loadAnalysis(currentItem()?.uri);
				}
			}
			safe(syncVisualizer);
			syncAnimation();
		}
	}

	function setPerfProfile(mode) {
		if (!PERF_MODES.some(([id]) => id === mode)) return;
		store(PERF_KEY, mode);
		const storeKey = mode === "custom" ? customStoreKeyForSlot(liveCustomSlot()) : mode;
		const savedBg = readPerfSettingsStore()[storeKey]?.bgMode;
		if (BG_MODES.some(([m]) => m === savedBg)) store(BG_KEY, savedBg);
		applyPerfProfile(true);
		refreshSettingsMenu();
	}

	function setBackgroundMode(mode) {
		const before = backgroundMode();
		store(BG_KEY, mode);
		const storeKey = activePerfStoreKey();
		const map = readPerfSettingsStore();
		if (map[storeKey]) {
			map[storeKey] = { ...map[storeKey], bgMode: mode };
			savePerfSettingsStore(true);
		}
		if (usesClassicBackdrop(mode) || mode === "visualizer") {
			disposeKawarp();
			analysis.data = null;
		} else if ((mode === "animated" || (mode === "canvas" && !matchMedia(MOTION_QUERY).matches)) && !analysis.data) {
			loadAnalysis(currentItem()?.uri);
		}
		onCanvasModeChange(mode);
		safe(syncVisualizer);
		safe(() => lclApi.refresh());
		if (
			(mode !== "visualizer" || usesClassicBackdrop(mode) || vivyState.failed) &&
			(usesClassicBackdrop(before) !== usesClassicBackdrop(mode) || (mode !== "canvas" && state.kawarpStale))
		) {
			loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
		}
		syncAnimation();
		if (mode === "visualizer" && vivyState.failed) {
			const msg = vivyState.reason === "not-installed"
				? "Visualizer requires the Vivy custom app. Install Vivy for Spicetify, then click Retry."
				: vivyState.error || "Visualizer unavailable.";
			notifyUser("vivy-unavailable", msg, true, 6500, true);
		} else if ((mode === "static" || mode === "animated") && state.kawarp === null && state.kawarpError) {
			notifyUser("webgl-unavailable", "WebGL is unavailable (falling back to Blur). Enable Hardware Acceleration in Spotify settings for Fluid/Animated backgrounds.", true, 6500, true);
		} else if ((mode === "canvas" || mode === "visualizer") && matchMedia(MOTION_QUERY).matches) {
			notifyUser("reduced-motion", "Canvas & Visualizer are paused because OS Reduced Motion is enabled.", false, 5500, true);
		}
		refreshSettingsMenu();
	}

	function setAppearanceMode(mode) {
		if (!APPEARANCE_MODES.some(([m]) => m === mode)) return;
		if (perfProfile() === "custom") {
			writeCustomEnginePref("appearanceMode", mode, liveCustomSlot());
		} else {
			store(APPEARANCE_KEY, mode);
			applyMode();
		}
		refreshSettingsMenu();
	}

	function setPlayerLayoutMode(mode) {
		if (!PLAYER_LAYOUTS.some(([m]) => m === mode)) return;
		if (perfProfile() === "custom") {
			writeCustomEnginePref("playerLayout", mode, liveCustomSlot());
		} else {
			store(PLAYER_LAYOUT_KEY, mode);
			applyPlayerMode();
		}
		refreshSettingsMenu();
	}

	function setPlayerWidthMode(mode) {
		if (!PLAYER_WIDTHS.some(([m]) => m === mode)) return;
		if (perfProfile() === "custom") {
			writeCustomEnginePref("playerWidth", mode, liveCustomSlot());
		} else {
			store(PLAYER_WIDTH_KEY, mode);
			applyPlayerMode();
		}
		refreshSettingsMenu();
	}

	function setPanelsMode(mode) {
		if (!PANEL_MODES.some(([m]) => m === mode)) return;
		if (perfProfile() === "custom") {
			writeCustomEnginePref("panelsMode", mode, liveCustomSlot());
		} else {
			store(PANELS_KEY, mode);
			applyPanelsMode();
		}
		refreshSettingsMenu();
	}

	// The settings window: a button in the top bar (and an entry in the profile menu) opens it. Each choice applies
	// at once, to the app and to the small preview beside the choices, drawn on the current artwork.
	const SETTINGS = [
		["Performance", PERF_MODES, perfProfile, (mode) => setPerfProfile(mode)],
		["Mode", APPEARANCE_MODES, appearanceMode, (mode) => setAppearanceMode(mode)],
		["Glass", PANEL_MODES, panelsMode, (mode) => setPanelsMode(mode)],
		["Background", BG_MODES, backgroundMode, (mode) => setBackgroundMode(mode)],
		["Controls", PLAYER_LAYOUTS, playerLayout, (mode) => setPlayerLayoutMode(mode)],
		["Player", PLAYER_WIDTHS, playerWidth, (mode) => setPlayerWidthMode(mode)],
	];
	// A music note whose head is a glass bead, with its highlight. Drawn as a mask and painted once: the button's
	// colour is translucent, and overlapping strokes came out lighter
	const SETTINGS_ICON = '<svg viewBox="1.25 1.55 13.5 13.5" width="16" height="16" aria-hidden="true"><mask id="lm-icon-note" maskUnits="userSpaceOnUse" x="0" y="0" width="16" height="16"><path d="M8.2 11.75V2.6c.5 1.9 4.2 2.3 4.2 5.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="5.9" cy="11.75" r="3.1" fill="#fff"/><path d="M4.3 11.2a1.7 1.7 0 0 1 1.45-1.25" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/></mask><rect width="16" height="16" fill="currentColor" mask="url(#lm-icon-note)"/></svg>';

	function resetSettings() {
		store(PERF_KEY, PERF_MODES[0][0]);
		store(APPEARANCE_KEY, APPEARANCE_MODES[0][0]);
		store(PANELS_KEY, "liquid");
		store(PLAYER_LAYOUT_KEY, PLAYER_LAYOUTS[1][0]);
		store(PLAYER_WIDTH_KEY, PLAYER_WIDTHS[0][0]);
		store(BG_KEY, "canvas");
		resetPowerDefaults();
		const map = readPerfSettingsStore();
		for (const id of Object.keys(map)) {
			if (PERF_DEFAULTS[id]) map[id] = { ...PERF_DEFAULTS[id] };
		}
		savePerfSettingsStore(true);
		applyPerfProfile(true);
	}

	// The selection of a segmented control is a lens of glass, as in bilalgursen/liquid-glass's GlassTabs (MIT): it
	// slides to the chosen option on a spring, opening up (12% wider, 35% taller) and clearing while it travels or is
	// pressed, and can be dragged from one option to the next. It sits above the labels, and its rim refracts the one
	// it passes over (liquidLensOffset, no frost so the text stays sharp). Reduced motion: it jumps.
	// A refraction-only SVG filter for a small moving lens (liquidLensOffset, pulling `amount` of its half-height at the
	// rim), drawn once for its resting size: its motion is a transform. No frost, so what it bends stays sharp.
	// Null without SVG backdrop filters or with solid surfaces.
	let refractionSerial = 0;
	function refractionFilter(width, height, radius, amount) {
		if (!CSS.supports("backdrop-filter", 'url("#lm-optics-probe")') || matchMedia(SOLID_SURFACES_QUERY).matches) return null;
		const canvas = document.createElement("canvas");
		canvas.width = Math.max(1, Math.round(width));
		canvas.height = Math.max(1, Math.round(height));
		const ctx = canvas.getContext("2d");
		if (!ctx) return null;
		const map = ctx.createImageData(canvas.width, canvas.height);
		const strength = (Math.min(width, height) / 2) * amount;
		const offsets = [];
		let max = 0;
		for (let py = 0; py < canvas.height; py++) {
			for (let px = 0; px < canvas.width; px++) {
				const o = liquidLensOffset(px + 0.5, py + 0.5, width, height, radius, strength);
				offsets.push(o.x, o.y);
				max = Math.max(max, Math.abs(o.x), Math.abs(o.y));
			}
		}
		const scale = Math.max(max * 2, 1);
		for (let n = 0; n < offsets.length / 2; n++) {
			map.data[n * 4] = Math.round((offsets[n * 2] / scale + 0.5) * 255);
			map.data[n * 4 + 1] = Math.round((offsets[n * 2 + 1] / scale + 0.5) * 255);
			map.data[n * 4 + 2] = 128;
			map.data[n * 4 + 3] = 255;
		}
		ctx.putImageData(map, 0, 0);
		const id = `lm-refraction-${++refractionSerial}`;
		const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		svg.setAttribute("width", "0");
		svg.setAttribute("height", "0");
		svg.setAttribute("aria-hidden", "true");
		svg.style.cssText = "position:absolute;pointer-events:none";
		svg.innerHTML = `<filter id="${id}" x="0" y="0" width="${width}" height="${height}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${canvas.toDataURL()}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none" result="lens"/><feDisplacementMap in="SourceGraphic" in2="lens" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
		return { svg, id };
	}

	const LENS_SPRINGS = { slide: { omega: 14, zeta: 0.75 }, drag: { omega: 40, zeta: 0.999 } };
	function segmentedLens(group, buttons, choose) {
		// Two GPU-composited layers move together: the fill and shadow under the labels, the glass rim over them
		const fill = document.createElement("span");
		fill.className = "lm-segmented-lens lm-segmented-lens-fill";
		const lens = document.createElement("span");
		lens.className = "lm-segmented-lens lm-segmented-lens-glass";
		const layers = [fill, lens];
		for (const layer of layers) {
			layer.setAttribute("aria-hidden", "true");
			group.append(layer);
		}
		const motion = matchMedia(MOTION_QUERY);
		const x = { x: 0, v: 0 };
		const w = { x: 0, v: 0 };
		const open = { x: 0, v: 0 };
		let goal = null;
		let base = null;
		let pressed = false;
		let dragX = null;
		let frame = 0;
		let syncFrame = 0;
		let syncRetries = 0;
		let last = 0;
		const selected = () => buttons.findIndex((button) => button.getAttribute("aria-checked") === "true");
		const box = (button) => ({ x: button.offsetLeft + button.offsetWidth / 2, y: button.offsetTop, w: button.offsetWidth, h: button.offsetHeight });

		function render(sliding) {
			const p = Math.min(Math.max(open.x, -0.12), 1.15);
			const sx = (w.x / base.w) * (1 + 0.12 * p);
			const sy = 1 + 0.35 * p;
			const transform = `translate3d(${(x.x - base.w / 2).toFixed(2)}px, 0, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
			for (const layer of layers) {
				layer.style.transform = transform;
				layer.classList.toggle("is-sliding", sliding);
			}
		}
		function tick(now) {
			frame = 0;
			if (!lens.isConnected || group.offsetParent === null) {
				last = 0;
				return;
			}
			const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
			last = now;
			const target = dragX === null ? goal : { ...goal, x: dragX };
			const spring = dragX === null ? LENS_SPRINGS.slide : LENS_SPRINGS.drag;
			const a = stepSpring(x, target.x, spring, dt);
			const b = stepSpring(w, target.w, spring, dt);
			const traveling = dragX === null && Math.abs(x.x - goal.x) > goal.w * 0.06;
			const c = stepSpring(open, pressed || traveling ? 1 : 0, SWELL_SPRINGS.press, dt);
			if (a || b || c || pressed) {
				render(pressed || open.x > 0.08);
				frame = requestAnimationFrame(tick);
			} else {
				base = goal;
				x.x = goal.x;
				w.x = goal.w;
				open.x = 0;
				for (const layer of layers) {
					layer.style.width = `${goal.w}px`;
					layer.style.height = `${goal.h}px`;
					layer.style.top = `${goal.y}px`;
				}
				render(false);
				last = 0;
			}
		}
		const kick = () => {
			if (!frame && lens.isConnected && group.offsetParent !== null) frame = requestAnimationFrame(tick);
		};

		function sync() {
			if (!group.isConnected || group.offsetParent === null) {
				if (syncFrame) {
					cancelAnimationFrame(syncFrame);
					syncFrame = 0;
				}
				if (frame) {
					cancelAnimationFrame(frame);
					frame = 0;
				}
				syncRetries = 0;
				last = 0;
				return;
			}
			const index = selected();
			if (index < 0) return;
			const next = box(buttons[index]);
			if (!next.w) {
				if (syncRetries < 6 && !syncFrame) {
					syncRetries++;
					syncFrame = requestAnimationFrame(() => {
						syncFrame = 0;
						sync();
					});
				}
				return;
			}
			syncRetries = 0;
			const first = !base;
			if (first || Math.abs(base.h - next.h) > 0.5 || Math.abs(base.y - next.y) > 0.5) {
				base = next;
				for (const layer of layers) Object.assign(layer.style, { width: `${next.w}px`, height: `${next.h}px`, top: `${next.y}px` });
			}
			goal = next;
			if (first || motion.matches) {
				base = next;
				for (const layer of layers) Object.assign(layer.style, { width: `${next.w}px`, height: `${next.h}px`, top: `${next.y}px` });
				x.x = next.x;
				w.x = next.w;
				x.v = w.v = open.x = open.v = 0;
				render(false);
				return;
			}
			kick();
		}

		// Press and drag; a tap still clicks the option. The pointer isn't captured
		let downX = 0;
		let dragged = false;
		const local = (event) => event.clientX - group.getBoundingClientRect().left;
		const centres = () => buttons.map((button) => box(button).x);
		const onMove = (event) => {
			const at = local(event);
			if (!dragged && Math.abs(at - downX) < 4) return;
			dragged = true;
			const all = centres();
			dragX = Math.min(Math.max(at, all[0]), all[all.length - 1]);
			kick();
		};
		const onUp = () => {
			removeEventListener("pointermove", onMove);
			removeEventListener("pointerup", onUp);
			removeEventListener("pointercancel", onUp);
			pressed = false;
			if (dragged && dragX !== null) {
				const all = centres();
				const nearest = all.reduce((best, c, i) => (Math.abs(c - dragX) < Math.abs(all[best] - dragX) ? i : best), 0);
				dragX = null;
				// The click that follows the release would pick the option under the pointer: this one wins
				const swallow = (event) => event.stopPropagation();
				group.addEventListener("click", swallow, { capture: true, once: true });
				setTimeout(() => group.removeEventListener("click", swallow, { capture: true }), 0);
				choose(nearest);
			}
			dragX = null;
			kick();
		};
		group.addEventListener("pointerdown", (event) => {
			if (event.button !== 0 || motion.matches) return;
			pressed = true;
			dragged = false;
			downX = local(event);
			addEventListener("pointermove", onMove);
			addEventListener("pointerup", onUp);
			addEventListener("pointercancel", onUp);
			kick();
		});
		return { sync };
	}

	function createGlassSettingsControls(el, onUpdate) {
		const node = el("div", "lm-canvas-controls lm-glass-controls");
		const MODES_SPEC = {
			glass: [
				["frostTint", "Tint / Opacity", 10, 90, 1, (v) => `${Math.round(v)}%`, "How much background shows through frosted panels, pills, and bars."],
				["frostBlur", "Frost Blur", 0, 60, 1, (v) => `${Math.round(v)}px`, "Backdrop blur on bottom player bar, side panel, popovers, Spotlight, and scrolled top bar."],
				["frostGrain", "Acrylic Grain", 0, 100, 1, (v) => `${Math.round(v)}%`, "Subtle matte Windows Acrylic micro-grain texture."],
				["frostSidebarBlur", "Control & Button Blur", 0, 40, 1, (v) => `${Math.round(v)}px`, "Backdrop blur on navigation pills, search capsule, profile/back buttons, and pill buttons (0px saves GPU RAM)."],
				["frostMainBlur", "Middle Panel Blur", 0, 40, 1, (v) => `${Math.round(v)}px`, "Backdrop blur on Home, Library, Detail, Browse, and Artist panels (0px saves GPU RAM)."],
			],
			liquid: [
				["liquidTint", "Tint / Opacity", 0, 75, 1, (v) => `${Math.round(v)}%`, "How clear vs tinted the liquid panels and pills are."],
				["liquidRefract", "Rim Refraction", 0, 100, 1, (v) => `${Math.round(v)}%`, "Curved edge lens magnification strength."],
				["liquidFrost", "Centre Frost", 0, 16, 0.5, (v) => `${v}px`, "Blur inside the body of liquid bars and pills (0px = water-clear)."],
				["liquidGloss", "Gloss & Bevel", 0, 250, 5, (v) => `${Math.round(v)}%`, "Rim highlight, bevel, and diagonal light sheen brightness."],
				["liquidSwell", "Hover Swell", 0, 200, 5, (v) => `${Math.round(v)}%`, "Spring wobble intensity on hover/press (0% = off)."],
				["liquidSidebarBlur", "Control & Button Blur", 0, 40, 1, (v) => `${Math.round(v)}px`, "Backdrop blur on navigation pills, search capsule, profile/back buttons, and pill buttons."],
				["liquidMainBlur", "Middle Panel Blur", 0, 30, 1, (v) => `${Math.round(v)}px`, "Optional blur on Home, Library, Detail, Browse, and Artist panels (0px = crisp & saves GPU RAM)."],
			],
			clear: [
				["clearTint", "Tint / Darkness", 0, 80, 1, (v) => `${Math.round(v)}%`, "Opacity across clear panels, playbar, top bar, and popovers."],
				["clearBlur", "Floating Blur", 0, 24, 1, (v) => `${Math.round(v)}px`, "Optional light blur on bottom player bar, side panel, popovers, and scrolled top bar (0px = pure clear)."],
				["clearSidebarBlur", "Control & Button Blur", 0, 24, 1, (v) => `${Math.round(v)}px`, "Optional blur on navigation pills, search capsule, profile/back buttons, and pill buttons."],
				["clearMainBlur", "Middle Panel Blur", 0, 24, 1, (v) => `${Math.round(v)}px`, "Optional blur on Home, Library, Detail, Browse, and Artist panels."],
			],
		};
		const RESET_LABELS = { glass: "Reset Frosted", liquid: "Reset Liquid", clear: "Reset Clear" };

		let renderedMode = "";
		let sliderSyncers = [];

		function buildForMode(mode) {
			renderedMode = mode;
			sliderSyncers = [];
			node.replaceChildren();
			const specs = MODES_SPEC[mode] || MODES_SPEC.glass;
			for (const [key, label, min, max, step, format, hint] of specs) {
				const row = el("div", "lm-canvas-slider");
				const head = el("span", "lm-canvas-slider-head");
				const title = el("span", "lm-canvas-slider-name lm-vivy-resettable", label);
				title.title = `${hint} Double-click to reset to ${format(GLASS_DEFAULTS[key])}.`;
				const readout = el("span", "lm-canvas-slider-value");
				head.append(title, readout);
				const input = el("input", "lm-canvas-range");
				input.type = "range";
				input.min = String(min);
				input.max = String(max);
				input.step = String(step);
				input.setAttribute("aria-label", `${mode} ${label}`);
				title.addEventListener("dblclick", () => {
					safe(() => setGlassPref(key, profileDefault(key)));
					syncValues();
					onUpdate();
				});
				let rafPending = 0;
				let pendingVal = null;
				input.addEventListener("input", () => {
					const val = Number(input.value);
					readout.textContent = format(val);
					pendingVal = val;
					if (!rafPending) {
						rafPending = requestAnimationFrame(() => {
							rafPending = 0;
							if (pendingVal === null) return;
							const v = pendingVal;
							pendingVal = null;
							safe(() => setGlassPref(key, v));
							onUpdate();
						});
					}
				});
				row.append(head, input);
				node.append(row);
				sliderSyncers.push(() => {
					const v = glassPrefs()[key];
					const vStr = String(v);
					if (input.value !== vStr) input.value = vStr;
					const text = format(v);
					if (readout.textContent !== text) readout.textContent = text;
					const nextTitle = `${hint} Double-click to reset to ${format(profileDefault(key))}.`;
					if (title.title !== nextTitle) title.title = nextTitle;
				});
			}
			const resetBtn = el("button", "lm-glass-reset-btn", RESET_LABELS[mode] || "Reset");
			resetBtn.type = "button";
			resetBtn.addEventListener("click", () => {
				safe(() => resetGlassPrefsForMode(mode));
				syncValues();
				onUpdate();
			});
			node.append(resetBtn);
			syncValues();
		}

		function syncValues() {
			for (const fn of sliderSyncers) fn();
		}

		return {
			node,
			sync: () => {
				const mode = panelsMode();
				if (mode !== renderedMode) buildForMode(mode);
				else syncValues();
			},
		};
	}

	const PEEK_ICON = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.25 8s2.4-4.25 6.75-4.25S14.75 8 14.75 8s-2.4 4.25-6.75 4.25S1.25 8 1.25 8Z"/><circle cx="8" cy="8" r="2.1"/></svg>';

	function createPeekButton(el, getShell) {
		const btn = el("button", "lm-glass-reset-btn lm-peek-btn");
		btn.type = "button";
		btn.innerHTML = `${PEEK_ICON}<span>Peek</span>`;
		btn.title = "Press and hold to temporarily hide Settings and preview your changes live.";
		btn.setAttribute("aria-label", "Hold to peek at Spotify behind settings");

		let activeModal = null;
		let peeking = false;
		const findModalRoot = () => {
			const node = getShell?.();
			if (!node) return null;
			const portal = node.closest?.(".ReactModalPortal, #popup-modal, .GenericModal__overlay");
			if (portal) return portal;
			const dialog = node.closest?.("[role='dialog']");
			if (dialog) {
				const parent = dialog.parentElement;
				if (parent && parent !== document.body && parent !== document.documentElement && parent.id !== "main") return parent;
				return dialog;
			}
			let cur = node;
			while (cur.parentElement && cur.parentElement !== document.body && cur.parentElement !== document.documentElement) {
				cur = cur.parentElement;
			}
			return cur;
		};
		const endPeek = () => {
			if (!peeking) return;
			peeking = false;
			if (activeModal) {
				delete activeModal.dataset.lmPeekHide;
				activeModal = null;
			}
			delete root.dataset.lmPeeking;
			safe(refreshSettingsMenu);
			window.removeEventListener("pointerup", endPeek, true);
			window.removeEventListener("pointercancel", endPeek, true);
			window.removeEventListener("mouseup", endPeek, true);
			window.removeEventListener("blur", endPeek, true);
			window.removeEventListener("keyup", onKeyUp, true);
			// Prevent releasing the button from clicking anything behind the modal or dismissing it.
			const swallow = (e) => {
				e.preventDefault();
				e.stopPropagation();
			};
			window.addEventListener("click", swallow, { capture: true, once: true });
			setTimeout(() => window.removeEventListener("click", swallow, true), 80);
		};
		const onKeyUp = (e) => {
			if (e.key === " " || e.key === "Enter" || e.key === "Escape") endPeek();
		};
		const startPeek = () => {
			if (peeking) return;
			const modal = findModalRoot();
			if (!modal) return;
			peeking = true;
			activeModal = modal;
			modal.dataset.lmPeekReady = "1";
			modal.dataset.lmPeekHide = "1";
			root.dataset.lmPeeking = "1";
			window.addEventListener("pointerup", endPeek, true);
			window.addEventListener("pointercancel", endPeek, true);
			window.addEventListener("mouseup", endPeek, true);
			window.addEventListener("blur", endPeek, true);
			window.addEventListener("keyup", onKeyUp, true);
		};
		btn.addEventListener("pointerdown", (e) => {
			if (e.button !== 0) return;
			e.preventDefault();
			e.stopPropagation();
			startPeek();
		});
		btn.addEventListener("keydown", (e) => {
			if (e.key === " " || e.key === "Enter") {
				e.preventDefault();
				startPeek();
			}
		});
		btn.addEventListener("click", (e) => {
			e.preventDefault();
			e.stopPropagation();
		});
		return btn;
	}

	const METRICS_ICON = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13V8M8 13V4M13 13V6.5"/></svg>';
	const POWER_ICON = '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 1.75 3.75 9h4.25l-1 5.25L12.25 7H8l1-5.25Z"/></svg>';
	const CHEVRON_ICON = '<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>';
	const PERF_HUD_OPEN_KEY = "lcl-perf-hud-open";

	function createPowerDefaultsPanel(el, onUpdate, inline = false) {
		const panel = el("div", inline ? "lm-defaults-panel lm-defaults-inline" : "lm-defaults-panel");
		if (!inline) {
			const head = el("div", "lm-defaults-head");
			head.append(el("span", "lm-defaults-title", "Default Profile by Power Source"));
			const badge = el("span", "lm-custom-power-badge");
			head.append(badge);
			panel.append(head);
			panel._powerBadge = badge;
		}
		const grid = el("div", "lm-defaults-grid");
		const dropdowns = [];

		const closeAll = (except = null) => {
			for (const dd of dropdowns) {
				if (dd !== except) dd.setOpen(false);
			}
		};

		for (const [source, label] of [["ac", "Plugged In"], ["battery", "On Battery"]]) {
			const field = el("div", "lm-dropdown-field");
			field.append(el("span", "lm-dropdown-label", label));
			const wrap = el("div", "lm-dropdown");
			const trigger = el("button", "lm-dropdown-trigger");
			trigger.type = "button";
			trigger.setAttribute("aria-haspopup", "listbox");
			trigger.setAttribute("aria-expanded", "false");
			const triggerText = el("span", "lm-dropdown-value");
			const chevron = el("span", "lm-dropdown-chevron");
			chevron.innerHTML = CHEVRON_ICON;
			trigger.append(triggerText, chevron);

			const menu = el("div", "lm-dropdown-menu");
			menu.setAttribute("role", "listbox");
			menu.setAttribute("aria-label", `${label} default profile`);
			menu.hidden = true;

			let open = false;
			const setOpen = (next) => {
				open = !!next;
				menu.hidden = !open;
				trigger.setAttribute("aria-expanded", String(open));
				wrap.classList.toggle("is-open", open);
			};

			const optionButtons = POWER_DEFAULT_OPTIONS.map(([id, text]) => {
				const opt = el("button", "lm-dropdown-option", text);
				opt.type = "button";
				opt.setAttribute("role", "option");
				opt.addEventListener("click", (e) => {
					e.stopPropagation();
					setOpen(false);
					safe(() => setPowerDefault(source, id));
					onUpdate();
				});
				menu.append(opt);
				return [id, opt];
			});

			const dd = {
				source,
				setOpen,
				sync: () => {
					const cur = readPowerDefaults()[source];
					const entry = POWER_DEFAULT_OPTIONS.find(([id]) => id === cur);
					triggerText.textContent = entry ? entry[1] : "Off (Manual)";
					for (const [id, opt] of optionButtons) {
						opt.setAttribute("aria-selected", String(id === cur));
					}
				},
			};
			dropdowns.push(dd);

			trigger.addEventListener("click", (e) => {
				e.stopPropagation();
				const next = !open;
				closeAll(dd);
				setOpen(next);
			});

			wrap.append(trigger, menu);
			field.append(wrap);
			grid.append(field);
		}

		panel.addEventListener("click", (e) => {
			if (!e.target.closest?.(".lm-dropdown")) closeAll();
		});
		panel.append(grid);

		return {
			node: panel,
			closeDropdowns: () => closeAll(),
			sync: () => {
				if (panel._powerBadge) {
					if (canvasState.batterySupport === "unsupported") {
						panel._powerBadge.textContent = "Plugged In (auto-detect unavailable)";
						panel._powerBadge.dataset.power = "ac";
						panel._powerBadge.title = "This OS or browser build does not expose battery status, so Plugged In defaults apply automatically.";
					} else {
						const onBat = !!canvasState.onBattery;
						panel._powerBadge.textContent = onBat ? "Currently: On Battery" : "Currently: Plugged In";
						panel._powerBadge.dataset.power = onBat ? "battery" : "ac";
						panel._powerBadge.title = "";
					}
				}
				for (const dd of dropdowns) dd.sync();
			},
		};
	}

	function createImpactHud(el) {
		const wrap = el("div", "lm-impact-wrap");
		const hud = el("div", "lm-impact-hud");
		const cards = [
			["gpu", "GPU Usage", false],
			["cpu", "CPU Usage", false],
			["mem", "Memory", false],
			["battery", "Battery Life", true],
		].map(([key, label, higherIsBetter]) => {
			const card = el("div", "lm-impact-card");
			const name = el("span", "lm-impact-label", label);
			const val = el("span", "lm-impact-value", "0%");
			card.append(name, val);
			hud.append(card);
			return { key, higherIsBetter, card, val };
		});
		const defaultNote = "Estimated vs. Max Effect defaults · Green = gain / saved · Red = extra load";
		const note = el("div", "lm-impact-note", defaultNote);
		wrap.append(hud, note);
		return {
			node: wrap,
			sync: (prefsOverride = null, cfgOverride = null, bgOverride = null, noteText = null, panelOverride = null) => {
				const impact = estimatePerformanceImpact(prefsOverride, cfgOverride, bgOverride, panelOverride);
				for (const item of cards) {
					const v = impact[item.key];
					const valStr = v > 0 ? `+${v}%` : `${v}%`;
					if (item.val.textContent !== valStr) item.val.textContent = valStr;
					const tone = v === 0 ? "neutral" : (item.higherIsBetter ? v > 0 : v < 0) ? "gain" : "loss";
					if (item.card.dataset.tone !== tone) item.card.dataset.tone = tone;
				}
				const nextNote = noteText || defaultNote;
				if (note.textContent !== nextNote) note.textContent = nextNote;
			},
		};
	}

	function getBackgroundStatusBanner(mode) {
		if (matchMedia(SOLID_SURFACES_QUERY).matches) {
			return {
				tone: "warn",
				title: "OS Reduced Transparency / High Contrast is enabled",
				detail: "Glass panels and dynamic backdrops automatically switch to solid surfaces to match your system setting.",
			};
		}
		if ((mode === "canvas" || mode === "visualizer") && matchMedia(MOTION_QUERY).matches) {
			return {
				tone: "warn",
				title: "OS Reduced Motion is enabled",
				detail: "Video and visualizer backgrounds are paused to match your system accessibility setting.",
			};
		}
		if (mode === "visualizer" && vivyState.failed) {
			const missing = vivyState.reason === "not-installed";
			return {
				tone: "error",
				title: missing ? "Visualizer app (Vivy) not installed" : "Visualizer unavailable",
				detail: missing
					? "Install the Vivy custom app for Spicetify (CustomApps/vivy or CustomApps/visualizer) to enable audio-reactive backgrounds."
					: `${vivyState.error || "Installed Vivy version is incompatible or failed to load."} Falling back to artwork backdrop.`,
				actions: "vivy",
			};
		}
		if ((mode === "static" || mode === "animated") && state.kawarp === null && state.kawarpError) {
			return {
				tone: "error",
				title: "WebGL unavailable — using Blur fallback",
				detail: "Enable Hardware Acceleration in Spotify settings and restart Spotify to use Fluid or Animated shaders.",
				actions: "blur",
			};
		}
		if (mode === "canvas") {
			if (canvasState.envError === "mse-unsupported") {
				return {
					tone: "error",
					title: "WebM/VP9 video playback unsupported",
					detail: "Your Spotify or OS build lacks MediaSource VP9 support; falling back to artwork backdrop.",
					actions: "fluid",
				};
			}
			if (canvasState.envError === "gql-unavailable") {
				return {
					tone: "error",
					title: "Spotify Canvas API unavailable",
					detail: "This Spotify/Spicetify version doesn't expose the Canvas GraphQL query; try updating Spicetify.",
					actions: "fluid",
				};
			}
			if (typeof navigator !== "undefined" && navigator.onLine === false) {
				return {
					tone: "warn",
					title: "You appear to be offline",
					detail: "Canvas and Motion Artwork videos will resume automatically once connected.",
				};
			}
			const video = canvasState.videos[canvasState.slot];
			if (canvasState.active && video && !video.paused && !video.ended && video.readyState >= 2) {
				if (canvasState.source === "motion") {
					return { tone: "info", title: "Playing Motion Artwork", detail: "Track has no Canvas — showing animated album cover." };
				}
				const dims = video.videoWidth && video.videoHeight ? ` (${video.videoWidth}×${video.videoHeight})` : "";
				return { tone: "info", title: `Playing Spotify Canvas${dims}`, detail: "" };
			}
			if (!isEffectivelyFocused() || document.hidden || !Spicetify.Player.isPlaying?.()) {
				return { tone: "info", title: "Canvas paused", detail: "Resumes while music is playing and Spotify is active." };
			}
			if (canvasState.trackUri && canvasState.last?.trackUri === canvasState.trackUri && !canvasState.active) {
				const reason = canvasState.last.error || canvasState.last.motionError;
				return {
					tone: "info",
					title: reason ? "Canvas unavailable for this track (using Fluid fallback)" : "No Canvas for this track (using Fluid fallback)",
					detail: reason || "",
				};
			}
		}
		return null;
	}

	function createStatusAlert(el, getMode, onSwitchMode, onRefresh) {
		const box = el("div", "lm-status-alert");
		box.setAttribute("role", "status");
		box.hidden = true;
		const titleEl = el("div", "lm-status-alert-title");
		const descEl = el("div", "lm-status-alert-desc");
		const actionsEl = el("div", "lm-status-alert-actions");
		const retryBtn = el("button", "lm-glass-reset-btn", "Retry");
		retryBtn.type = "button";
		retryBtn.addEventListener("click", () => {
			safe(() => retryVivyLoad());
			onRefresh();
		});
		const switchBtn = el("button", "lm-glass-reset-btn");
		switchBtn.type = "button";
		let targetSwitchMode = "static";
		switchBtn.addEventListener("click", () => {
			safe(() => onSwitchMode(targetSwitchMode));
			onRefresh();
		});
		actionsEl.append(retryBtn, switchBtn);
		box.append(titleEl, descEl, actionsEl);

		return {
			node: box,
			sync: () => {
				const info = getBackgroundStatusBanner(getMode());
				if (!info) {
					box.hidden = true;
					return;
				}
				box.hidden = false;
				box.dataset.tone = info.tone || "info";
				titleEl.textContent = info.title || "";
				descEl.textContent = info.detail || "";
				descEl.hidden = !info.detail;
				if (info.actions === "vivy") {
					targetSwitchMode = "static";
					retryBtn.hidden = false;
					switchBtn.textContent = "Use Fluid";
					switchBtn.hidden = false;
					actionsEl.hidden = false;
				} else if (info.actions === "fluid") {
					targetSwitchMode = "static";
					retryBtn.hidden = true;
					switchBtn.textContent = "Use Fluid";
					switchBtn.hidden = false;
					actionsEl.hidden = false;
				} else if (info.actions === "blur") {
					targetSwitchMode = "classic";
					retryBtn.hidden = true;
					switchBtn.textContent = "Use Blur";
					switchBtn.hidden = false;
					actionsEl.hidden = false;
				} else {
					actionsEl.hidden = true;
				}
			},
		};
	}

	function createCustomSettingsPage(el, onBack, onUpdate, getShell) {
		const page = el("div", "lm-custom-page");
		page.hidden = true;
		let editSlot = defaultCustomEditSlot();
		const editKey = () => customStoreKeyForSlot(editSlot);
		const eng = () => readPerfSettingsStore()[editKey()];
		const setCustomEnginePref = (key, value) => writeCustomEnginePref(key, value, editSlot);
		const setSlotSlider = (key, value) => setCustomSliderPref(key, value, editSlot);
		const slotDefault = (key) => PERF_DEFAULTS[editKey()][key];
		const slotPanels = () => (eng().panelsMode && eng().panelsMode !== "inherit" && PANEL_MODES.some(([m]) => m === eng().panelsMode)) ? eng().panelsMode : storedChoice(PANELS_KEY, PANEL_MODES, "liquid");
		const slotAppearance = () => (eng().appearanceMode && eng().appearanceMode !== "inherit" && APPEARANCE_MODES.some(([m]) => m === eng().appearanceMode)) ? eng().appearanceMode : storedChoice(APPEARANCE_KEY, APPEARANCE_MODES);
		const slotPlayerLayout = () => (eng().playerLayout && eng().playerLayout !== "inherit" && PLAYER_LAYOUTS.some(([m]) => m === eng().playerLayout)) ? eng().playerLayout : storedChoice(PLAYER_LAYOUT_KEY, PLAYER_LAYOUTS, "controls-centre");
		const slotPlayerWidth = () => (eng().playerWidth && eng().playerWidth !== "inherit" && PLAYER_WIDTHS.some(([m]) => m === eng().playerWidth)) ? eng().playerWidth : storedChoice(PLAYER_WIDTH_KEY, PLAYER_WIDTHS);

		// ---- Pinned top header + always-visible GPU / CPU / Memory / Battery HUD ----
		const header = el("div", "lm-custom-header");
		const nav = el("div", "lm-custom-nav");
		const backBtn = el("button", "lm-custom-back", "← Back");
		backBtn.type = "button";
		backBtn.addEventListener("click", onBack);
		const titleWrap = el("div", "lm-custom-title-wrap");
		const titleEl = el("span", "lm-custom-title", "Custom Settings");
		const powerSwitchBtn = el("button", "lm-custom-power-btn");
		powerSwitchBtn.type = "button";
		powerSwitchBtn.title = "Click to switch between editing your Plugged In and On Battery custom settings.";
		powerSwitchBtn.addEventListener("click", () => {
			editSlot = editSlot === "battery" ? "ac" : "battery";
			sync();
		});
		titleWrap.append(titleEl, powerSwitchBtn);
		const navActions = el("div", "lm-perf-actions");
		const peekBtn = createPeekButton(el, getShell);
		const resetBtn = el("button", "lm-glass-reset-btn lm-perf-reset-btn", "Reset Custom");
		resetBtn.type = "button";
		resetBtn.addEventListener("click", () => {
			safe(() => resetCustomSlot(editSlot));
			onUpdate();
		});
		navActions.append(peekBtn, resetBtn);
		nav.append(backBtn, titleWrap, navActions);

		const impactHud = createImpactHud(el);
		const jumpRow = el("div", "lm-custom-jump-row");
		const jumpBar = el("div", "lm-custom-jump");
		const expandAllBtn = el("button", "lm-glass-reset-btn lm-custom-expand-all", "Expand All");
		expandAllBtn.type = "button";
		expandAllBtn.title = "Expand or collapse all Custom Settings sections.";
		jumpRow.append(jumpBar, expandAllBtn);
		header.append(nav, impactHud.node, jumpRow);

		// ---- Body: sticky shared live preview on left + scrollable full controls on right ----
		const body = el("div", "lm-custom-body");
		const previewSlot = el("div", "lm-custom-preview-slot");
		const scroll = el("div", "lm-custom-scroll");
		body.append(previewSlot, scroll);
		const syncers = [];
		const allSections = [];

		// Quick preset copier bar
		const presetBar = el("div", "lm-custom-presets");
		const presetLabel = el("span", "lm-custom-presets-label", "Load preset into Custom:");
		presetBar.append(presetLabel);
		const presetBtns = el("div", "lm-custom-presets-btns");
		for (const [id, label] of PERF_MODES) {
			if (id === "custom") continue;
			const b = el("button", "lm-glass-reset-btn", label);
			b.type = "button";
			b.addEventListener("click", () => {
				safe(() => copyPresetToCustom(id, editSlot));
				onUpdate();
			});
			presetBtns.append(b);
		}
		presetBar.append(presetBtns);
		scroll.append(presetBar);

		const syncExpandAllBtn = () => {
			if (!allSections.length) return;
			const openCount = allSections.filter((s) => s.isOpen()).length;
			const mostlyOpen = openCount >= Math.ceil(allSections.length * 0.7);
			expandAllBtn.textContent = mostlyOpen ? "Collapse All" : "Expand All";
			expandAllBtn.dataset.open = mostlyOpen ? "1" : "0";
		};

		expandAllBtn.addEventListener("click", () => {
			const openCount = allSections.filter((s) => s.isOpen()).length;
			const expand = openCount < Math.ceil(allSections.length * 0.7);
			for (const s of allSections) {
				s.setOpen(expand);
				if (expand) {
					for (const sub of s.subsections) sub.setOpen(true);
				}
			}
			syncExpandAllBtn();
		});

		const addSection = (heading, subtitle, shortLabel, opts = {}) => {
			const sec = el("div", "lm-custom-section");
			const toggleBtn = el("button", "lm-custom-section-toggle");
			toggleBtn.type = "button";
			const meta = el("div", "lm-custom-section-meta");
			const topRow = el("div", "lm-custom-section-top");
			topRow.append(el("h3", "lm-custom-section-title", heading));
			const activePill = el("span", "lm-custom-active-pill", opts.activeLabel || "Active");
			activePill.hidden = true;
			topRow.append(activePill);
			meta.append(topRow);
			if (subtitle) meta.append(el("span", "lm-custom-section-sub", subtitle));
			const chev = el("span", "lm-custom-section-chevron");
			chev.innerHTML = CHEVRON_ICON;
			toggleBtn.append(meta, chev);

			const secBody = el("div", "lm-custom-section-body");
			sec.append(toggleBtn, secBody);
			scroll.append(sec);

			let open = opts.defaultOpen !== undefined ? !!opts.defaultOpen : false;
			const subsections = [];
			const applyOpen = () => {
				secBody.hidden = !open;
				toggleBtn.setAttribute("aria-expanded", String(open));
				sec.classList.toggle("is-open", open);
			};
			const setOpen = (next) => {
				open = !!next;
				applyOpen();
			};
			applyOpen();

			toggleBtn.addEventListener("click", () => {
				setOpen(!open);
				syncExpandAllBtn();
			});

			let jumpPill = null;
			if (shortLabel) {
				jumpPill = el("button", "lm-custom-jump-btn", shortLabel);
				jumpPill.type = "button";
				jumpPill.addEventListener("click", () => {
					setOpen(true);
					if (subsections.length && !subsections.some((sub) => sub.isOpen())) {
						const activeSub = subsections.find((sub) => sub.isActive?.()) || subsections[0];
						activeSub.setOpen(true);
					}
					syncExpandAllBtn();
					requestAnimationFrame(() => {
						if (!sec.isConnected || !scroll.isConnected) return;
						const top = scroll.scrollTop + sec.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 4;
						scroll.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
					});
				});
				jumpBar.append(jumpPill);
			}

			const secObj = {
				id: opts.id || shortLabel || heading,
				sec,
				body: secBody,
				subsections,
				isOpen: () => open,
				setOpen,
				isActive: opts.isActive || null,
				syncActive: () => {
					const active = !!(opts.isActive && opts.isActive());
					sec.classList.toggle("is-active-section", active);
					activePill.hidden = !active;
					if (jumpPill) jumpPill.classList.toggle("is-active-jump", active);
				},
			};
			allSections.push(secObj);
			if (opts.isActive) syncers.push(secObj.syncActive);
			return secObj;
		};

		const addSubsection = (parentSection, subTitle, subSubtitle, opts = {}) => {
			const card = el("div", "lm-custom-subcard");
			const headBtn = el("button", "lm-custom-subcard-toggle");
			headBtn.type = "button";
			const meta = el("div", "lm-custom-subcard-meta");
			const titleRow = el("div", "lm-custom-subcard-title-row");
			titleRow.append(el("span", "lm-custom-subcard-title", subTitle));
			const activePill = el("span", "lm-custom-active-pill", opts.activeLabel || "Active");
			activePill.hidden = true;
			titleRow.append(activePill);
			meta.append(titleRow);
			if (subSubtitle) meta.append(el("span", "lm-custom-subcard-sub", subSubtitle));
			const chev = el("span", "lm-custom-section-chevron");
			chev.innerHTML = CHEVRON_ICON;
			headBtn.append(meta, chev);

			const subBody = el("div", "lm-custom-subcard-body");
			card.append(headBtn, subBody);
			parentSection.body.append(card);

			let open = opts.defaultOpen !== undefined ? !!opts.defaultOpen : true;
			const applyOpen = () => {
				subBody.hidden = !open;
				headBtn.setAttribute("aria-expanded", String(open));
				card.classList.toggle("is-open", open);
			};
			const setOpen = (next) => {
				open = !!next;
				applyOpen();
			};
			applyOpen();

			headBtn.addEventListener("click", () => {
				setOpen(!open);
			});

			const subObj = {
				id: opts.id || subTitle,
				card,
				body: subBody,
				isOpen: () => open,
				setOpen,
				isActive: opts.isActive || null,
			};
			parentSection.subsections.push(subObj);
			if (opts.isActive) {
				syncers.push(() => {
					const active = !!opts.isActive();
					card.classList.toggle("is-active-material", active);
					activePill.hidden = !active;
				});
			}
			return subObj;
		};

		const addColorPicker = (parent, label, desc, getVal, setVal, getDefault) => {
			const item = el("div", "lm-custom-item lm-custom-item-inline");
			const info = el("div", "lm-custom-item-info");
			const title = el("span", "lm-custom-item-name lm-vivy-resettable", label);
			info.append(title);
			if (desc) info.append(el("span", "lm-custom-item-desc", desc));
			const right = el("div", "lm-color-control");
			const hexText = el("span", "lm-canvas-slider-value");
			const input = el("input", "lm-color-input");
			input.type = "color";
			input.setAttribute("aria-label", label);
			title.addEventListener("dblclick", () => {
				safe(() => setVal(getDefault()));
				onUpdate();
			});
			let colorRaf = 0;
			let pendingColor = null;
			input.addEventListener("input", () => {
				const v = String(input.value);
				hexText.textContent = v.toUpperCase();
				pendingColor = v;
				if (!colorRaf) {
					colorRaf = requestAnimationFrame(() => {
						colorRaf = 0;
						if (pendingColor === null) return;
						const c = pendingColor;
						pendingColor = null;
						safe(() => setVal(c));
						onUpdate();
					});
				}
			});
			right.append(hexText, input);
			item.append(info, right);
			parent.append(item);
			syncers.push(() => {
				const v = String(getVal() || getDefault());
				if (input.value !== v) input.value = v;
				const upper = v.toUpperCase();
				if (hexText.textContent !== upper) hexText.textContent = upper;
				const nextTitle = `${desc || label} Double-click to reset to ${String(getDefault()).toUpperCase()}.`;
				if (title.title !== nextTitle) title.title = nextTitle;
			});
			return { item, input };
		};

		const addSegmented = (parent, label, desc, options, getVal, setVal) => {
			const item = el("div", "lm-custom-item");
			const info = el("div", "lm-custom-item-info");
			info.append(el("span", "lm-custom-item-name", label));
			if (desc) info.append(el("span", "lm-custom-item-desc", desc));
			const seg = el("div", options.length >= 5 ? "lm-segmented lm-custom-seg lm-segmented-auto" : "lm-segmented lm-custom-seg");
			seg.setAttribute("role", "radiogroup");
			seg.setAttribute("aria-label", label);
			const btns = options.map(([id, text]) => {
				const btn = el("button", "", text);
				btn.type = "button";
				btn.setAttribute("role", "radio");
				btn.addEventListener("click", () => {
					safe(() => setVal(id));
					onUpdate();
				});
				seg.append(btn);
				return [id, btn];
			});
			item.append(info, seg);
			parent.append(item);
			syncers.push(() => {
				const cur = getVal();
				for (const [id, btn] of btns) {
					const next = String(id === cur);
					if (btn.getAttribute("aria-checked") !== next) btn.setAttribute("aria-checked", next);
				}
			});
			return item;
		};

		const addToggle = (parent, label, desc, getVal, setVal) => {
			const item = el("div", "lm-custom-item lm-custom-item-inline");
			const info = el("div", "lm-custom-item-info");
			info.append(el("span", "lm-custom-item-name", label));
			if (desc) info.append(el("span", "lm-custom-item-desc", desc));
			const toggle = el("button", "lm-switch");
			toggle.type = "button";
			toggle.setAttribute("role", "switch");
			toggle.setAttribute("aria-label", label);
			toggle.append(el("span", "lm-switch-thumb"));
			toggle.addEventListener("click", () => {
				safe(() => setVal(!getVal()));
				onUpdate();
			});
			item.append(info, toggle);
			parent.append(item);
			syncers.push(() => {
				const next = String(!!getVal());
				if (toggle.getAttribute("aria-checked") !== next) toggle.setAttribute("aria-checked", next);
			});
			return item;
		};

		const addSlider = (parent, label, desc, min, max, step, getVal, setVal, format, getDefault) => {
			const row = el("div", "lm-canvas-slider lm-custom-slider");
			const head = el("span", "lm-canvas-slider-head");
			const title = el("span", "lm-canvas-slider-name lm-vivy-resettable", label);
			const readout = el("span", "lm-canvas-slider-value");
			head.append(title, readout);
			const input = el("input", "lm-canvas-range");
			input.type = "range";
			input.min = String(min);
			input.max = String(max);
			input.step = String(step);
			input.setAttribute("aria-label", label);
			title.addEventListener("dblclick", () => {
				safe(() => setVal(getDefault()));
				onUpdate();
			});
			let sliderRaf = 0;
			let pendingSlider = null;
			input.addEventListener("input", () => {
				const v = Number(input.value);
				readout.textContent = format(v);
				pendingSlider = v;
				if (!sliderRaf) {
					sliderRaf = requestAnimationFrame(() => {
						sliderRaf = 0;
						if (pendingSlider === null) return;
						const val = pendingSlider;
						pendingSlider = null;
						safe(() => setVal(val));
						onUpdate();
					});
				}
			});
			row.append(head, input);
			if (desc) row.append(el("span", "lm-custom-item-desc", desc));
			parent.append(row);
			syncers.push(() => {
				const v = getVal();
				const vStr = String(v);
				if (input.value !== vStr) input.value = vStr;
				const text = format(v);
				if (readout.textContent !== text) readout.textContent = text;
				const defStr = format(getDefault());
				const nextTitle = `${desc || label} Double-click to reset to ${defStr}.`;
				if (title.title !== nextTitle) title.title = nextTitle;
			});
			return { row, input };
		};

		const currentBg = () => eng().bgMode || backgroundMode();

		// Section 1: Backdrop Mode & Global Throttle
		const backdropSec = addSection(
			"Backdrop Mode & Throttle",
			"Choose the active background renderer and global motion throttle for this power profile",
			"Backdrop",
			{ id: "backdrop", defaultOpen: true },
		);
		addSegmented(
			backdropSec.body,
			"Background Mode",
			"Active backdrop renderer for this Custom power profile.",
			BG_MODES,
			currentBg,
			(m) => setCustomBgMode(m, editSlot),
		);
		const customBgAlert = createStatusAlert(el, currentBg, (m) => setCustomBgMode(m, editSlot), onUpdate);
		backdropSec.body.append(customBgAlert.node);
		syncers.push(customBgAlert.sync);
		addSegmented(
			backdropSec.body,
			"Heavy Backgrounds Override",
			"Global throttle applied across Canvas, Visualizer, and Kawarp animation.",
			[["enabled", "Enabled"], ["freeze", "Freeze Frame"], ["static", "Static Blur"]],
			() => eng().heavyBgMode,
			(v) => setCustomEnginePref("heavyBgMode", v),
		);

		// Section 2: Classic Blur Backdrop
		const classicSec = addSection(
			"Classic Blur Backdrop",
			"Static CSS artwork blur, saturation, and contrast veil (also used as fallback)",
			"Blur",
			{ id: "classic", isActive: () => currentBg() === "classic" },
		);
		addSlider(
			classicSec.body,
			"Blur Radius",
			"Blur radius for the static CSS Blur backdrop.",
			0, 120, 2,
			() => eng().classicBlur,
			(v) => setCustomEnginePref("classicBlur", v),
			(v) => `${v}px`,
			() => THEME_CUSTOM_DEFAULTS.classicBlur,
		);
		addSlider(
			classicSec.body,
			"Colour Saturation",
			"Colour vibrancy for the static CSS Blur backdrop.",
			50, 300, 10,
			() => eng().classicSaturation,
			(v) => setCustomEnginePref("classicSaturation", v),
			(v) => `${v}%`,
			() => THEME_CUSTOM_DEFAULTS.classicSaturation,
		);
		addSlider(
			classicSec.body,
			"Backdrop Scrim Darkness",
			"Overall dark/light veil over the Classic Blur backdrop.",
			0, 85, 5,
			() => eng().backdropScrim,
			(v) => setCustomEnginePref("backdropScrim", v),
			(v) => `${v}%`,
			() => THEME_CUSTOM_DEFAULTS.backdropScrim,
		);

		// Section 3: Fluid & Animated (Kawarp WebGL)
		const kawarpSec = addSection(
			"Fluid & Animated (Kawarp)",
			"WebGL fluid artwork warp engine, framerate, resolution, and shader appearance",
			"Kawarp",
			{ id: "kawarp", isActive: () => currentBg() === "static" || currentBg() === "animated" },
		);
		addToggle(
			kawarpSec.body,
			"WebGL Kawarp Engine",
			"Enables the fluid WebGL shader for Fluid/Animated modes and Canvas fallback. Off uses CSS Blur (0 MB WebGL).",
			() => eng().kawarpEnabled,
			(v) => setCustomEnginePref("kawarpEnabled", v),
		);
		const kawarpPerfSub = addSubsection(kawarpSec, "Performance & Reactivity", "Render scale, FPS limit, and audio-reactive animation", {
			id: "kawarpPerf",
			defaultOpen: true,
		});
		addSlider(
			kawarpPerfSub.body,
			"Render Resolution Scale",
			"WebGL canvas scale relative to window size (25% stays sharp after blur).",
			15, 60, 5,
			() => eng().kawarpScale,
			(v) => setCustomEnginePref("kawarpScale", v),
			(v) => `${v}%`,
			() => PERF_ENGINE_DEFAULTS.custom.kawarpScale,
		);
		addSlider(
			kawarpPerfSub.body,
			"Frame Rate Cap",
			"Target FPS for the Animated WebGL shader loop.",
			5, 60, 5,
			() => eng().kawarpFps,
			(v) => setCustomEnginePref("kawarpFps", v),
			(v) => `${v} fps`,
			() => PERF_ENGINE_DEFAULTS.custom.kawarpFps,
		);
		addToggle(
			kawarpPerfSub.body,
			"Audio Reactivity",
			"Fetches Spotify audio analysis so Animated speed reacts to tempo, loudness, and beats.",
			() => eng().kawarpAudioReactive,
			(v) => setCustomEnginePref("kawarpAudioReactive", v),
		);
		const kawarpLookSub = addSubsection(kawarpSec, "Shader Look & Motion", "Warp strength, blur passes, saturation, zoom, and crossfades", {
			id: "kawarpLook",
			defaultOpen: false,
		});
		addSlider(
			kawarpLookSub.body,
			"Warp Intensity",
			"Strength of the organic fluid distortion shader.",
			0, 100, 5,
			() => eng().kawarpWarpIntensity,
			(v) => setCustomEnginePref("kawarpWarpIntensity", v),
			(v) => `${v}%`,
			() => THEME_CUSTOM_DEFAULTS.kawarpWarpIntensity,
		);
		addSlider(
			kawarpLookSub.body,
			"Kawase Blur Passes",
			"Multi-pass blur count inside WebGL (lower = sharper & lighter).",
			0, 24, 1,
			() => eng().kawarpBlurPasses,
			(v) => setCustomEnginePref("kawarpBlurPasses", v),
			(v) => `${v} passes`,
			() => THEME_CUSTOM_DEFAULTS.kawarpBlurPasses,
		);
		addSlider(
			kawarpLookSub.body,
			"Colour Saturation",
			"Colour vibrancy of the WebGL Fluid / Animated shader.",
			50, 300, 10,
			() => eng().kawarpSaturation,
			(v) => setCustomEnginePref("kawarpSaturation", v),
			(v) => `${v}%`,
			() => THEME_CUSTOM_DEFAULTS.kawarpSaturation,
		);
		addSlider(
			kawarpLookSub.body,
			"Animation Speed",
			"Speed multiplier for Fluid / Animated motion.",
			10, 300, 10,
			() => eng().kawarpSpeedMul,
			(v) => setCustomEnginePref("kawarpSpeedMul", v),
			(v) => `${v}%`,
			() => THEME_CUSTOM_DEFAULTS.kawarpSpeedMul,
		);
		addSlider(
			kawarpLookSub.body,
			"Zoom / Scale",
			"Scale factor of the warped backdrop.",
			50, 200, 5,
			() => eng().kawarpZoom,
			(v) => setCustomEnginePref("kawarpZoom", v),
			(v) => `${v}%`,
			() => THEME_CUSTOM_DEFAULTS.kawarpZoom,
		);
		addSlider(
			kawarpLookSub.body,
			"Anti-Banding Dither",
			"Subtle shader noise preventing colour banding in dark gradients.",
			0, 0.03, 0.002,
			() => eng().kawarpDithering,
			(v) => setCustomEnginePref("kawarpDithering", v),
			(v) => Number(v).toFixed(3),
			() => THEME_CUSTOM_DEFAULTS.kawarpDithering,
		);
		addSlider(
			kawarpLookSub.body,
			"Track Crossfade Duration",
			"How long artwork transitions take in Fluid / Animated mode.",
			0, 2500, 100,
			() => eng().kawarpTransitionMs,
			(v) => setCustomEnginePref("kawarpTransitionMs", v),
			(v) => `${v} ms`,
			() => THEME_CUSTOM_DEFAULTS.kawarpTransitionMs,
		);

		// Section 4: Canvas & Motion Artwork
		const canvasSec = addSection(
			"Canvas & Motion Artwork",
			"Spotify Canvas & animated cover video look, resolution, FPS, and RAM cache",
			"Canvas",
			{ id: "canvas", isActive: () => currentBg() === "canvas" },
		);
		const canvasLookSub = addSubsection(canvasSec, "Video Appearance", "Blur, darkness veil, saturation, edge zoom, and crossfade", {
			id: "canvasLook",
			defaultOpen: true,
		});
		addSlider(
			canvasLookSub.body,
			"Video Blur",
			"Blur radius on Canvas / Motion Artwork background video.",
			0, 60, 1,
			() => Math.round(eng().canvasBlur),
			(v) => setSlotSlider("canvasBlur", v),
			(v) => `${v}px`,
			() => slotDefault("canvasBlur"),
		);
		addSlider(
			canvasLookSub.body,
			"Video Dim",
			"Darkness overlay over Canvas video for text contrast.",
			0, 0.85, 0.05,
			() => Math.round(eng().canvasDim * 100) / 100,
			(v) => setSlotSlider("canvasDim", v),
			(v) => v.toFixed(2),
			() => slotDefault("canvasDim"),
		);
		addSlider(
			canvasLookSub.body,
			"Video Saturation",
			"Colour vibrancy applied to Canvas / Motion Artwork video.",
			50, 200, 5,
			() => eng().canvasSaturation,
			(v) => setCustomEnginePref("canvasSaturation", v),
			(v) => `${v}%`,
			() => THEME_CUSTOM_DEFAULTS.canvasSaturation,
		);
		addSlider(
			canvasLookSub.body,
			"Blur Overscan Zoom",
			"Edge zoom multiplier per px of blur to hide blurred borders (0 = no zoom).",
			0, 0.01, 0.001,
			() => eng().canvasOverscan,
			(v) => setCustomEnginePref("canvasOverscan", v),
			(v) => Number(v).toFixed(3),
			() => THEME_CUSTOM_DEFAULTS.canvasOverscan,
		);
		addSlider(
			canvasLookSub.body,
			"Track Crossfade Duration",
			"Fade transition speed when switching between Canvas tracks.",
			0, 1500, 100,
			() => eng().canvasFadeMs,
			(v) => setCustomEnginePref("canvasFadeMs", v),
			(v) => `${v} ms`,
			() => THEME_CUSTOM_DEFAULTS.canvasFadeMs,
		);
		const canvasPlaySub = addSubsection(canvasSec, "Playback & Quality", "Stream resolution, frame rate cap, fallback, and GPU downscaling", {
			id: "canvasPlay",
			defaultOpen: false,
		});
		addSegmented(
			canvasPlaySub.body,
			"Video Resolution",
			"Highest picks the maximum resolution & bitrate in Spotify's manifest. Auto uses 480p when blurred ≥ 10px.",
			[["max", "Highest"], ["auto", "Auto"], ["1080", "1080p"], ["720", "720p"], ["480", "480p"], ["360", "360p"]],
			() => eng().canvasQuality,
			(v) => setCustomEnginePref("canvasQuality", v),
		);
		addSlider(
			canvasPlaySub.body,
			"Video FPS Cap",
			"Limits how often blurred Canvas repaints on screen (Native = full framerate, 0 JS overhead).",
			0, 60, 5,
			() => eng().canvasFps,
			(v) => setCustomEnginePref("canvasFps", v),
			(v) => (v === 0 ? "Native (Max)" : `${v} fps`),
			() => PERF_ENGINE_DEFAULTS.custom.canvasFps,
		);
		addToggle(
			canvasPlaySub.body,
			"Motion Artwork Fallback",
			"Fetches animated album art when a track has no Spotify Canvas.",
			() => eng().motionArtworkEnabled,
			(v) => setCustomEnginePref("motionArtworkEnabled", v),
		);
		addToggle(
			canvasPlaySub.body,
			"Keep Background Playing With Side Panel",
			"Keeps background Canvas & animated album cover playing while the SpicyLyrics / Queue side panel is open.",
			() => eng().keepBgWithSidebar,
			(v) => setCustomEnginePref("keepBgWithSidebar", v),
		);
		addToggle(
			canvasPlaySub.body,
			"Suppress Portal Duplicate Canvas",
			"Pauses duplicate Canvas video inside the Native Spotify Portal sidebar to avoid double VP9 decoding.",
			() => eng().suppressSidebarCanvas,
			(v) => setCustomEnginePref("suppressSidebarCanvas", v),
		);
		addToggle(
			canvasPlaySub.body,
			"Canvas Blur Downscaling",
			"Applies blur on a 12.5%–50% box before GPU upscaling (cuts blur GPU work up to 64×).",
			() => eng().canvasDownscaleBlur,
			(v) => setCustomEnginePref("canvasDownscaleBlur", v),
		);
		const canvasMemSub = addSubsection(canvasSec, "Video Memory & Caching", "Cap how many Canvas tracks and MBs stay cached in RAM", {
			id: "canvasMem",
			defaultOpen: false,
		});
		addSlider(
			canvasMemSub.body,
			"Track Cache Limit",
			"Maximum recently played Canvas videos kept in memory (0 = disable cache).",
			0, 12, 1,
			() => eng().canvasCacheTracks,
			(v) => setCustomEnginePref("canvasCacheTracks", v),
			(v) => (v === 0 ? "Off (0)" : `${v} tracks`),
			() => PERF_ENGINE_DEFAULTS.custom.canvasCacheTracks,
		);
		addSlider(
			canvasMemSub.body,
			"Total Cache Memory Cap",
			"Total RAM limit across cached Canvas buffers (0 = disable cache).",
			0, 16, 1,
			() => eng().canvasCacheMb,
			(v) => setCustomEnginePref("canvasCacheMb", v),
			(v) => (v === 0 ? "Off (0 MB)" : `${v} MB`),
			() => PERF_ENGINE_DEFAULTS.custom.canvasCacheMb,
		);

		// Section 5: Visualizer (Vivy)
		const vizSec = addSection(
			"Visualizer (Vivy)",
			"Audio-reactive preset, frame rate limit, and background darkness (synced with /visualizer)",
			"Visualizer",
			{ id: "visualizer", isActive: () => currentBg() === "visualizer" },
		);
		addSegmented(
			vizSec.body,
			"Visualizer Preset",
			"Synced with vivy (knobs, colours, and picture sync live from /visualizer).",
			VIVY_PRESETS,
			vivyPreset,
			setVivyPreset,
		);
		addSegmented(
			vizSec.body,
			"Visualizer Frame Rate",
			"Frame rate cap synced directly with vivy.",
			VIVY_FPS_OPTIONS,
			() => String(eng().vivyFps ?? "0"),
			(v) => setCustomEnginePref("vivyFps", String(v)),
		);
		addSlider(
			vizSec.body,
			"Visualizer Darkness",
			"Background brightness reduction for Visualizer mode (separate from Spicy Lyrics).",
			0, 0.9, 0.01,
			() => clampVivyDim(eng().vivyDim, slotDefault("vivyDim")),
			(v) => setSlotSlider("vivyDim", v),
			(v) => v.toFixed(2),
			() => slotDefault("vivyDim"),
		);

		// Section 6: Glass Materials & Blur
		const glassSec = addSection(
			"Glass Materials & Blur",
			"Choose Frosted, Liquid Glass, or Clear and tune each material independently",
			"Glass",
			{ id: "glass", defaultOpen: true },
		);
		addSegmented(
			glassSec.body,
			"Glass Material",
			"Active glass surface material.",
			PANEL_MODES,
			slotPanels,
			(m) => setCustomEnginePref("panelsMode", m),
		);
		addToggle(
			glassSec.body,
			"Disable All Backdrop Blur (Zero GPU Blur)",
			"Master switch forcing backdrop-filter: none on every panel, pill, sidebar, and menu.",
			() => eng().disableAllBlur,
			(v) => setCustomEnginePref("disableAllBlur", v),
		);

		const addGlassGroup = (modeId, groupTitle, groupSub, specs) => {
			const sub = addSubsection(glassSec, groupTitle, groupSub, {
				id: `glass-${modeId}`,
				defaultOpen: slotPanels() === modeId,
				isActive: () => slotPanels() === modeId,
			});
			for (const [key, label, min, max, step, format, hint] of specs) {
				addSlider(
					sub.body,
					label,
					hint,
					min, max, step,
					() => eng()[key],
					(v) => setSlotSlider(key, v),
					format,
					() => slotDefault(key),
				);
			}
		};

		addGlassGroup("glass", "Frosted Glass", "Tint opacity, blur strength, acrylic grain, and control/panel blur", [
			["frostTint", "Tint / Opacity", 10, 90, 1, (v) => `${Math.round(v)}%`, "Background opacity behind frosted panels, pills, and bars."],
			["frostBlur", "Frost Blur", 0, 60, 1, (v) => `${Math.round(v)}px`, "Backdrop blur on bottom player bar, side panel, popovers, Spotlight, and scrolled top bar."],
			["frostGrain", "Acrylic Grain", 0, 100, 1, (v) => `${Math.round(v)}%`, "Matte Windows Acrylic micro-grain noise texture."],
			["frostSidebarBlur", "Control & Button Blur", 0, 40, 1, (v) => `${Math.round(v)}px`, "Backdrop blur on navigation pills, search capsule, profile/back buttons, and pill buttons (0px saves GPU RAM)."],
			["frostMainBlur", "Middle Panel Blur", 0, 40, 1, (v) => `${Math.round(v)}px`, "Backdrop blur on Home, Library, Detail, Browse, and Artist panels (0px saves GPU RAM)."],
		]);
		addGlassGroup("liquid", "Liquid Glass", "Refraction rim, centre frost, specular gloss, hover swell, and control/panel blurs", [
			["liquidTint", "Tint / Opacity", 0, 75, 1, (v) => `${Math.round(v)}%`, "How clear vs tinted the liquid panels and pills are."],
			["liquidRefract", "Rim Refraction", 0, 100, 1, (v) => `${Math.round(v)}%`, "Curved edge SVG displacement lens magnification (0% removes SVG filters)."],
			["liquidFrost", "Centre Frost", 0, 16, 0.5, (v) => `${v}px`, "Blur inside liquid bars and pills (0px = water-clear)."],
			["liquidGloss", "Gloss & Bevel", 0, 250, 5, (v) => `${Math.round(v)}%`, "Rim highlight, bevel, and diagonal light sheen brightness."],
			["liquidSwell", "Hover Swell", 0, 200, 5, (v) => `${Math.round(v)}%`, "Spring wobble intensity on hover/press (0% = off)."],
			["liquidSidebarBlur", "Control & Button Blur", 0, 40, 1, (v) => `${Math.round(v)}px`, "Backdrop blur on navigation pills, search capsule, profile/back buttons, and pill buttons."],
			["liquidMainBlur", "Middle Panel Blur", 0, 30, 1, (v) => `${Math.round(v)}px`, "Optional blur on Home, Library, Detail, Browse, and Artist panels (0px = crisp & saves GPU RAM)."],
		]);
		addGlassGroup("clear", "Clear", "Darkness tint, floating blur, and optional control/panel blur", [
			["clearTint", "Tint / Darkness", 0, 80, 1, (v) => `${Math.round(v)}%`, "Opacity across clear panels, playbar, top bar, and popovers."],
			["clearBlur", "Floating Blur", 0, 24, 1, (v) => `${Math.round(v)}px`, "Optional light blur on bottom player bar, side panel, popovers, and scrolled top bar."],
			["clearSidebarBlur", "Control & Button Blur", 0, 24, 1, (v) => `${Math.round(v)}px`, "Optional blur on navigation pills, search capsule, profile/back buttons, and pill buttons."],
			["clearMainBlur", "Middle Panel Blur", 0, 24, 1, (v) => `${Math.round(v)}px`, "Optional blur on Home, Library, Detail, Browse, and Artist panels."],
		]);

		// Section 7: Theme, Accent & Glow
		const colorSec = addSection(
			"Theme, Accent & Glow",
			"Light/Dark appearance, artwork accent extraction, custom colour, contrast, and LCD wash",
			"Colour",
			{ id: "colour" },
		);
		addSegmented(
			colorSec.body,
			"Appearance Mode",
			"Follows Spotify config, OS light/dark theme, or locks Dark / Light.",
			APPEARANCE_MODES,
			slotAppearance,
			(m) => setCustomEnginePref("appearanceMode", m),
		);
		addToggle(
			colorSec.body,
			"Dynamic Artwork Accent",
			"Automatically extracts the accent colour from the playing album cover.",
			() => eng().dynamicAccent,
			(v) => setCustomEnginePref("dynamicAccent", v),
		);
		const accentPicker = addColorPicker(
			colorSec.body,
			"Custom Fixed Accent Colour",
			"Used when Dynamic Artwork Accent is turned off.",
			() => eng().customAccentHex,
			(v) => setCustomEnginePref("customAccentHex", v),
			() => THEME_CUSTOM_DEFAULTS.customAccentHex,
		);
		syncers.push(() => {
			accentPicker.item.classList.toggle("is-disabled", !!eng().dynamicAccent);
			accentPicker.input.disabled = !!eng().dynamicAccent;
		});
		addSlider(
			colorSec.body,
			"Minimum Accent Contrast (WCAG)",
			"Automatically lifts/darkens accent colours to maintain legibility on translucent glass.",
			3, 7, 0.5,
			() => eng().accentMinContrast,
			(v) => setCustomEnginePref("accentMinContrast", v),
			(v) => `${Number(v).toFixed(1)}:1`,
			() => THEME_CUSTOM_DEFAULTS.accentMinContrast,
		);
		addSlider(
			colorSec.body,
			"Playbar LCD Ambient Glow",
			"Intensity of the artwork colour wash behind the track title inside the playbar.",
			0, 100, 5,
			() => eng().lcdGlowStrength,
			(v) => setCustomEnginePref("lcdGlowStrength", v),
			(v) => `${v}%`,
			() => THEME_CUSTOM_DEFAULTS.lcdGlowStrength,
		);

		// Section 8: Layout & Geometry
		const layoutSec = addSection(
			"Layout & Geometry",
			"Player bar placement, panel spacing, heights, borders, and corner radii",
			"Layout",
			{ id: "layout" },
		);
		const layoutPlayerSub = addSubsection(layoutSec, "Player Bar", "Play/pause position, bar width, and height", {
			id: "layoutPlayer",
			defaultOpen: true,
		});
		addSegmented(
			layoutPlayerSub.body,
			"Player Controls Position",
			"Play/pause at left (Apple Music style) or centred (Spotify default).",
			PLAYER_LAYOUTS,
			slotPlayerLayout,
			(m) => setCustomEnginePref("playerLayout", m),
		);
		addSegmented(
			layoutPlayerSub.body,
			"Player Bar Width",
			"Floating capsule pill or full-width bar.",
			PLAYER_WIDTHS,
			slotPlayerWidth,
			(m) => setCustomEnginePref("playerWidth", m),
		);
		addSlider(
			layoutPlayerSub.body,
			"Player Pill Height",
			"Height of the bottom floating player capsule.",
			58, 96, 2,
			() => eng().pillHeight,
			(v) => setCustomEnginePref("pillHeight", v),
			(v) => `${v}px`,
			() => THEME_CUSTOM_DEFAULTS.pillHeight,
		);
		const layoutSpaceSub = addSubsection(layoutSec, "Window Spacing & Borders", "Gaps, top toolbar height, and glass edge thickness", {
			id: "layoutSpace",
			defaultOpen: false,
		});
		addSlider(
			layoutSpaceSub.body,
			"Panel Gap",
			"Spacing between Home/Library cards, grids, side panel, and window edges.",
			0, 24, 1,
			() => eng().panelGap,
			(v) => setCustomEnginePref("panelGap", v),
			(v) => `${v}px`,
			() => THEME_CUSTOM_DEFAULTS.panelGap,
		);
		addSlider(
			layoutSpaceSub.body,
			"Top Toolbar Height",
			"Height of the floating top navigation pill bar and stage clearance.",
			40, 68, 2,
			() => eng().toolbarHeight,
			(v) => setCustomEnginePref("toolbarHeight", v),
			(v) => `${v}px`,
			() => THEME_CUSTOM_DEFAULTS.toolbarHeight,
		);
		addSlider(
			layoutSpaceSub.body,
			"Glass Edge Border Width",
			"Hairline border thickness around glass panels and pills (0px = borderless).",
			0, 2, 0.5,
			() => eng().edgeWidth,
			(v) => setCustomEnginePref("edgeWidth", v),
			(v) => `${Number(v).toFixed(1)}px`,
			() => THEME_CUSTOM_DEFAULTS.edgeWidth,
		);
		const layoutRadiiSub = addSubsection(layoutSec, "Corner Radii", "Roundness of panels, cover artwork, and context menus", {
			id: "layoutRadii",
			defaultOpen: false,
		});
		addSlider(
			layoutRadiiSub.body,
			"Panel Corner Radius",
			"Roundness of launcher cards, tracklist panels, artist hero, side panel, and floating bar.",
			0, 32, 1,
			() => eng().panelRadius,
			(v) => setCustomEnginePref("panelRadius", v),
			(v) => `${v}px`,
			() => THEME_CUSTOM_DEFAULTS.panelRadius,
		);
		addSlider(
			layoutRadiiSub.body,
			"Artwork Corner Radius",
			"Roundness of album covers, playlist art, and thumbnails.",
			0, 20, 1,
			() => eng().artRadius,
			(v) => setCustomEnginePref("artRadius", v),
			(v) => `${v}px`,
			() => THEME_CUSTOM_DEFAULTS.artRadius,
		);
		addSlider(
			layoutRadiiSub.body,
			"Menu Corner Radius",
			"Roundness of context menus, popovers, and dropdowns.",
			0, 24, 1,
			() => eng().menuRadius,
			(v) => setCustomEnginePref("menuRadius", v),
			(v) => `${v}px`,
			() => THEME_CUSTOM_DEFAULTS.menuRadius,
		);

		// Section 9: Typography, Shadows & Motion
		const styleSec = addSection(
			"Typography, Shadows & Motion",
			"Typeface stack, elevation shadows, context menu fade, and card hover zoom",
			"Style",
			{ id: "style" },
		);
		const styleFontSub = addSubsection(styleSec, "Typography", "UI font stack across Spotify (web fonts load on demand)", {
			id: "styleFont",
			defaultOpen: true,
		});
		addSegmented(
			styleFontSub.body,
			"Font Family",
			"UI typeface across Spotify (web fonts load on demand when picked).",
			[
				["inter", "Inter"],
				["system", "System"],
				["rounded", "Figtree"],
				["geometric", "Bricolage"],
				["editorial", "Lora"],
				["mono", "Mono"],
			],
			() => eng().fontFamily,
			(v) => setCustomEnginePref("fontFamily", v),
		);
		const styleMotionSub = addSubsection(styleSec, "Shadows & UI Animations", "Drop shadows, context menu fades, and hover zoom transitions", {
			id: "styleMotion",
			defaultOpen: false,
		});
		addToggle(
			styleMotionSub.body,
			"UI Drop Shadows",
			"Glass capsule, menu, and album artwork elevation shadows (off = flat & lighter GPU).",
			() => eng().uiShadows,
			(v) => setCustomEnginePref("uiShadows", v),
		);
		addToggle(
			styleMotionSub.body,
			"Menu Fade-In Animation",
			"Smooth fade transition when opening right-click context menus.",
			() => eng().menuFadeAnim,
			(v) => setCustomEnginePref("menuFadeAnim", v),
		);
		addToggle(
			styleMotionSub.body,
			"Card Artwork Hover Zoom",
			"Subtle scale-up effect when hovering album and playlist cards.",
			() => eng().cardHoverZoom,
			(v) => setCustomEnginePref("cardHoverZoom", v),
		);

		// Section 10: Focus, Sleep & Pause
		const powerSec = addSection(
			"Focus, Sleep & Pause",
			"Control how GlassCanvas behaves when unfocused, minimized, or paused",
			"Sleep",
			{ id: "power" },
		);
		addSegmented(
			powerSec.body,
			"When Window Unfocused",
			"Behavior while Spotify is behind another app.",
			[["play", "Keep Playing"], ["pause", "Pause Motion"], ["unload", "Unload Video"]],
			() => eng().unfocusedAction,
			(v) => setCustomEnginePref("unfocusedAction", v),
		);
		addToggle(
			powerSec.body,
			"Deep Sleep When Minimized",
			"Frees VP9 video decoders, MSE buffers, WebGL Kawarp, and audio analysis while minimized.",
			() => eng().deepSleepMinimized,
			(v) => setCustomEnginePref("deepSleepMinimized", v),
		);
		const delaySlider = addSlider(
			powerSec.body,
			"Minimize Release Delay",
			"How long to wait after minimizing before releasing memory (0s = instant).",
			0, 30, 1,
			() => eng().hiddenReleaseSec,
			(v) => setCustomEnginePref("hiddenReleaseSec", v),
			(v) => (v === 0 ? "Instant (0s)" : `${v}s`),
			() => PERF_ENGINE_DEFAULTS.custom.hiddenReleaseSec,
		);
		syncers.push(() => {
			delaySlider.row.classList.toggle("is-disabled", !eng().deepSleepMinimized);
			delaySlider.input.disabled = !eng().deepSleepMinimized;
		});
		addToggle(
			powerSec.body,
			"Pause Motion When Music Paused",
			"Freezes Canvas video & Visualizer and slows Kawarp drift whenever playback is paused.",
			() => eng().pauseOnTrackPause,
			(v) => setCustomEnginePref("pauseOnTrackPause", v),
		);

		// Section 11: GlassCanvasLauncher UI
		const launcherSec = addSection(
			"GlassCanvasLauncher UI",
			"Soft Studio OS shell, animated covers, Theater idle immersion, Home modules, and shortcuts",
			"Launcher",
			{ id: "launcher", defaultOpen: true },
		);
		addToggle(launcherSec.body, "Enable GlassCanvasLauncher OS", "Replaces stock Spotify with the Soft Studio OS shell (turn off to use native Spotify views).", () => !!eng().osMode, (v) => setCustomEnginePref("osMode", v));
		addToggle(launcherSec.body, "Animated Album Covers", "Plays looping motion artwork inside the Home hero, Album Detail, and Theater cover boxes.", () => !!eng().animatedCovers, (v) => setCustomEnginePref("animatedCovers", v));
		addToggle(launcherSec.body, "Theater Auto-Hide (Idle Immersion)", "Hides cursor and playback chrome after 3s of inactivity in Theater stage (keeps Lyrics/Queue open).", () => !!eng().theaterAutoHide, (v) => setCustomEnginePref("theaterAutoHide", v));
		addToggle(launcherSec.body, "Home Pinned Section", "Shows your Spotify-synced Pinned albums & playlists panel on the Home screen.", () => !!eng().showHomePinned, (v) => setCustomEnginePref("showHomePinned", v));
		addToggle(launcherSec.body, "Home Up Next Strip", "Shows the horizontal 6-track Up Next preview strip on the Home screen.", () => !!eng().showHomeUpNext, (v) => setCustomEnginePref("showHomeUpNext", v));
		addToggle(launcherSec.body, "Mini-Visualizer Bars", "Shows accent-tinted animated wave bars on active tracks and Queue Now Playing.", () => !!eng().miniVisualizer, (v) => setCustomEnginePref("miniVisualizer", v));
		addToggle(launcherSec.body, "Spotlight Command Palette (Ctrl+K)", "Enables Ctrl+K / Cmd+K instant command launcher and live Spotify search.", () => !!eng().spotlightShortcut, (v) => setCustomEnginePref("spotlightShortcut", v));
		addToggle(launcherSec.body, "Mouse Back / Forward Navigation", "Uses mouse side buttons (and Alt+Left/Right) to navigate back & forward inside the launcher.", () => !!eng().mouseNavButtons, (v) => setCustomEnginePref("mouseNavButtons", v));
		const lclResetBtn = el("button", "lm-glass-reset-btn", "Reset Launcher UI");
		lclResetBtn.type = "button";
		lclResetBtn.addEventListener("click", () => {
			resetLauncherPrefs(editSlot);
			onUpdate();
		});
		launcherSec.body.append(lclResetBtn);

		page.append(header, body);

		function applySmartOpenState() {
			const bg = currentBg();
			const mat = slotPanels();
			const activeBgSecId = bg === "classic"
				? "classic"
				: bg === "static" || bg === "animated"
					? "kawarp"
					: bg === "canvas"
						? "canvas"
						: bg === "visualizer"
							? "visualizer"
							: "";
			for (const s of allSections) {
				const shouldOpen = s.id === "backdrop" || s.id === "glass" || s.id === "launcher" || s.id === activeBgSecId;
				s.setOpen(shouldOpen);
				if (s.id === "glass") {
					for (const sub of s.subsections) sub.setOpen(sub.id === `glass-${mat}`);
				} else if (shouldOpen && s.subsections.length) {
					s.subsections.forEach((sub, idx) => sub.setOpen(idx === 0));
				}
			}
			syncExpandAllBtn();
		}

		function sync() {
			const slotPrefs = eng();
			const slotLabel = editSlot === "battery" ? "On Battery" : "Plugged In";
			const liveLabel = canvasState.onBattery ? "On Battery" : "Plugged In";
			const isLive = editSlot === liveCustomSlot();
			const hudNote = isLive
				? `Editing Custom (${slotLabel}) · Green = gain / saved · Red = extra load`
				: `Editing Custom (${slotLabel}) · Currently ${liveLabel} (saved for when ${slotLabel.toLowerCase()})`;
			impactHud.sync(slotPrefs, slotPrefs, slotPrefs.bgMode || backgroundMode(), hudNote, slotPanels());
			powerSwitchBtn.textContent = editSlot === "battery" ? "On Battery ⇄" : "Plugged In ⇄";
			powerSwitchBtn.dataset.power = editSlot;
			powerSwitchBtn.dataset.live = isLive ? "1" : "0";
			resetBtn.textContent = `Reset ${slotLabel}`;
			resetBtn.title = `Reset Custom (${slotLabel}) sliders and engine settings back to defaults.`;
			presetLabel.textContent = `Load preset into Custom (${slotLabel}):`;
			for (const fn of syncers) fn();
			syncExpandAllBtn();
		}

		function resetSlotForOpen() {
			editSlot = defaultCustomEditSlot();
			applySmartOpenState();
		}

		return { node: page, previewSlot, sync, resetSlotForOpen };
	}

	function createSettingsPreview(el) {
		const wrap = el("div", "lm-preview-wrap");
		const preview = el("div", "lm-preview");
		preview.setAttribute("aria-hidden", "true");

		// Backdrop stack: blurred/warped artwork + live Canvas/Vivy mirror canvas + fallback SVG + dim + scrim
		const backdropEl = el("div", "lm-preview-backdrop");
		const art = el("div", "lm-preview-art");
		const liveCanvas = el("canvas", "lm-preview-live");
		liveCanvas.width = 360;
		liveCanvas.height = 225;
		liveCanvas.dataset.active = "0";
		const liveCtx = liveCanvas.getContext("2d", { alpha: false });

		const vizFallback = el("div", "lm-preview-viz-fallback");
		vizFallback.innerHTML =
			'<svg viewBox="0 0 360 225" preserveAspectRatio="none" aria-hidden="true">' +
			'<g class="lm-preview-viz-ridge">' +
			'<path class="lm-viz-wave lm-viz-w1" d="M0 156 C55 128 110 174 165 142 C220 112 285 162 360 132 L360 225 L0 225 Z"/>' +
			'<path class="lm-viz-wave lm-viz-w2" d="M0 170 C65 144 125 186 190 152 C255 120 305 172 360 148 L360 225 L0 225 Z"/>' +
			'<path class="lm-viz-stroke lm-viz-s1" d="M0 156 C55 128 110 174 165 142 C220 112 285 162 360 132"/>' +
			'<path class="lm-viz-stroke lm-viz-s2" d="M0 170 C65 144 125 186 190 152 C255 120 305 172 360 148"/>' +
			'<path class="lm-viz-stroke lm-viz-s3" d="M0 185 C70 166 135 198 205 168 C270 142 318 184 360 164"/>' +
			"</g>" +
			'<g class="lm-preview-viz-drift">' +
			'<polygon class="lm-viz-plane lm-viz-p1" points="0,175 140,86 360,126 360,225 0,225"/>' +
			'<polygon class="lm-viz-plane lm-viz-p2" points="0,192 175,114 360,148 360,225 0,225"/>' +
			'<line class="lm-viz-edge" x1="0" y1="175" x2="360" y2="126"/>' +
			'<line class="lm-viz-edge lm-viz-edge-2" x1="0" y1="192" x2="360" y2="148"/>' +
			"</g>" +
			"</svg>";

		const dimEl = el("div", "lm-preview-dim");
		const scrimEl = el("div", "lm-preview-scrim");
		backdropEl.append(art, liveCanvas, vizFallback, dimEl, scrimEl);

		// Top global toolbar
		const topbar = el("div", "lm-preview-topbar");
		const topLeft = el("div", "lm-preview-top-left");
		const histPill = el("div", "lm-preview-pill lm-preview-hist");
		histPill.append(el("span"), el("span"));
		const appsPill = el("div", "lm-preview-pill lm-preview-apps");
		appsPill.append(el("span"), el("span"), el("span"));
		topLeft.append(histPill, appsPill);

		const topCenter = el("div", "lm-preview-top-center");
		const homePill = el("div", "lm-preview-pill lm-preview-home");
		homePill.append(el("span"));
		const searchPill = el("div", "lm-preview-pill lm-preview-search");
		searchPill.append(el("i"), el("span"));
		topCenter.append(homePill, searchPill);

		const topRight = el("div", "lm-preview-top-right");
		const avatarPill = el("div", "lm-preview-pill lm-preview-avatar");
		avatarPill.append(el("span"));
		topRight.append(avatarPill);
		topbar.append(topLeft, topCenter, topRight);

		// Workspace: Left Library Sidebar + Main Album/Playlist View
		const workspace = el("div", "lm-preview-workspace");
		const side = el("div", "lm-preview-panel lm-preview-side");
		const sideHead = el("div", "lm-preview-side-head");
		sideHead.append(el("span"), el("i"));
		side.append(sideHead);

		let activeSideThumb = null;
		const swatchTones = ["a", "b", "c", "d", "e"];
		for (let i = 0; i < 5; i++) {
			const sRow = el("div", i === 0 ? "lm-preview-side-row is-active" : "lm-preview-side-row");
			const thumb = el("span", `lm-preview-thumb lm-thumb-${swatchTones[i]}`);
			if (i === 0) activeSideThumb = thumb;
			const meta = el("div", "lm-preview-side-meta");
			meta.append(el("span", "lm-preview-bar lm-bar-w1"), el("span", "lm-preview-bar lm-bar-w2"));
			sRow.append(thumb, meta);
			side.append(sRow);
		}

		const main = el("div", "lm-preview-panel lm-preview-main");
		const hero = el("div", "lm-preview-hero");
		const heroArt = el("div", "lm-preview-hero-art");
		const heroMeta = el("div", "lm-preview-hero-meta");
		const heroType = el("span", "lm-preview-hero-type", "ALBUM");
		const heroTitle = el("div", "lm-preview-hero-title", "GlassCanvasLauncher");
		const heroSub = el("div", "lm-preview-hero-sub", "Spotify Desktop");
		heroMeta.append(heroType, heroTitle, heroSub);
		hero.append(heroArt, heroMeta);

		const actions = el("div", "lm-preview-actions");
		const heroPlay = el("div", "lm-preview-playbtn");
		heroPlay.innerHTML =
			'<svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor" aria-hidden="true"><path d="M4.2 3.1v9.8l8-4.9-8-4.9Z"/></svg>';
		actions.append(heroPlay, el("span", "lm-preview-act-heart"), el("span", "lm-preview-act-dot"), el("span", "lm-preview-act-dot"));

		const tracks = el("div", "lm-preview-tracks");
		let activeTrackName = null;
		for (let i = 0; i < 4; i++) {
			const isPlayingRow = i === 1;
			const tr = el("div", isPlayingRow ? "lm-preview-track is-playing" : "lm-preview-track");
			if (isPlayingRow) {
				const eq = el("span", "lm-preview-eq");
				eq.append(el("i"), el("i"), el("i"));
				activeTrackName = el("span", "lm-preview-track-name", "GlassCanvas");
				tr.append(eq, activeTrackName, el("span", "lm-preview-track-dur"));
			} else {
				const num = el("span", "lm-preview-track-num", String(i + 1));
				const bars = el("div", "lm-preview-track-bars");
				bars.append(el("span", i === 0 ? "lm-bar-t1" : i === 2 ? "lm-bar-t2" : "lm-bar-t3"), el("span", "lm-bar-sub"));
				tr.append(num, bars, el("span", "lm-preview-track-dur"));
			}
			tracks.append(tr);
		}
		main.append(hero, actions, tracks);
		workspace.append(side, main);

		// Bottom floating/full-width Player Pill
		const player = el("div", "lm-preview-player");
		const controls = el("div", "lm-preview-controls");
		const ctrlPrev = el("i");
		const ctrlDisc = el("span", "lm-preview-play-disc");
		ctrlDisc.innerHTML =
			'<svg viewBox="0 0 16 16" width="8" height="8" fill="currentColor" aria-hidden="true"><path d="M5 3.5h2v9H5v-9Zm4 0h2v9H9v-9Z"/></svg>';
		const ctrlNext = el("i");
		controls.append(ctrlPrev, ctrlDisc, ctrlNext);

		const lcd = el("div", "lm-preview-lcd");
		const cover = el("div", "lm-preview-cover");
		const lcdBody = el("div", "lm-preview-lcd-body");
		const lcdTop = el("div", "lm-preview-lcd-text");
		const title = el("div", "lm-preview-title", "GlassCanvas");
		const artist = el("div", "lm-preview-artist", "Ready");
		lcdTop.append(title, artist);
		const progress = el("div", "lm-preview-progress");
		progress.append(el("div", "lm-preview-progress-fill"));
		lcdBody.append(lcdTop, progress);
		lcd.append(cover, lcdBody);

		const extra = el("div", "lm-preview-extra");
		const vol = el("div", "lm-preview-vol");
		vol.append(el("div", "lm-preview-vol-fill"));
		extra.append(el("i"), el("i"), vol);
		player.append(controls, lcd, extra);

		preview.append(backdropEl, topbar, workspace, player);

		// Live status caption bar directly below the preview window
		const caption = el("div", "lm-preview-caption");
		const captionLeft = el("div", "lm-preview-caption-left");
		const liveDot = el("span", "lm-preview-live-dot");
		const captionMain = el("span", "lm-preview-caption-main", "Dark · Frosted · Blur");
		captionLeft.append(liveDot, captionMain);
		const captionSub = el("span", "lm-preview-caption-sub", "Pill · Left");
		caption.append(captionLeft, captionSub);

		wrap.append(preview, caption);

		let mirrorRaf = 0;
		let mirrorTimer = 0;
		let visBound = false;
		let hasConnected = false;
		let lastArtUrl = null;
		let lastTrackText = "";
		let lastArtistText = "";
		let lastAlbumText = "";
		let lastCapMain = "";
		let lastCapSub = "";

		const getLiveSource = () => {
			const bg = backgroundMode();
			if (bg === "canvas" && canvasState.active) {
				if (canvasState.wrap?.classList.contains("lm-video-fps-capped") && canvasState.fpsCanvas?.width > 0) {
					return { kind: "canvas", el: canvasState.fpsCanvas, w: canvasState.fpsCanvas.width, h: canvasState.fpsCanvas.height };
				}
				const video = canvasState.videos[canvasState.slot];
				if (video && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
					return { kind: "canvas", el: video, w: video.videoWidth, h: video.videoHeight };
				}
			}
			if (bg === "visualizer" && vivyState.active && vivyState.host) {
				const vc = vivyState.host.querySelector("canvas");
				if (vc && vc.width > 0 && vc.height > 0) {
					return { kind: "visualizer", el: vc, w: vc.width, h: vc.height };
				}
			}
			return null;
		};

		const drawLiveFrame = (src) => {
			if (!src || !liveCtx) return false;
			const dw = liveCanvas.width;
			const dh = liveCanvas.height;
			const srcRatio = src.w / src.h;
			const dstRatio = dw / dh;
			let sx = 0;
			let sy = 0;
			let sw = src.w;
			let sh = src.h;
			if (srcRatio > dstRatio) {
				sw = src.h * dstRatio;
				sx = (src.w - sw) / 2;
			} else if (srcRatio < dstRatio) {
				sh = src.w / dstRatio;
				sy = (src.h - sh) / 2;
			}
			try {
				liveCtx.drawImage(src.el, sx, sy, sw, sh, 0, 0, dw, dh);
				if (src.kind === "visualizer") {
					const pic = readVivyPicture();
					const nextBlend = pic.transparency > 0 ? "screen" : "";
					if (liveCanvas.style.mixBlendMode !== nextBlend) liveCanvas.style.mixBlendMode = nextBlend;
					const nextFilter = src.el.style.filter || "";
					if (liveCanvas.style.filter !== nextFilter) liveCanvas.style.filter = nextFilter;
				} else {
					if (liveCanvas.style.mixBlendMode) liveCanvas.style.mixBlendMode = "";
					if (liveCanvas.style.filter) liveCanvas.style.filter = "";
				}
				return true;
			} catch {
				return false;
			}
		};

		const canMirrorNow = () => wrap.isConnected && !wrap.hidden && document.visibilityState === "visible" && root.dataset.lmPeeking !== "1";
		const wantsLiveRetry = () => {
			const bg = backgroundMode();
			return (bg === "canvas" && canvasState.active) || (bg === "visualizer" && vivyState.active);
		};

		const stopMirror = (unbindVis = false) => {
			if (mirrorRaf) {
				cancelAnimationFrame(mirrorRaf);
				mirrorRaf = 0;
			}
			if (mirrorTimer) {
				clearTimeout(mirrorTimer);
				mirrorTimer = 0;
			}
			if (unbindVis && visBound) {
				visBound = false;
				document.removeEventListener("visibilitychange", onMirrorVisibility);
			}
			if (liveCanvas.dataset.active !== "0") liveCanvas.dataset.active = "0";
		};

		const scheduleNextMirror = (delay = 80) => {
			if (mirrorTimer || mirrorRaf || !canMirrorNow()) return;
			mirrorTimer = setTimeout(() => {
				mirrorTimer = 0;
				if (!canMirrorNow()) {
					stopMirror(!wrap.isConnected);
					return;
				}
				mirrorRaf = requestAnimationFrame(mirrorStep);
			}, delay);
		};

		const onMirrorVisibility = () => {
			if (!wrap.isConnected) {
				stopMirror(true);
				return;
			}
			if (canMirrorNow()) syncMirrorLoop();
			else stopMirror(false);
		};

		const mirrorStep = () => {
			mirrorRaf = 0;
			if (wrap.isConnected) hasConnected = true;
			if (!canMirrorNow()) {
				stopMirror(!wrap.isConnected);
				return;
			}
			const src = getLiveSource();
			if (!src) {
				if (wantsLiveRetry()) {
					if (!visBound) {
						visBound = true;
						document.addEventListener("visibilitychange", onMirrorVisibility);
					}
					if (liveCanvas.dataset.active !== "0") liveCanvas.dataset.active = "0";
					scheduleNextMirror(250);
				} else {
					stopMirror(false);
				}
				return;
			}
			const ok = drawLiveFrame(src);
			const nextActive = ok ? "1" : "0";
			if (liveCanvas.dataset.active !== nextActive) liveCanvas.dataset.active = nextActive;
			scheduleNextMirror(80);
		};

		const syncMirrorLoop = () => {
			if (wrap.isConnected) hasConnected = true;
			if (!canMirrorNow()) {
				if (mirrorRaf) {
					cancelAnimationFrame(mirrorRaf);
					mirrorRaf = 0;
				}
				if (mirrorTimer) {
					clearTimeout(mirrorTimer);
					mirrorTimer = 0;
				}
				if (!wrap.isConnected && !hasConnected) {
					if (visBound) {
						visBound = false;
						document.removeEventListener("visibilitychange", onMirrorVisibility);
					}
					const src = getLiveSource();
					const nextActive = src && drawLiveFrame(src) ? "1" : "0";
					if (liveCanvas.dataset.active !== nextActive) liveCanvas.dataset.active = nextActive;
					return;
				}
				stopMirror(!wrap.isConnected);
				return;
			}
			const src = getLiveSource();
			if (!src) {
				if (wantsLiveRetry()) {
					if (!visBound) {
						visBound = true;
						document.addEventListener("visibilitychange", onMirrorVisibility);
					}
					if (liveCanvas.dataset.active !== "0") liveCanvas.dataset.active = "0";
					scheduleNextMirror(250);
				} else {
					stopMirror(false);
				}
				return;
			}
			if (!visBound) {
				visBound = true;
				document.addEventListener("visibilitychange", onMirrorVisibility);
			}
			const ok = drawLiveFrame(src);
			const nextActive = ok ? "1" : "0";
			if (liveCanvas.dataset.active !== nextActive) liveCanvas.dataset.active = nextActive;
			scheduleNextMirror(80);
		};

		const sync = () => {
			const theme = root.dataset.lmTheme || "dark";
			const perf = perfProfile();
			const glass = panelsMode();
			const bg = backgroundMode();
			const ctrl = playerLayout();
			const pl = playerWidth();
			const preset = vivyPreset();
			const pic = readVivyPicture();
			const cfg = activeEngineConfig();
			const motionPaused = (!Spicetify.Player.isPlaying?.() && cfg.pauseOnTrackPause) || mqMotion.matches;

			const nextData = {
				theme,
				perf,
				glass,
				background: bg,
				controls: ctrl,
				player: pl,
				vizPreset: preset,
				vizTransparent: pic.transparency > 0 ? "1" : "0",
				motionPaused: motionPaused ? "1" : "0",
			};
			for (const k in nextData) {
				if (preview.dataset[k] !== nextData[k]) preview.dataset[k] = nextData[k];
			}

			const url = state.backdropUrl || "";
			if (url !== lastArtUrl) {
				lastArtUrl = url;
				const bgImg = url ? `url("${url}")` : "";
				art.style.backgroundImage = bgImg;
				cover.style.backgroundImage = bgImg;
				heroArt.style.backgroundImage = bgImg;
				if (activeSideThumb) activeSideThumb.style.backgroundImage = bgImg;
			}

			const item = Spicetify.Player.data?.item;
			const trackName = item?.name || "GlassCanvas";
			const artistNames = Array.isArray(item?.artists)
				? item.artists.map((a) => a?.name).filter(Boolean).join(", ")
				: "";
			const artistText = artistNames || item?.metadata?.artist_name || "Spotify Desktop";
			const albumName = item?.album?.name || item?.metadata?.album_title || trackName;

			if (trackName !== lastTrackText) {
				lastTrackText = trackName;
				title.textContent = trackName;
				if (activeTrackName) activeTrackName.textContent = trackName;
			}
			if (artistText !== lastArtistText) {
				lastArtistText = artistText;
				artist.textContent = artistText;
				heroSub.textContent = artistText;
			}
			if (albumName !== lastAlbumText) {
				lastAlbumText = albumName;
				heroTitle.textContent = albumName;
			}

			const themeLabel = theme === "light" ? "Light" : "Dark";
			const glassLabel = PANEL_MODES.find(([m]) => m === glass)?.[1] || "Frosted";
			const bgEntry = BG_MODES.find(([m]) => m === bg);
			let bgText = bgEntry ? bgEntry[1] : "Blur";
			let isLiveStream = false;
			if (bg === "canvas" && canvasState.active) {
				const v = canvasState.videos[canvasState.slot];
				if (canvasState.source === "motion") {
					bgText = "Motion Art";
					isLiveStream = true;
				} else if (v?.videoWidth && v?.videoHeight) {
					bgText = `Canvas (${v.videoWidth}×${v.videoHeight})`;
					isLiveStream = true;
				}
			} else if (bg === "visualizer") {
				const presetName = VIVY_PRESETS.find(([p]) => p === preset)?.[1] || "Ridgeline";
				bgText = `Visualizer (${presetName})`;
				isLiveStream = !!vivyState.active;
			}
			const nextCapMain = `${themeLabel} · ${glassLabel} · ${bgText}`;
			const nextCapSub = `${pl === "full" ? "Full" : "Pill"} · ${ctrl === "controls-centre" ? "Centre" : "Left"}`;
			if (nextCapMain !== lastCapMain) {
				lastCapMain = nextCapMain;
				captionMain.textContent = nextCapMain;
			}
			if (nextCapSub !== lastCapSub) {
				lastCapSub = nextCapSub;
				captionSub.textContent = nextCapSub;
			}
		const nextLive = isLiveStream ? "1" : "0";
		if (liveDot.dataset.live !== nextLive) liveDot.dataset.live = nextLive;

		syncMirrorLoop();
		};

		return { node: wrap, sync, stop: () => stopMirror(true) };
	}

	function settingsContent() {
		const el = (tag, className, text) => {
			const node = document.createElement(tag);
			if (className) node.className = className;
			if (text) node.textContent = text;
			return node;
		};
		const shell = el("div", "lm-settings-shell");
		const box = el("div", "lm-settings");
		const previewCtrl = createSettingsPreview(el);
		const mainPreviewCol = el("div", "lm-settings-preview-col");
		mainPreviewCol.append(previewCtrl.node);

		const choices = el("div", "lm-settings-choices");
		const rowsByLabel = new Map();
		let perfRowNode = null;
		let refreshPerfBar = () => {};
		let refreshGlassControls = () => {};
		let refreshCanvasControls = () => {};
		let refreshVisualizerControls = () => {};
		let refreshBgAlert = () => {};

		let customPage = null;
		let wasConnected = false;
		let updating = false;
		let updateRaf = 0;

		const ensureCustomPage = () => {
			if (!customPage) {
				customPage = createCustomSettingsPage(el, showMainPage, () => scheduleUpdate(true), () => shell);
				shell.append(customPage.node);
			}
			return customPage;
		};
		const showCustomPage = () => {
			const cp = ensureCustomPage();
			cp.resetSlotForOpen();
			box.hidden = true;
			cp.node.hidden = false;
			if (previewCtrl.node.parentElement !== cp.previewSlot) cp.previewSlot.append(previewCtrl.node);
			update(true);
		};
		const showMainPage = () => {
			if (customPage) customPage.node.hidden = true;
			box.hidden = false;
			if (previewCtrl.node.parentElement !== mainPreviewCol) mainPreviewCol.append(previewCtrl.node);
			previewCtrl.sync();
			requestAnimationFrame(() => shell.isConnected && update(false));
		};

		const rows = SETTINGS.map(([label, modes, current, apply]) => {
			const isPerf = label === "Performance";
			const row = el("div", isPerf ? "lm-settings-row lm-perf-row" : "lm-settings-row");
			const name = el("span", "lm-settings-label", label);
			const groupClass = isPerf
				? "lm-segmented lm-perf-segmented lm-segmented-auto"
				: modes.length >= 5
					? "lm-segmented lm-segmented-auto"
					: "lm-segmented";
			const group = el("div", groupClass);
			group.setAttribute("role", "radiogroup");
			group.setAttribute("aria-label", label);
			const buttons = modes.map(([id, text]) => {
				const button = el("button", "", text);
				button.type = "button";
				button.setAttribute("role", "radio");
				button.addEventListener("click", () => {
					const wasCustom = isPerf && current() === "custom";
					safe(() => apply(id));
					if (isPerf && id === "custom" && wasCustom) showCustomPage();
					else update(false);
				});
				group.append(button);
				return [id, button];
			});
			if (isPerf) {
				const perfHead = el("div", "lm-perf-head");
				const perfDesc = el("span", "lm-perf-desc");
				const perfActions = el("div", "lm-perf-actions");
				const defaultsPanel = createPowerDefaultsPanel(el, () => update(false), false);
				defaultsPanel.node.hidden = true;
				let defaultsOpen = false;
				const defaultsBtn = el("button", "lm-glass-reset-btn lm-defaults-btn");
				defaultsBtn.type = "button";
				defaultsBtn.innerHTML = `${POWER_ICON}<span>Defaults</span>${CHEVRON_ICON}`;
				defaultsBtn.title = "Choose default Performance profiles for Plugged In and On Battery.";
				const syncDefaultsDrawer = () => {
					defaultsPanel.node.hidden = !defaultsOpen;
					defaultsBtn.setAttribute("aria-expanded", String(defaultsOpen));
					const d = readPowerDefaults();
					defaultsBtn.dataset.active = d.ac !== "none" || d.battery !== "none" ? "1" : "0";
					if (defaultsOpen) defaultsPanel.sync();
					else defaultsPanel.closeDropdowns();
				};
				defaultsBtn.addEventListener("click", () => {
					defaultsOpen = !defaultsOpen;
					syncDefaultsDrawer();
				});
				const mainImpactHud = createImpactHud(el);
				mainImpactHud.node.classList.add("lm-main-impact-wrap");
				let hudOpen = false;
				try {
					hudOpen = localStorage.getItem(PERF_HUD_OPEN_KEY) === "1";
				} catch {}
				const metricsBtn = el("button", "lm-glass-reset-btn lm-metrics-btn");
				metricsBtn.type = "button";
				metricsBtn.innerHTML = `${METRICS_ICON}<span>Metrics</span>`;
				metricsBtn.title = "Show or hide live GPU, CPU, Memory, and Battery impact metrics.";
				const syncMetricsDrawer = () => {
					mainImpactHud.node.hidden = !hudOpen;
					metricsBtn.setAttribute("aria-expanded", String(hudOpen));
					if (hudOpen) mainImpactHud.sync();
				};
				metricsBtn.addEventListener("click", () => {
					hudOpen = !hudOpen;
					store(PERF_HUD_OPEN_KEY, hudOpen ? "1" : "0");
					syncMetricsDrawer();
				});
				const peekBtn = createPeekButton(el, () => shell);
				const editCustomBtn = el("button", "lm-glass-reset-btn lm-perf-edit-btn", "Open Custom Page →");
				editCustomBtn.type = "button";
				editCustomBtn.addEventListener("click", () => {
					safe(() => setPerfProfile("custom"));
					showCustomPage();
				});
				const perfReset = el("button", "lm-glass-reset-btn lm-perf-reset-btn");
				perfReset.type = "button";
				perfReset.addEventListener("click", () => {
					safe(resetActivePerfProfile);
					update(false);
				});
				perfActions.append(defaultsBtn, metricsBtn, peekBtn, editCustomBtn, perfReset);
				perfHead.append(name, perfActions);
				row.append(perfHead, group, perfDesc, defaultsPanel.node, mainImpactHud.node);
				refreshPerfBar = () => {
					const id = perfProfile();
					const entry = PERF_MODES.find(([m]) => m === id);
					perfDesc.textContent = PERF_INFO[id] || "";
					editCustomBtn.hidden = id !== "custom";
					perfReset.textContent = `Reset ${entry ? entry[1] : "Profile"}`;
					perfReset.title = "Reset Background and all sliders for this profile back to its defaults.";
					syncDefaultsDrawer();
					syncMetricsDrawer();
				};
				perfRowNode = row;
			} else {
				row.append(name, group);
			}
			if (label === "Glass") {
				const glassControls = createGlassSettingsControls(el, () => update(true));
				row.append(glassControls.node);
				refreshGlassControls = glassControls.sync;
			}
			if (label === "Background") {
				const bgAlert = createStatusAlert(el, backgroundMode, (m) => setBackgroundMode(m), () => update(false));
				row.append(bgAlert.node);
				refreshBgAlert = bgAlert.sync;
				const controls = createCanvasSettingsControls(el, () => update(true));
				row.append(controls.node);
				refreshCanvasControls = controls.sync;
				const vizControls = createVisualizerSettingsControls(el, () => update(true));
				row.append(vizControls.node);
				refreshVisualizerControls = vizControls.sync;
			}
			if (!isPerf) rowsByLabel.set(label, row);
			const lens = segmentedLens(group, buttons.map(([, button]) => button), (index) => {
				const chosen = modes[index][0];
				safe(() => apply(chosen));
				update(false);
			});
			return (skipLens = false) => {
				buttons.forEach(([id, button]) => button.setAttribute("aria-checked", String(id === current())));
				if (!skipLens) lens.sync();
			};
		});

		const addCard = (cardTitle) => {
			const card = el("div", "lm-settings-card");
			if (cardTitle) card.append(el("div", "lm-settings-card-title", cardTitle));
			return card;
		};
		const appearanceCard = addCard("Appearance & Glass");
		if (rowsByLabel.has("Mode")) appearanceCard.append(rowsByLabel.get("Mode"));
		if (rowsByLabel.has("Glass")) appearanceCard.append(rowsByLabel.get("Glass"));

		const ambientControls = el("div", "lm-canvas-controls lm-ambient-controls");
		const ambientRow = el("div", "lm-canvas-slider");
		const ambientHead = el("span", "lm-canvas-slider-head");
		const ambientTitle = el("span", "lm-canvas-slider-name lm-vivy-resettable", "Playbar Ambient Glow");
		const ambientReadout = el("span", "lm-canvas-slider-value");
		ambientHead.append(ambientTitle, ambientReadout);
		const ambientInput = el("input", "lm-canvas-range");
		ambientInput.type = "range";
		ambientInput.min = "0";
		ambientInput.max = "100";
		ambientInput.step = "5";
		ambientInput.setAttribute("aria-label", "Playbar Ambient Glow");
		ambientTitle.addEventListener("dblclick", () => {
			safe(() => setLcdGlowStrength(profileDefault("lcdGlowStrength")));
			update(true);
		});
		let ambientRaf = 0;
		let pendingAmbient = null;
		ambientInput.addEventListener("input", () => {
			const val = Number(ambientInput.value);
			ambientReadout.textContent = `${val}%`;
			pendingAmbient = val;
			if (!ambientRaf) {
				ambientRaf = requestAnimationFrame(() => {
					ambientRaf = 0;
					if (pendingAmbient === null) return;
					const v = pendingAmbient;
					pendingAmbient = null;
					safe(() => setLcdGlowStrength(v));
					update(true);
				});
			}
		});
		ambientRow.append(ambientHead, ambientInput);
		ambientControls.append(ambientRow);
		appearanceCard.append(ambientControls);
		const refreshAmbientControls = () => {
			const v = lcdGlowStrength();
			const vStr = String(v);
			if (ambientInput.value !== vStr) ambientInput.value = vStr;
			const text = `${v}%`;
			if (ambientReadout.textContent !== text) ambientReadout.textContent = text;
			const nextTitle = `Intensity of the artwork colour wash behind the track title inside the playbar. Double-click to reset to ${profileDefault("lcdGlowStrength")}%.`;
			if (ambientTitle.title !== nextTitle) ambientTitle.title = nextTitle;
		};

		const bgCard = addCard("Backdrop Engine");
		if (rowsByLabel.has("Background")) bgCard.append(rowsByLabel.get("Background"));

		const playerCard = addCard("Player Bar");
		const playerPair = el("div", "lm-settings-pair");
		if (rowsByLabel.has("Controls")) playerPair.append(rowsByLabel.get("Controls"));
		if (rowsByLabel.has("Player")) playerPair.append(rowsByLabel.get("Player"));
		playerCard.append(playerPair);

		const footer = el("div", "lm-settings-footer");
		footer.append(el("span", "lm-settings-hint", "Tip: Double-click any slider label to reset"));
		const reset = el("button", "lm-settings-reset", "Reset All");
		reset.type = "button";
		reset.addEventListener("click", () => {
			safe(resetSettings);
			update(false);
		});
		footer.append(reset);
		choices.append(appearanceCard, bgCard, playerCard, footer);

		const mainBody = el("div", "lm-settings-body");
		mainBody.append(mainPreviewCol, choices);
		if (perfRowNode) box.append(perfRowNode);
		box.append(mainBody);

		shell.append(box);

		let lastObservedWidth = 0;
		let resizeObserving = false;
		let mountRaf = 0;
		let mountFollowupRaf = 0;
		const resizeObs = typeof ResizeObserver === "function"
			? new ResizeObserver((entries) => {
				if (wasConnected && !shell.isConnected) {
					resizeObserving = false;
					resizeObs.disconnect();
					return;
				}
				if (!shell.isConnected) return;
				const w = entries[0]?.contentRect?.width || 0;
				if (!w || Math.abs(w - lastObservedWidth) < 2) return;
				lastObservedWidth = w;
				if (!box.hidden) scheduleUpdate(false);
			})
			: null;

		const cleanup = () => {
			if (mountRaf) {
				cancelAnimationFrame(mountRaf);
				mountRaf = 0;
			}
			if (mountFollowupRaf) {
				cancelAnimationFrame(mountFollowupRaf);
				mountFollowupRaf = 0;
			}
			if (updateRaf) {
				cancelAnimationFrame(updateRaf);
				updateRaf = 0;
			}
			previewCtrl.stop();
			resizeObserving = false;
			resizeObs?.disconnect();
		};

		function update(skipLens = false) {
			if (shell.isConnected) wasConnected = true;
			else if (wasConnected) {
				cleanup();
				return;
			}
			if (updateRaf) {
				cancelAnimationFrame(updateRaf);
				updateRaf = 0;
			}
			if (updating) return;
			updating = true;
			try {
				if (!box.hidden) {
					rows.forEach((refresh) => refresh(skipLens));
					refreshPerfBar();
					refreshGlassControls();
					refreshAmbientControls();
					refreshBgAlert();
					refreshCanvasControls();
					refreshVisualizerControls();
				}
				if (customPage && !customPage.node.hidden) {
					customPage.sync();
				}
				previewCtrl.sync();
			} finally {
				updating = false;
			}
		}
		function scheduleUpdate(skipLens = false) {
			if (wasConnected && !shell.isConnected) return;
			if (updateRaf) return;
			updateRaf = requestAnimationFrame(() => {
				updateRaf = 0;
				update(skipLens);
			});
		}
		const flushMount = (onMounted) => {
			if (mountRaf) {
				cancelAnimationFrame(mountRaf);
				mountRaf = 0;
			}
			if (mountFollowupRaf) {
				cancelAnimationFrame(mountFollowupRaf);
				mountFollowupRaf = 0;
			}
			const finishMount = () => {
				wasConnected = true;
				onMounted?.();
				if (resizeObs && !resizeObserving) {
					resizeObserving = true;
					resizeObs.observe(shell);
				}
				update(false);
				mountFollowupRaf = requestAnimationFrame(() => {
					mountFollowupRaf = 0;
					if (!shell.isConnected) return;
					onMounted?.();
					update(false);
				});
			};
			if (shell.isConnected) {
				finishMount();
				return;
			}
			let attempts = 0;
			const waitForMount = () => {
				mountRaf = 0;
				if (shell.isConnected) {
					finishMount();
					return;
				}
				if (++attempts >= 60) return;
				mountRaf = requestAnimationFrame(waitForMount);
			};
			mountRaf = requestAnimationFrame(waitForMount);
		};
		update(true);
		return {
			box: shell,
			update,
			scheduleUpdate,
			cleanup,
			flushMount,
		};
	}

	function tagSettingsModal(box, onClose) {
		if (!box) return;
		const overlay = box.closest?.(".GenericModal__overlay");
		if (overlay && overlay.dataset.lmSettingsOverlay !== "1") {
			overlay.dataset.lmSettingsOverlay = "1";
			if (onClose) {
				overlay.addEventListener("click", (e) => {
					const dialog = overlay.querySelector(".GenericModal, [role='dialog']");
					if (dialog && !dialog.contains(e.target)) onClose();
				});
			}
		}
		const dialog = box.closest?.(".GenericModal, [role='dialog']");
		if (dialog && dialog.dataset.lmSettingsDialog !== "1") dialog.dataset.lmSettingsDialog = "1";
		const container = box.closest?.(".spicetify-popup-container, .main-embedWidgetGenerator-container, .main-trackCreditsModal-container") || dialog;
		if (container) {
			if (container.dataset.lmSettingsModal !== "1") container.dataset.lmSettingsModal = "1";
			const header = container.querySelector(".spicetify-popup-header, .main-trackCreditsModal-header");
			if (header && header.dataset.lmSettingsHeader !== "1") header.dataset.lmSettingsHeader = "1";
			const closeBtn = header?.querySelector("button");
			if (closeBtn && onClose && closeBtn.dataset.lmCloseHook !== "1") {
				closeBtn.dataset.lmCloseHook = "1";
				closeBtn.addEventListener("click", onClose, { once: true });
			}
			const content = container.querySelector(".spicetify-popup-content, .main-trackCreditsModal-mainSection");
			if (content && content.dataset.lmSettingsContent !== "1") content.dataset.lmSettingsContent = "1";
			const mainSlot = container.querySelector("main.main-trackCreditsModal-originalCredits");
			if (mainSlot && mainSlot.dataset.lmSettingsMain !== "1") mainSlot.dataset.lmSettingsMain = "1";
		}
	}

	function openSettings() {
		if (!Spicetify.PopupModal?.display) {
			notifyUser("modal-missing", "Settings window is unavailable on this Spicetify version.", true, 6000, true);
			return;
		}
		activeSettingsTeardown?.();
		const { box, scheduleUpdate, cleanup, flushMount } = settingsContent();
		let hasMounted = false;
		let tornDown = false;
		const teardown = () => {
			if (tornDown) return;
			tornDown = true;
			cleanup();
			if (activeSettingsTeardown === teardown) activeSettingsTeardown = null;
			refreshSettingsMenu = () => {};
		};
		activeSettingsTeardown = teardown;
		refreshSettingsMenu = () => {
			if (tornDown) return;
			if (hasMounted && !box.isConnected) {
				teardown();
				return;
			}
			if (!box.isConnected) return;
			scheduleUpdate(false);
		};
		Spicetify.PopupModal.display({ title: "GlassCanvasLauncher", content: box, isLarge: true });
		flushMount(() => {
			if (tornDown) return;
			hasMounted = true;
			tagSettingsModal(box, teardown);
		});
	}

	// The settings button joins the custom apps' links (ivLyrics, Marketplace…) at the end of their capsule. Spicetify
	// puts it beside back and forward, where it stays when there are no custom apps. Their row is React's and can be
	// rebuilt, so the button goes back whenever it is left out
	function keepWithCustomApps(element) {
		let nav = document.querySelector("#global-nav-bar");
		let queued = false;
		let lastInRow = null;
		let observingNav = !!nav;
		const obs = new MutationObserver(() => {
			if (!observingNav) {
				const found = document.querySelector("#global-nav-bar");
				if (found) {
					nav = found;
					observingNav = true;
					obs.disconnect();
					obs.observe(nav, { childList: true, subtree: true });
				}
			}
			if (!queued) {
				queued = true;
				requestAnimationFrame(place);
			}
		});
		const place = () => {
			queued = false;
			const row = document.querySelector(".custom-navlinks-scrollable_container .spicetify-sc-scroller > div");
			if (row && element.parentElement !== row) row.append(element);
			const inRow = element.parentElement === row;
			if (inRow === lastInRow) return;
			lastInRow = inRow;
			// Same size and glass as the links beside it there; Spicetify's own compact look elsewhere
			const button = element.querySelector("button");
			if (!button) return;
			for (const name of ["main-globalNav-navLink", "main-globalNav-link-icon", "custom-navlink", "link-subtle"]) button.classList.toggle(name, inRow);
			if (inRow) for (const name of [...button.classList]) if (name.endsWith("button-tertiary--condensed")) button.classList.remove(name);
		};
		obs.observe(nav || document.body, { childList: true, subtree: true });
		place();
	}

	let topbarButtonRegistered = false;
	let profileMenuRegistered = false;
	function registerSettingsMenu(attempt = 0) {
		const { Menu, Topbar } = Spicetify || {};
		if (!topbarButtonRegistered && Topbar?.Button) {
			topbarButtonRegistered = true;
			const button = new Topbar.Button("GlassCanvasLauncher settings", SETTINGS_ICON, () => safe(openSettings), false, false);
			safe(() => keepWithCustomApps(button.element));
		}
		if (!profileMenuRegistered && Menu?.Item) {
			profileMenuRegistered = true;
			new Menu.Item("GlassCanvasLauncher", false, () => safe(openSettings)).register();
		}
		if ((!topbarButtonRegistered || !profileMenuRegistered) && attempt < 40) {
			setTimeout(() => safe(() => registerSettingsMenu(attempt + 1)), 250);
		} else if (!topbarButtonRegistered && !profileMenuRegistered) {
			warn("Spicetify.Menu and Topbar missing, the settings button can't be added");
		}
	}

	// ---- Loading the artwork into Kawarp
	// Loads run one after the other: unserialized, a slow load for the previous track could land after the current
	// one and leave the wrong cover. Each checks it is still current when its turn comes.
	let kawarpChain = Promise.resolve();
	function queueKawarpLoad(load, request) {
		const next = kawarpChain.then(async () => {
			if (request !== state.request) return false;
			await load();
			return request === state.request;
		});
		kawarpChain = next.catch(() => undefined);
		return next;
	}

	// Fetched at high priority: left to the browser at image priority, the cover can wait behind other requests
	async function fetchCover(url) {
		try {
			const res = await fetch(url, { priority: "high" });
			return res.ok ? await res.blob() : null;
		} catch {
			return null;
		}
	}

	async function loadKawarpCover(kawarp, url, previewUrl, request) {
		const alive = () => !kawarp.disposed && kawarp === state.kawarp && request === state.request;
		const shown = () => {
			if (!alive()) return;
			setKawarpActive(true);
			clearBackdropLayers();
			settleKawarp();
			if (!state.kawarpShown) {
				state.kawarpShown = true;
				setTimeout(() => {
					if (!kawarp.disposed && kawarp === state.kawarp) kawarp.transitionDuration = activeEngineConfig().kawarpTransitionMs ?? KAWARP_TRANSITION;
				}, KAWARP_OPTIONS.transitionDuration * 2);
			}
		};
		const full = fetchCover(url);
		const TIMED_OUT = {};
		const early = await Promise.race([full, new Promise((r) => setTimeout(() => r(TIMED_OUT), COVER_PREVIEW_AFTER_MS))]);
		if (!alive()) return;
		if (early === TIMED_OUT && previewUrl && previewUrl !== url) {
			if (await queueKawarpLoad(() => (alive() ? kawarp.loadImage(previewUrl) : undefined), request).catch(() => false)) shown();
		}
		const blob = early === TIMED_OUT ? await full : early;
		if (!alive()) return;
		if (await queueKawarpLoad(() => (alive() ? (blob ? kawarp.loadBlob(blob) : kawarp.loadImage(url)) : undefined), request)) shown();
	}

	function loadBackdrop(url, request, previewUrl, force = false) {
		Object.assign(state, { backdropUrl: url, previewUrl }); // to draw it again when the setting changes
		// Preload so the cross-fade never fades to an empty layer; a newer track cancels an older load.
		const legacy = () => {
			setKawarpActive(false);
			if (!url) return showBackdrop(null);
			const img = new Image();
			img.onload = () => request === state.request && showBackdrop(url);
			img.onerror = () => request === state.request && showBackdrop(null);
			img.src = url;
		};
		// In Visualizer mode (unless reduced motion or vivy failed), vivy owns the backdrop — never spin up Kawarp.
		// If vivy Picture transparency > 0, keep the lightweight CSS blurred cover updated behind the screen-blended canvas.
		if (!force && backgroundMode() === "visualizer" && !usesClassicBackdrop("visualizer") && !vivyState.failed) {
			state.kawarpStale = true;
			if (readVivyPicture().transparency > 0) legacy();
			return;
		}
		// In Canvas mode, avoid creating a WebGL Kawarp context until Canvas & Motion Artwork actually miss:
		// if Canvas already covers the screen, skip; otherwise show the lightweight CSS blur while Canvas loads.
		if (!force && backgroundMode() === "canvas" && !usesClassicBackdrop("canvas") && !canvasState.spicyOpen && !canvasState.sidebarPaused && (isCanvasCovering() || !state.kawarp)) {
			state.kawarpStale = true;
			if (!isCanvasCovering()) legacy();
			return;
		}
		state.kawarpStale = false;
		if (!url) {
			setKawarpActive(false);
			return showBackdrop(null);
		}
		const kawarp = usesClassicBackdrop(backgroundMode()) || perfDisablesKawarp() ? null : ensureKawarp();
		if (!kawarp) return legacy();
		sizeKawarp();
		loadKawarpCover(kawarp, url, previewUrl, request).catch((e) => {
			if (request !== state.request) return;
			warn("Kawarp could not load the artwork:", e);
			legacy();
		});
	}

	function ensureFallbackBackdrop() {
		if (backgroundMode() === "visualizer" && !usesClassicBackdrop("visualizer") && !vivyState.failed) return;
		const uri = currentItem()?.uri;
		if (uri && analysis.uri !== uri) loadAnalysis(uri, true);
		if (!state.kawarpStale) return;
		if (!isEffectivelyFocused() && !state.kawarp) return;
		loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
	}

	// Spicetify.Player.data stays null until the first player event (e.g. after a reload while paused);
	// PlayerAPI already knows the current item.
	function currentItem() {
		return Spicetify.Player.data?.item || safe(() => Spicetify.Platform?.PlayerAPI?.getState?.()?.item) || null;
	}

	// At a cold start Spicetify.GraphQL can be populated after the first track is known: wait for it briefly
	// rather than dropping to colorExtractor (which is broken on Spotify 1.3.x). The wait is paid once: if the
	// query never shows up, later tracks go straight to the fallback.
	let graphqlWaitSpent = false;
	async function graphqlReady(timeoutMs = 5000) {
		for (let waited = 0; ; waited += 100) {
			const gql = Spicetify.GraphQL;
			if (gql?.Request && gql.Definitions?.fetchExtractedColors) return gql;
			if (graphqlWaitSpent || waited >= timeoutMs) {
				graphqlWaitSpent = true;
				return null;
			}
			await new Promise((resolve) => setTimeout(resolve, 100));
		}
	}

	// Spicetify.colorExtractor fails on Spotify 1.3.x ("Resolver not found"); the GraphQL query Spotify
	// itself uses works, so it goes first and colorExtractor stays as the fallback for other versions.
	async function extractSwatches(item, imageUrl) {
		const gql = imageUrl && (await graphqlReady());
		if (gql) {
			const res = await gql.Request(gql.Definitions.fetchExtractedColors, { imageUris: [imageUrl] });
			return swatchesFromExtracted(res?.data?.extractedColors?.[0]);
		}
		return typeof Spicetify.colorExtractor === "function" ? Spicetify.colorExtractor(item.uri) : null;
	}

	// The expanded Now Playing view shows the title and artists at its bottom left: user.css draws them from these
	// variables, as CSS strings
	function showTrackInfo(item) {
		const cssString = (text) => `"${String(text).replace(/[\\"]/g, "\\$&").replace(/\s+/g, " ")}"`;
		const artists = item?.artists?.map((artist) => artist.name).join(", ") || item?.metadata?.artist_name || "";
		for (const [name, text] of [["--lm-track-name", item?.name], ["--lm-track-artists", artists]]) {
			if (text) setRootPropIfChanged(name, cssString(text));
			else removeRootPropIfPresent(name);
		}
	}

	async function onSongChange() {
		// Minimized deep sleep: skip all network, image, swatch, Kawarp, and Canvas work until Spotify is visible again.
		if (document.hidden) {
			state.deferredSongChange = true;
			canvasState.request++;
			canvasState.abort?.abort();
			canvasState.abort = null;
			return;
		}
		state.deferredSongChange = false;
		const request = ++state.request;
		const item = currentItem();
		const meta = item?.metadata || {};
		const isAd = meta.is_advertisement === "true" || item?.type === "ad";
		showTrackInfo(isAd ? null : item);
		const imageUrl = isAd ? null : artworkUrl(meta.image_url);
		state.hasImage = !!imageUrl;
		loadBackdrop(imageUrl, request, isAd ? null : artworkUrl(meta.image_small_url));
		loadAnalysis(isAd ? null : item?.uri);
		onCanvasSongChange(isAd ? null : item);
		if (!item?.uri || isAd) {
			state.swatches = null;
			return applyAccent();
		}
		let swatches = null;
		try {
			swatches = await extractSwatches(item, imageUrl);
		} catch (e) {
			warn("colour extraction failed for", item.uri, e);
		}
		if (request !== state.request) return; // a newer track took over while we waited
		state.swatches = swatches;
		applyAccent();
	}

	// The floating controls drawn in Liquid Glass: they get the optical layer and the swell
	const GLASS_SURFACES = ".main-globalNav-historyButtons, .main-globalNav-link-icon, .custom-navlinks-scrollable_container, .main-globalNav-searchInputContainer, .main-globalNav-contentRight > .main-actionButtons:not(.main-globalNav-contentRight), .main-globalNav-contentRight .spicetify-topbar-button, [data-testid='user-widget-link'], .main-nowPlayingBar-container, #lcl-hud-top .lcl-top-nav-pill, #lcl-hud-top .lcl-top-search, #lcl-hud-top .lcl-profile-btn, #lcl-hud-top .lcl-icon-pill, #lcl-bottom-dock .lcl-bottom-bar";

	// Springs and swell from bilalgursen/liquid-glass (physics.ts and engine.ts' SPRINGS, glass-layer.tsx; MIT,
	// https://github.com/bilalgursen/liquid-glass). Width and height use different speeds and little damping, so
	// they overshoot out of phase and the glass wobbles like a drop as it grows.
	const SWELL_SPRINGS = { press: { omega: 16, zeta: 0.6 }, hoverX: { omega: 17, zeta: 0.42 }, hoverY: { omega: 12, zeta: 0.34 } };
	function stepSpring(s, target, { omega, zeta }, dt) {
		const d = s.x - target;
		if (zeta > 0.9995) {
			const b = s.v + omega * d;
			const e = Math.exp(-omega * dt);
			s.x = target + (d + b * dt) * e;
			s.v = (s.v - omega * b * dt) * e;
		} else {
			const wd = omega * Math.sqrt(1 - zeta * zeta);
			const b = (s.v + zeta * omega * d) / wd;
			const e = Math.exp(-zeta * omega * dt);
			const cos = Math.cos(wd * dt);
			const sin = Math.sin(wd * dt);
			const x = (d * cos + b * sin) * e;
			s.x = target + x;
			s.v = e * wd * (b * cos - d * sin) - zeta * omega * x;
		}
		const settled = Math.abs(s.x - target) < 5e-4 * Math.max(1, Math.abs(target)) && Math.abs(s.v) < 0.005;
		if (settled) {
			s.x = target;
			s.v = 0;
		}
		return !settled;
	}

	// Liquid Glass surfaces swell under the pointer (up to 4%, 6px a side) and small ones grow a little more while
	// pressed. The innermost surface swells: an icon's circle rather than its whole capsule. Not the player: its glass
	// stays still under the pointer. Off without Liquid Glass, with reduced motion or solid surfaces.
	const SWELL_SKIP = ".main-nowPlayingBar-container, .lcl-bottom-bar";
	// The player's buttons swell one by one instead, each in its own bubble of glass (user.css)
	const PLAYER_BUTTONS = ".main-nowPlayingBar-nowPlayingBar button:not([data-testid='cover-art-button']), #lcl-os-shell :is(.lcl-tonal-btn, .lcl-tonal-icon-btn, .lcl-btn-primary, .lcl-detail-save-btn, .lcl-pill-chip, .lcl-nav-tab, .lcl-seg-btn, .lcl-qp-chip, .lcl-hero-play-btn, .lcl-bar-play-btn, .lcl-hero-icon-btn, .lcl-bar-icon-btn), #lcl-theater-stage :is(.lcl-np-play-btn, .lcl-np-icon-btn, .lcl-np-skip-btn)";
	const SWELL_SURFACES = `${GLASS_SURFACES}, ${PLAYER_BUTTONS}`;
	function startGlassSwell() {
		const states = new Map();
		const enabled = () => root.dataset.lmPanels === "liquid" && glassPrefs().liquidSwell > 0 && !mqMotion.matches && !mqSolid.matches;
		let frame = 0;
		let last = 0;
		let navEl = null;
		let playEl = null;
		const state = (el) => {
			let entry = states.get(el);
			if (!entry) {
				entry = {
					x: { x: 0, v: 0 },
					y: { x: 0, v: 0 },
					press: { x: 0, v: 0 },
					hovered: false,
					pressed: false,
					w: Math.max(el.offsetWidth, 1),
					h: Math.max(el.offsetHeight, 1),
				};
				states.set(el, entry);
			}
			return entry;
		};
		function tick(now) {
			frame = 0;
			const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
			last = now;
			const on = enabled();
			const mul = glassPrefs().liquidSwell / 100;
			let moving = false;
			for (const [el, st] of [...states.entries()]) {
				const w = st.w;
				const h = st.h;
				const hover = on && st.hovered && el.isConnected ? 1 : 0;
				const pressable = w <= 80 && h <= 80;
				const a = stepSpring(st.x, hover, SWELL_SPRINGS.hoverX, dt);
				const b = stepSpring(st.y, hover, SWELL_SPRINGS.hoverY, dt);
				const c = stepSpring(st.press, on && st.pressed && pressable ? 1 : 0, SWELL_SPRINGS.press, dt);
				if (!a && !b && !c && !hover && !st.press.x) {
					el.style.scale = "";
					states.delete(el);
					continue;
				}
				const press = Math.min(0.04, 12 / w) * mul * st.press.x;
				const sx = 1 + Math.min(0.04, 12 / w) * mul * st.x.x + press;
				const sy = 1 + Math.min(0.04, 12 / h) * mul * st.y.x + press;
				el.style.scale = `${sx.toFixed(4)} ${sy.toFixed(4)}`;
				moving = true;
			}
			if (moving) frame = requestAnimationFrame(tick);
			else last = 0;
		}
		const kick = () => {
			if (!frame) frame = requestAnimationFrame(tick);
		};
		const surface = (target) => {
			if (!enabled()) return null;
			if (!navEl || !navEl.isConnected) navEl = document.getElementById("global-nav-bar");
			if (!playEl || !playEl.isConnected) playEl = document.querySelector(".Root__now-playing-bar");
			const lclShell = document.getElementById("lcl-os-shell");
			const lclStage = document.getElementById("lcl-theater-stage");
			if (!(navEl?.contains(target) || playEl?.contains(target) || lclShell?.contains(target) || lclStage?.contains(target))) return null;
			const el = target.closest?.(SWELL_SURFACES);
			return el && !el.matches(SWELL_SKIP) ? el : null;
		};
		document.addEventListener("pointerover", (event) => {
			if (root.dataset.lmPanels !== "liquid" && !states.size) return;
			if (!enabled() && !states.size) return;
			const el = surface(event.target);
			for (const [other, st] of states) if (other !== el) st.hovered = false;
			if (el) state(el).hovered = true;
			if (el || states.size) kick();
		}, true);
		document.addEventListener("pointerout", (event) => {
			if (event.relatedTarget || !states.size) return;
			for (const st of states.values()) st.hovered = st.pressed = false;
			kick();
		}, true);
		document.addEventListener("pointerdown", (event) => {
			if (root.dataset.lmPanels !== "liquid" && !states.size) return;
			if (!enabled() && !states.size) return;
			const el = surface(event.target);
			if (el) state(el).pressed = true;
			if (el || states.size) kick();
		}, true);
		const release = () => {
			if (!states.size) return;
			for (const st of states.values()) st.pressed = false;
			kick();
		};
		document.addEventListener("pointerup", release, true);
		document.addEventListener("pointercancel", release, true);
	}

	// The sliders' knobs (song progress, volume…), in Liquid Glass, are small pills of glass whose rim bends the track
	// under them; held, the knob opens into a wider, clearer lens on a spring, as in bilalgursen/liquid-glass's
	// RangeSlider (MIT; theirs is WebGL). user.css draws them; this adds the refraction and the motion of the one held.
	// Reduced motion: no opening.
	const SLIDER_SELECTOR = ".playback-progressbar-isInteractive [data-testid='progress-bar']";
	function startGlassKnobs() {
		const motion = matchMedia(MOTION_QUERY);
		let filter = null;
		let filterKey = "";
		const syncFilter = () => {
			const want = root.dataset.lmPanels === "liquid" && !activeEngineConfig().disableAllBlur;
			const amount = Math.round((0.5 * (glassPrefs().liquidRefract / 40)) * 100) / 100;
			const nextKey = want && amount > 0 ? String(amount) : "";
			if (nextKey && nextKey !== filterKey) {
				if (filter) filter.svg.remove();
				filter = refractionFilter(24, 16, 8, amount);
				filterKey = nextKey;
				if (filter) {
					document.body.append(filter.svg);
					root.style.setProperty("--lm-knob-optics", `url("#${filter.id}")`);
				}
			} else if (!nextKey && filter) {
				filter.svg.remove();
				root.style.removeProperty("--lm-knob-optics");
				filter = null;
				filterKey = "";
			}
		};
		root.addEventListener("lm-material-change", syncFilter);
		root.addEventListener("lm-optics-change", syncFilter);
		syncFilter();
		const open = { x: 0, v: 0 };
		let slider = null;
		let held = false;
		let frame = 0;
		let last = 0;
		function tick(now) {
			frame = 0;
			const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
			last = now;
			const mul = glassPrefs().liquidSwell / 100;
			const on = held && root.dataset.lmPanels === "liquid" && mul > 0 && !motion.matches;
			const moving = stepSpring(open, on ? 1 : 0, SWELL_SPRINGS.press, dt);
			const knob = slider?.querySelector(".progress-bar__slider");
			if (knob) {
				const p = Math.max(open.x, -0.12) * mul;
				knob.style.scale = open.x ? `${(1 + 0.6 * p).toFixed(4)} ${(1 + 0.5 * p).toFixed(4)}` : "";
				knob.style.setProperty("--lm-knob-open", Math.min(Math.max(open.x * mul, 0), 1).toFixed(3));
			}
			if (moving || held) frame = requestAnimationFrame(tick);
			else last = 0;
		}
		const kick = () => {
			if (!frame) frame = requestAnimationFrame(tick);
		};
		document.addEventListener("pointerdown", (event) => {
			if (root.dataset.lmPanels !== "liquid" || glassPrefs().liquidSwell <= 0 || motion.matches) return;
			const target = event.button === 0 ? event.target.closest?.(SLIDER_SELECTOR) : null;
			if (!target) return;
			// Another slider grabbed before the last one settled: that knob goes back to rest at once
			if (slider && slider !== target) {
				const knob = slider.querySelector(".progress-bar__slider");
				knob?.style.removeProperty("scale");
				knob?.style.removeProperty("--lm-knob-open");
				open.x = open.v = 0;
			}
			slider = target;
			held = true;
			kick();
		}, true);
		const release = () => {
			if (!held) return;
			held = false;
			kick();
		};
		document.addEventListener("pointerup", release, true);
		document.addEventListener("pointercancel", release, true);
	}

	// An optical layer on floating controls, never a filter on their foreground. The displacement map is
	// neutral in the centre and magnifies the backdrop along the rounded edge (liquidLensOffset). The body keeps
	// the mobile material's 3px frost; the rim stays sharp so the frost doesn't erase the lens.
	// Rebuild only on size changes; a bounded bitmap keeps a wide player inexpensive. Chromium supports SVG
	// backdrop filters.
	function startGlassOptics() {
		if (!CSS.supports("backdrop-filter", 'url("#lm-optics-probe")')) return;
		const selector = GLASS_SURFACES;
		const ns = "http://www.w3.org/2000/svg";
		const svg = document.createElementNS(ns, "svg");
		svg.id = "lm-glass-optics";
		svg.setAttribute("aria-hidden", "true");
		svg.setAttribute("width", "0");
		svg.setAttribute("height", "0");
		svg.style.cssText = "position:fixed;pointer-events:none;overflow:hidden";
		const defs = document.createElementNS(ns, "defs");
		svg.append(defs);
		const entries = new Map();
		const mapCache = new Map();
		let sharedCanvas = null;
		const solid = matchMedia(SOLID_SURFACES_QUERY);
		let serial = 0;
		let frame = 0;
		let observing = false;
		const create = (name, attributes) => {
			const node = document.createElementNS(ns, name);
			for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
			return node;
		};
		function getOrBuildOpticsMap(width, height, radius, refract, mapKey) {
			const cached = mapCache.get(mapKey);
			if (cached) {
				mapCache.delete(mapKey);
				mapCache.set(mapKey, cached);
				return cached;
			}
			sharedCanvas ??= document.createElement("canvas");
			const ratio = Math.min(1, 768 / width, 256 / height);
			sharedCanvas.width = Math.max(1, Math.round(width * ratio));
			sharedCanvas.height = Math.max(1, Math.round(height * ratio));
			const ctx = sharedCanvas.getContext("2d");
			if (!ctx) return null;
			const map = ctx.createImageData(sharedCanvas.width, sharedCanvas.height);
			// Pull up to liquidRefract% of the shape's half-height at the rim (default 40%)
			const strength = (Math.min(width, height) / 2) * (refract / 100);
			const count = sharedCanvas.width * sharedCanvas.height;
			const offsets = new Float32Array(count * 2);
			const masks = new Float32Array(count);
			let max = 0;
			if (refract > 0) {
				for (let y = 0; y < sharedCanvas.height; y++) {
					for (let x = 0; x < sharedCanvas.width; x++) {
						const n = y * sharedCanvas.width + x;
						const lens = liquidLensOffset((x + 0.5) * width / sharedCanvas.width, (y + 0.5) * height / sharedCanvas.height, width, height, radius, strength);
						offsets[n * 2] = lens.x;
						offsets[n * 2 + 1] = lens.y;
						masks[n] = Math.sqrt(lens.weight);
						max = Math.max(max, Math.abs(lens.x), Math.abs(lens.y));
					}
				}
			}
			// The map spends its 256 levels on the largest offset it actually holds
			const scale = refract > 0 ? Math.max(max * 2, 1) : 0;
			for (let n = 0; n < count; n++) {
				map.data[n * 4] = scale > 0 ? Math.round((offsets[n * 2] / scale + 0.5) * 255) : 128;
				map.data[n * 4 + 1] = scale > 0 ? Math.round((offsets[n * 2 + 1] / scale + 0.5) * 255) : 128;
				// The unused blue channel is the blend mask: clear refracted rim, frosted centre.
				map.data[n * 4 + 2] = refract > 0 ? Math.round(masks[n] * 255) : 0;
				map.data[n * 4 + 3] = 255;
			}
			ctx.putImageData(map, 0, 0);
			const result = { href: sharedCanvas.toDataURL(), scale };
			mapCache.set(mapKey, result);
			while (mapCache.size > 32) {
				mapCache.delete(mapCache.keys().next().value);
			}
			return result;
		}
		function update(el, entry, rect, borderRadius, refract, frost) {
			const { width, height } = rect;
			if (width < 1 || height < 1) return;
			const radius = Math.min(borderRadius || height / 2, width / 2, height / 2);
			const rw = Math.round(width);
			const rh = Math.round(height);
			const rr = Math.round(radius * 10) / 10;
			const mapKey = `${rw}:${rh}:${rr}:${refract}`;
			const boxKey = `${rw}:${rh}:${frost}:${refract}`;
			if (entry.key === mapKey && entry.boxKey === boxKey) return;
			if (entry.frost !== frost) {
				entry.frost = frost;
				entry.softBlur.setAttribute("stdDeviation", String(frost));
			}
			if (entry.boxKey !== boxKey) {
				entry.boxKey = boxKey;
				const margin = Math.ceil(Math.max(frost * 3, (Math.min(width, height) / 2) * (refract / 100) + 2));
				entry.filter.setAttribute("x", -margin);
				entry.filter.setAttribute("y", -margin);
				entry.filter.setAttribute("width", width + margin * 2);
				entry.filter.setAttribute("height", height + margin * 2);
			}
			if (entry.key === mapKey) return;
			entry.key = mapKey;
			const built = getOrBuildOpticsMap(width, height, radius, refract, mapKey);
			if (!built) return;
			entry.displacement.setAttribute("scale", built.scale);
			entry.image.setAttribute("width", width);
			entry.image.setAttribute("height", height);
			entry.image.setAttribute("href", built.href);
			el.style.setProperty("--lm-glass-optics", `url("#${entry.filter.id}")`);
		}
		const resize = new ResizeObserver(() => schedule());
		const OPTICS_IGNORE = "#main-view, .Root__main-view, .Root__nav-bar, .Root__right-sidebar, .lm-settings-shell, #lm-backdrop, #lm-glass-optics, [data-tippy-root], #context-menu, .os-scrollbar, generic-modal, .GenericModal__overlay";
		const isOpticsNodeRelevant = (node) => {
			if (!node || node.nodeType !== 1 || svg.contains(node)) return false;
			if (node.closest?.(OPTICS_IGNORE)) return false;
			if (node.closest?.("#global-nav-bar, .Root__now-playing-bar, #lcl-hud-top, #lcl-bottom-dock")) return true;
			return !!node.querySelector?.("#global-nav-bar, .Root__now-playing-bar, #lcl-hud-top, #lcl-bottom-dock");
		};
		let scopedOptics = false;
		const observer = new MutationObserver((records) => {
			if (root.dataset.lmPanels !== "liquid" && entries.size === 0) return;
			if (scopedOptics) {
				schedule();
				return;
			}
			for (let i = 0; i < records.length; i++) {
				const r = records[i];
				const t = r.target;
				if (t?.nodeType === 1 && t.closest?.(OPTICS_IGNORE)) continue;
				if (isOpticsNodeRelevant(t)) {
					schedule();
					return;
				}
				for (let j = 0; j < r.addedNodes.length; j++) {
					if (isOpticsNodeRelevant(r.addedNodes[j])) {
						schedule();
						return;
					}
				}
				for (let j = 0; j < r.removedNodes.length; j++) {
					const n = r.removedNodes[j];
					if (n?.nodeType === 1 && n.querySelector?.("#global-nav-bar, .Root__now-playing-bar")) {
						schedule();
						return;
					}
				}
			}
		});
		const wantSvg = () => root.dataset.lmPanels === "liquid" && !mqSolid.matches && !activeEngineConfig().disableAllBlur && glassPrefs().liquidRefract > 0;
		const syncObserver = () => {
			const want = wantSvg() && !document.hidden;
			if (want && !observing) {
				if (!svg.isConnected) document.body.append(svg);
				const navEl = document.getElementById("global-nav-bar");
				const playEl = document.querySelector(".Root__now-playing-bar");
				const lclTop = document.getElementById("lcl-hud-top");
				const lclDock = document.getElementById("lcl-bottom-dock");
				if (navEl && playEl && lclTop && lclDock) {
					scopedOptics = true;
					observer.observe(navEl, { childList: true, subtree: true });
					observer.observe(playEl, { childList: true, subtree: true });
					observer.observe(lclTop, { childList: true, subtree: true });
					observer.observe(lclDock, { childList: true, subtree: true });
				} else {
					scopedOptics = false;
					observer.observe(document.body, { childList: true, subtree: true });
				}
				observing = true;
			} else if (want && observing && !scopedOptics) {
				const navEl = document.getElementById("global-nav-bar");
				const playEl = document.querySelector(".Root__now-playing-bar");
				const lclTop = document.getElementById("lcl-hud-top");
				const lclDock = document.getElementById("lcl-bottom-dock");
				if (navEl && playEl && lclTop && lclDock) {
					scopedOptics = true;
					observer.disconnect();
					observer.observe(navEl, { childList: true, subtree: true });
					observer.observe(playEl, { childList: true, subtree: true });
					observer.observe(lclTop, { childList: true, subtree: true });
					observer.observe(lclDock, { childList: true, subtree: true });
				}
			} else if (!want && observing) {
				observer.disconnect();
				observing = false;
				scopedOptics = false;
			}
			if (!wantSvg()) {
				if (svg.isConnected) svg.remove();
			}
		};
		function refresh() {
			frame = 0;
			syncObserver();
			if (document.hidden) return;
			const activeSvg = wantSvg();
			for (const [el, entry] of entries) {
				if (!el.isConnected || !activeSvg) {
					resize.unobserve(el);
					entry.filter.remove();
					el.style.removeProperty("--lm-glass-optics");
					entries.delete(el);
				}
			}
			if (!activeSvg) return;
			const prefs = glassPrefs();
			const refract = prefs.liquidRefract;
			const frost = prefs.liquidFrost;
			const targets = [];
			for (const el of document.querySelectorAll(selector)) {
				// Custom app icons share their parent's material; do not create nested optical surfaces.
				if (el.matches(".main-globalNav-link-icon") && el.closest(".custom-navlinks-scrollable_container")) continue;
				targets.push({ el, rect: el.getBoundingClientRect(), borderRadius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0 });
			}
			for (let i = 0; i < targets.length; i++) {
				const { el, rect, borderRadius } = targets[i];
				if (!entries.has(el)) {
					const filter = create("filter", { id: `lm-lens-${++serial}`, x: 0, y: 0, width: 1, height: 1, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" });
					const image = create("feImage", { x: 0, y: 0, width: "100%", height: "100%", preserveAspectRatio: "none", result: "lens" });
					const softBlur = create("feGaussianBlur", { in: "SourceGraphic", stdDeviation: String(frost), result: "soft" });
					const displacement = create("feDisplacementMap", { in: "rimSource", in2: "lens", scale: "0", xChannelSelector: "R", yChannelSelector: "G", result: "refracted" });
					filter.append(
						image,
						softBlur,
						create("feGaussianBlur", { in: "SourceGraphic", stdDeviation: "0.6", result: "rimSource" }),
						displacement,
						create("feColorMatrix", { in: "lens", type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 1 0 0", result: "rimMask" }),
						create("feComposite", { in: "refracted", in2: "rimMask", operator: "in", result: "rim" }),
						create("feComposite", { in: "soft", in2: "rimMask", operator: "out", result: "body" }),
						create("feComposite", { in: "rim", in2: "body", operator: "arithmetic", k1: "0", k2: "1", k3: "1", k4: "0" }),
					);
					defs.append(filter);
					entries.set(el, { filter, image, softBlur, displacement, key: null, boxKey: null, frost: null });
					resize.observe(el);
				}
				const elFrost = el.closest?.("#lcl-hud-top") ? Math.round((prefs.liquidSidebarBlur * 0.45) * 10) / 10 : frost;
				update(el, entries.get(el), rect, borderRadius, refract, elFrost);
			}
		}
		let opticsTimer = 0;
		function schedule() {
			if (!frame) frame = requestAnimationFrame(() => safe(refresh));
		}
		function scheduleOptics() {
			// Instant update for Centre Frost (no bitmap rebuild); debounce Rim Refraction bitmap rebuilds while dragging
			const prefs = glassPrefs();
			const frost = prefs.liquidFrost;
			const ctrlFrost = Math.round((prefs.liquidSidebarBlur * 0.45) * 10) / 10;
			for (const [el, entry] of entries) {
				const elFrost = el.closest?.("#lcl-hud-top") ? ctrlFrost : frost;
				if (entry.frost !== elFrost) {
					entry.frost = elFrost;
					entry.softBlur.setAttribute("stdDeviation", String(elFrost));
				}
			}
			if (opticsTimer) clearTimeout(opticsTimer);
			opticsTimer = setTimeout(() => {
				opticsTimer = 0;
				schedule();
			}, 50);
		}
		root.addEventListener("lm-material-change", schedule);
		root.addEventListener("lm-optics-change", scheduleOptics);
		solid.addEventListener("change", schedule);
		document.addEventListener("visibilitychange", () => {
			syncObserver();
			if (!document.hidden && root.dataset.lmPanels === "liquid") schedule();
		});
		schedule();
	}

	// ================================================================== Canvas & Motion Artwork background
	// Fallback chain when Background = "Canvas":
	//   1. Spotify Canvas (VP9/WebM via MediaSource)
	//   2. Motion Artwork (album UPC → signed WebM via artworkapi.spicylyrics.org, as Spicy Lyrics does)
	//   3. Animated (Kawarp) fallback
	const CANVAS_MIME = 'video/webm; codecs="vp9"';
	const CANVAS_FADE_MS = 600;
	const HIDDEN_RELEASE_DELAY_MS = 5000; // release video decoders & WebGL FBOs after 5s minimized (Max Effect)
	const CANVAS_MANIFEST_URL = (fileId) => `https://spclient.wg.spotify.com/manifests/v9/json/sources/${fileId}/options/supports_drm`;
	const MOTION_ALBUM_METADATA_URL = (gid) => `https://spclient.wg.spotify.com/metadata/4/album/${gid}?market=from_token`;
	const MOTION_SIGN_URL = (upc) => `https://artworkapi.spicylyrics.org/client/enqueueRequest?path=gtin14/${upc}`;
	const MOTION_SIGNED_URL_CACHE_MAX = 64;
	const MOTION_META_CACHE_MAX = 200;
	const MOTION_MISS_TTL_MS = 30 * 60 * 1000;
	const MOTION_LOAD_TIMEOUT_MS = 10000;

	const canvasCache = new Map();
	let canvasCacheBytes = 0;
	const motionUpcCache = new Map();
	const motionSignedUrls = new Map();
	const motionMissUntil = new Map();
	const canvasState = {
		initialized: false,
		destroyed: false,
		request: 0,
		abort: null,
		wrap: null,
		videos: [null, null],
		objectUrls: [null, null],
		slot: 0,
		active: false,
		source: null, // "canvas" | "motion" | null
		covering: false,
		coverTimer: 0,
		clearTimer: 0,
		hiddenReleaseTimer: 0,
		activeErrorCleanup: null,
		focused: typeof document !== "undefined" && typeof document.hasFocus === "function" ? document.hasFocus() : true,
		onBattery: false,
		battery: null,
		onBatteryChange: null,
		deferredLoad: false,
		sidebarHooked: new WeakSet(),
		sidebarSyncHooked: new WeakSet(),
		sidebarSyncTimer: 0,
		sidebarSyncTarget: null,
		sidebarSyncLastSnapAt: 0,
		sidebarSyncDriftMs: null,
		spicyOpen: false,
		sidebarPaused: false,
		spicyObserver: null,
		spicyPageObserver: null,
		spicyPageEl: null,
		spicyTimer: 0,
		listeners: null,
		trackUri: null,
		loadedUri: null,
		loadedQuality: null,
		loadedUpc: null,
		fpsCanvas: null,
		fpsCtx: null,
		fpsRaf: 0,
		fpsTimer: 0,
		fpsLast: 0,
		defWarned: false,
		mseWarned: false,
		gqlWaitSpent: false,
		envError: null,
		batterySupport: "unknown",
		last: {
			source: "fallback",
			trackUri: null,
			found: false,
			fromCache: false,
			fileId: null,
			profile: null,
			segments: 0,
			bytes: 0,
			albumId: null,
			upc: null,
			motionFound: false,
			motionError: null,
			error: null,
		},
	};

	const canvasBlur = () => Math.round(activePerfPrefs().canvasBlur);
	const canvasDim = () => Math.round(activePerfPrefs().canvasDim * 100) / 100;

	function applyCanvasStyle() {
		const blur = canvasBlur();
		const dim = canvasDim();
		const cfg = activeEngineConfig();
		setRootPropIfChanged("--lm-canvas-blur", `${blur}px`);
		setRootPropIfChanged("--lm-canvas-blur-num", String(blur));
		setRootPropIfChanged("--lm-canvas-dim", String(dim));
		const downscale = cfg.canvasDownscaleBlur;
		const tier = blur <= 0 ? "sharp" : !downscale ? "full" : blur >= 30 ? "ultra" : blur >= 10 ? "high" : "mid";
		setRootDataIfChanged("lmCanvasTier", tier);
		setRootDataIfChanged("lmCanvasNofilter", blur <= 0 && cfg.canvasSaturation === 100 ? "1" : "0");
	}

	function setCanvasBlur(value) {
		const clamped = Math.round(Math.min(60, Math.max(0, Number(value) || 0)));
		setActivePerfPref("canvasBlur", clamped);
		applyCanvasStyle();
	}

	function setCanvasDim(value) {
		const clamped = Math.round(Math.min(0.85, Math.max(0, Number(value) || 0)) * 100) / 100;
		setActivePerfPref("canvasDim", clamped);
		applyCanvasStyle();
		if (isCanvasBackdropVisible()) safe(applyAccent);
	}

	function resetCanvasSettings() {
		setActivePerfPref("canvasBlur", profileDefault("canvasBlur"));
		setActivePerfPref("canvasDim", profileDefault("canvasDim"));
		applyCanvasStyle();
	}

	function createCanvasSettingsControls(el, onUpdate) {
		const node = el("div", "lm-canvas-controls");
		const makeSlider = (prefKey, label, min, max, step, getValue, format, onInput, hint) => {
			const row = el("div", "lm-canvas-slider");
			const head = el("span", "lm-canvas-slider-head");
			const title = el("span", "lm-canvas-slider-name lm-vivy-resettable", label);
			const readout = el("span", "lm-canvas-slider-value");
			head.append(title, readout);
			const input = el("input", "lm-canvas-range");
			input.type = "range";
			input.min = String(min);
			input.max = String(max);
			input.step = String(step);
			input.setAttribute("aria-label", `Canvas ${label}`);
			title.addEventListener("dblclick", () => {
				safe(() => onInput(profileDefault(prefKey)));
				onUpdate();
			});
			let canvasSliderRaf = 0;
			let pendingCanvasVal = null;
			input.addEventListener("input", () => {
				const v = Number(input.value);
				readout.textContent = format(v);
				pendingCanvasVal = v;
				if (!canvasSliderRaf) {
					canvasSliderRaf = requestAnimationFrame(() => {
						canvasSliderRaf = 0;
						if (pendingCanvasVal === null) return;
						const val = pendingCanvasVal;
						pendingCanvasVal = null;
						safe(() => onInput(val));
						onUpdate();
					});
				}
			});
			row.append(head, input);
			node.append(row);
			return () => {
				const v = getValue();
				const vStr = String(v);
				if (input.value !== vStr) input.value = vStr;
				const text = format(v);
				if (readout.textContent !== text) readout.textContent = text;
				const nextTitle = `${hint} Double-click to reset to ${format(profileDefault(prefKey))}.`;
				if (title.title !== nextTitle) title.title = nextTitle;
			};
		};
		const syncBlur = makeSlider("canvasBlur", "Blur", 0, 60, 1, canvasBlur, (v) => `${v}px`, setCanvasBlur, "Background Canvas video blur.");
		const syncDim = makeSlider("canvasDim", "Dim", 0, 0.85, 0.05, canvasDim, (v) => v.toFixed(2), setCanvasDim, "Background Canvas darkness.");
		return {
			node,
			sync: () => {
				node.hidden = backgroundMode() !== "canvas";
				syncBlur();
				syncDim();
			},
		};
	}

	function isCanvasBackdropVisible() {
		return (
			canvasState.active &&
			!canvasState.spicyOpen &&
			!canvasState.sidebarPaused &&
			!perfDisablesHeavyBg() &&
			backgroundMode() === "canvas" &&
			!matchMedia(MOTION_QUERY).matches &&
			!matchMedia(TRANSPARENCY_QUERY).matches
		);
	}

	function isCanvasCovering() {
		return isCanvasBackdropVisible() && canvasState.covering;
	}

	// Moving Canvas video can swing brighter (in dark mode) or darker (in light mode) than the album cover's average:
	// combine with a dim-adjusted estimate so GlassCanvas's adaptSurfaces() keeps secondary text legible.
	function canvasSurfaceArtwork(artwork, mode) {
		const dim = canvasDim();
		if (mode === "light") {
			const v = Math.max(80, Math.round(160 * (1 - dim * 0.45)));
			const est = { r: v, g: v, b: v };
			return relativeLuminance(est) < relativeLuminance(artwork) ? est : artwork;
		}
		const v = Math.min(255, Math.round((180 * (1 - dim)) / 0.55));
		const est = { r: v, g: v, b: v };
		return relativeLuminance(est) > relativeLuminance(artwork) ? est : artwork;
	}

	function ensureCanvasLayer() {
		const host = backdrop();
		if (canvasState.wrap?.isConnected && host.contains(canvasState.wrap)) return canvasState.wrap;
		for (const stale of host.querySelectorAll(".lm-backdrop-video-wrap")) stale.remove();
		const wrap = document.createElement("div");
		wrap.className = "lm-backdrop-video-wrap";
		wrap.setAttribute("aria-hidden", "true");
		canvasState.videos = [0, 1].map(() => {
			const video = document.createElement("video");
			video.className = "lm-backdrop-video";
			video.muted = true;
			video.loop = true;
			video.playsInline = true;
			video.preload = "auto";
			video.disablePictureInPicture = true;
			video.setAttribute("muted", "");
			video.setAttribute("loop", "");
			video.setAttribute("playsinline", "");
			video.setAttribute("aria-hidden", "true");
			video.addEventListener("pause", () => {
				if (canvasState.destroyed) return;
				if (video !== canvasState.videos[canvasState.slot]) return;
				if (!video.classList.contains("is-visible") || video.readyState < 2) return;
				if (!shouldPlayCanvasVideo()) return;
				const now = performance.now();
				if (now - (video._lmLastResumeAt || 0) < 250) return;
				video._lmLastResumeAt = now;
				video.play().catch(() => {});
			});
			video.addEventListener("playing", () => {
				if (video === canvasState.videos[canvasState.slot]) safe(() => windowControlsState.sample?.());
			});
			wrap.append(video);
			return video;
		});
		const dim = document.createElement("div");
		dim.className = "lm-backdrop-video-dim";
		wrap.append(dim);
		// Append after .lm-backdrop-canvas so .lm-backdrop-layer stays at children[0] and [1] for showBackdrop().
		host.append(wrap);
		canvasState.wrap = wrap;
		return wrap;
	}

	function releaseVideoSlot(index) {
		const video = canvasState.videos[index];
		if (video) {
			try {
				video.playbackRate = 1;
				video.pause();
				video.classList.remove("is-visible");
				video.removeAttribute("src");
				video.removeAttribute("crossorigin");
				video.load();
			} catch {}
		}
		if (canvasState.objectUrls[index]) {
			try {
				URL.revokeObjectURL(canvasState.objectUrls[index]);
			} catch {}
			canvasState.objectUrls[index] = null;
		}
	}

	function clearCanvasTimers() {
		if (canvasState.coverTimer) {
			clearTimeout(canvasState.coverTimer);
			canvasState.coverTimer = 0;
		}
		if (canvasState.clearTimer) {
			clearTimeout(canvasState.clearTimer);
			canvasState.clearTimer = 0;
		}
	}

	function syncSpicyPageObserver(page) {
		if (page === canvasState.spicyPageEl) return;
		canvasState.spicyPageObserver?.disconnect();
		canvasState.spicyPageObserver = null;
		canvasState.spicyPageEl = page || null;
		if (page) {
			canvasState.spicyPageObserver = new MutationObserver(() => safe(checkSpicyLyrics));
			canvasState.spicyPageObserver.observe(page, { attributes: true, attributeFilter: ["class", "style", "hidden"] });
		}
	}

	function isSpicyLyricsPageVisible(page) {
		try {
			if (!page || !page.isConnected || page.hidden) return false;
			const style = getComputedStyle(page);
			return style.display !== "none" && style.visibility !== "hidden" && parseFloat(style.opacity) !== 0;
		} catch {
			return false;
		}
	}

	function isSpicyPageInSidebar(page) {
		if (!page) return false;
		try {
			if (page.closest?.(".Root__right-sidebar, .NowPlayingView, [data-npv-root], [data-testid='NPV_Panel_OpenDiv'], aside")) return true;
			if (/\b(sidebar|compact|npv)\b/i.test(page.className || "")) return true;
			if (!document.fullscreenElement && window.innerWidth > 0) {
				const rect = page.getBoundingClientRect?.();
				if (rect && rect.width > 0 && rect.width < window.innerWidth * 0.55) return true;
			}
		} catch {}
		return false;
	}

	function isSpicyLyricsOpen() {
		try {
			const page = document.getElementById("SpicyLyricsPage");
			syncSpicyPageObserver(page?.isConnected ? page : null);
			const path = Spicetify.Platform?.History?.location?.pathname || location.pathname || "";
			if (/^\/spicylyrics(?:\/|$)/i.test(path)) return true;
			if (!isSpicyLyricsPageVisible(page)) return false;
			return !isSpicyPageInSidebar(page);
		} catch {
			return false;
		}
	}

	function hasActiveSidebarVideo() {
		try {
			const page = document.getElementById("SpicyLyricsPage");
			if (isSpicyLyricsPageVisible(page) && isSpicyPageInSidebar(page)) return true;
			if (shouldSuppressSidebarCanvas()) return false;
			const sidebar = document.querySelector(".Root__right-sidebar");
			if (!sidebar || !sidebar.isConnected) return false;
			const sRect = sidebar.getBoundingClientRect?.();
			if (sRect && (sRect.width < 40 || sRect.height < 40)) return false;
			const videos = sidebar.querySelectorAll("video");
			for (let i = 0; i < videos.length; i++) {
				const v = videos[i];
				const st = getComputedStyle(v);
				if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) === 0) continue;
				const r = v.getBoundingClientRect?.();
				if (r && r.width > 10 && r.height > 10) return true;
			}
		} catch {}
		return false;
	}

	function isBgPausedBySidebar() {
		if (activeEngineConfig().keepBgWithSidebar) return false;
		return hasActiveSidebarVideo();
	}

	function checkSpicyLyrics() {
		const open = isSpicyLyricsOpen();
		const sidebarPaused = !open && isBgPausedBySidebar();
		if (open === canvasState.spicyOpen && sidebarPaused === canvasState.sidebarPaused) return;
		const wasHidden = canvasState.spicyOpen || canvasState.sidebarPaused;
		canvasState.spicyOpen = open;
		canvasState.sidebarPaused = sidebarPaused;
		const nowHidden = open || sidebarPaused;
		backdrop().classList.toggle("lm-canvas-spicy-hidden", nowHidden);
		if (nowHidden && !wasHidden) safe(ensureFallbackBackdrop);
		syncCanvasPlayback();
		safe(syncVisualizer);
		safe(applyAccent);
		if (!nowHidden && backgroundMode() === "canvas" && !perfDisablesHeavyBg() && !matchMedia(MOTION_QUERY).matches && !matchMedia(TRANSPARENCY_QUERY).matches) {
			const item = currentItem();
			const uri = item?.uri || null;
			if (uri && uri !== canvasState.loadedUri) safe(() => loadCanvasForItem(item));
		}
	}

	function shouldSuppressSidebarCanvas() {
		return (
			activeEngineConfig().suppressSidebarCanvas &&
			backgroundMode() === "canvas" &&
			!canvasState.spicyOpen &&
			!canvasState.sidebarPaused &&
			!perfDisablesHeavyBg() &&
			!matchMedia(MOTION_QUERY).matches &&
			!matchMedia(TRANSPARENCY_QUERY).matches
		);
	}

	const SIDEBAR_SYNC_INTERVAL_MS = 500;
	const SIDEBAR_SYNC_DEADBAND_S = 0.035;
	const SIDEBAR_SYNC_SNAP_S = 0.25;
	const SIDEBAR_SYNC_FORCE_SNAP_S = 0.08;
	const SIDEBAR_SYNC_SNAP_COOLDOWN_MS = 900;
	const SIDEBAR_SYNC_FORCE_COOLDOWN_MS = 150;

	function collectSidebarVideos() {
		const out = [];
		const addFrom = (container) => {
			if (!container || !container.isConnected) return;
			const videos = container.querySelectorAll("video");
			for (let i = 0; i < videos.length; i++) {
				const v = videos[i];
				if (!v || v.closest?.("#lm-backdrop") || out.includes(v)) continue;
				out.push(v);
			}
		};
		addFrom(document.querySelector(".Root__right-sidebar"));
		const spicyPage = document.getElementById("SpicyLyricsPage");
		if (spicyPage && isSpicyLyricsPageVisible(spicyPage) && isSpicyPageInSidebar(spicyPage)) {
			addFrom(spicyPage);
		}
		return out;
	}

	function isSidebarVideoVisible(v) {
		try {
			if (!v || !v.isConnected) return false;
			const st = getComputedStyle(v);
			if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) <= 0.05) return false;
			const r = v.getBoundingClientRect?.();
			return !!(r && r.width > 10 && r.height > 10);
		} catch {
			return false;
		}
	}

	function areVideoDurationsCompatible(bgDur, sbDur) {
		if (!Number.isFinite(bgDur) || bgDur <= 0.5 || !Number.isFinite(sbDur) || sbDur <= 0.5) return false;
		return Math.abs(bgDur - sbDur) <= Math.max(0.35, Math.min(bgDur, sbDur) * 0.06);
	}

	function isVideoTimeSeekable(video, target) {
		if (!video || !Number.isFinite(target) || target < 0) return false;
		try {
			const ranges = video.seekable;
			if (ranges && typeof ranges.length === "number") {
				if (ranges.length === 0) return false;
				for (let i = 0; i < ranges.length; i++) {
					if (target >= ranges.start(i) - 0.02 && target <= ranges.end(i) + 0.02) return true;
				}
				return false;
			}
		} catch {}
		return Number.isFinite(video.duration) && target <= video.duration;
	}

	function computeCircularVideoDrift(bgTime, sbTime, bgDur, sbDur) {
		const period = Math.min(bgDur, sbDur);
		const bgPos = ((bgTime % period) + period) % period;
		const sbPos = ((sbTime % period) + period) % period;
		let diff = sbPos - bgPos;
		if (diff > period / 2) diff -= period;
		if (diff < -period / 2) diff += period;
		return diff;
	}

	function findSyncableSidebarVideo(bgVideo) {
		if (!bgVideo || bgVideo.readyState < 2 || !Number.isFinite(bgVideo.duration) || bgVideo.duration <= 0.5) return null;
		const cached = canvasState.sidebarSyncTarget;
		if (
			cached &&
			!cached.paused &&
			!cached.ended &&
			cached.readyState >= 2 &&
			isSidebarVideoVisible(cached) &&
			areVideoDurationsCompatible(bgVideo.duration, cached.duration) &&
			!cached.closest?.('[data-testid*="music-video"], [data-testid*="related-music-video"]')
		) {
			return cached;
		}
		const videos = collectSidebarVideos();
		const bgSrc = bgVideo.currentSrc || bgVideo.src || "";
		let best = null;
		let bestScore = -Infinity;
		for (let i = 0; i < videos.length; i++) {
			const v = videos[i];
			if (v.paused || v.ended || v.readyState < 2) continue;
			if (!isSidebarVideoVisible(v)) continue;
			if (!areVideoDurationsCompatible(bgVideo.duration, v.duration)) continue;
			if (v.closest?.('[data-testid*="music-video"], [data-testid*="related-music-video"]')) continue;
			const vSrc = v.currentSrc || v.src || "";
			const srcMatch = bgSrc && vSrc && !bgSrc.startsWith("blob:") && !vSrc.startsWith("blob:") && bgSrc === vSrc ? 1 : 0;
			const durDiff = Math.abs(bgVideo.duration - v.duration);
			const r = v.getBoundingClientRect?.();
			const area = r ? r.width * r.height : 0;
			const score = srcMatch * 1e6 - durDiff * 1e4 + Math.min(area, 5e5) * 0.001;
			if (score > bestScore) {
				bestScore = score;
				best = v;
			}
		}
		return best;
	}

	function resetBgPlaybackRate() {
		for (let i = 0; i < canvasState.videos.length; i++) {
			const v = canvasState.videos[i];
			if (v && v.playbackRate !== 1) {
				try {
					v.playbackRate = 1;
				} catch {}
			}
		}
	}

	function stopSidebarVideoSync() {
		if (canvasState.sidebarSyncTimer) {
			clearTimeout(canvasState.sidebarSyncTimer);
			canvasState.sidebarSyncTimer = 0;
		}
		canvasState.sidebarSyncTarget = null;
		canvasState.sidebarSyncDriftMs = null;
		resetBgPlaybackRate();
	}

	function syncBgVideoToSidebar(forceSnap = false) {
		if (canvasState.destroyed || !shouldPlayCanvasVideo() || shouldSuppressSidebarCanvas()) {
			stopSidebarVideoSync();
			return false;
		}
		const bgVideo = canvasState.videos[canvasState.slot];
		if (!bgVideo || bgVideo.paused || bgVideo.readyState < 2 || !Number.isFinite(bgVideo.duration) || bgVideo.duration <= 0.5) {
			stopSidebarVideoSync();
			return false;
		}
		const sbVideo = findSyncableSidebarVideo(bgVideo);
		if (!sbVideo) {
			stopSidebarVideoSync();
			return false;
		}
		canvasState.sidebarSyncTarget = sbVideo;
		const diff = computeCircularVideoDrift(bgVideo.currentTime, sbVideo.currentTime, bgVideo.duration, sbVideo.duration);
		canvasState.sidebarSyncDriftMs = Math.round(diff * 1000);
		if (bgVideo.seeking) return true;
		const absDiff = Math.abs(diff);
		const snapThreshold = forceSnap ? SIDEBAR_SYNC_FORCE_SNAP_S : SIDEBAR_SYNC_SNAP_S;
		if (absDiff > snapThreshold) {
			const now = performance.now();
			const cooldown = forceSnap ? SIDEBAR_SYNC_FORCE_COOLDOWN_MS : SIDEBAR_SYNC_SNAP_COOLDOWN_MS;
			if (now - canvasState.sidebarSyncLastSnapAt >= cooldown) {
				const rawTarget = ((sbVideo.currentTime % bgVideo.duration) + bgVideo.duration) % bgVideo.duration;
				const target = Math.max(0, Math.min(bgVideo.duration - 0.04, rawTarget));
				if (isVideoTimeSeekable(bgVideo, target)) {
					try {
						bgVideo.playbackRate = 1;
						bgVideo.currentTime = target;
						canvasState.sidebarSyncLastSnapAt = now;
						canvasState.sidebarSyncDriftMs = 0;
					} catch {}
				}
			}
			return true;
		}
		if (absDiff > SIDEBAR_SYNC_DEADBAND_S) {
			const rate = Math.max(0.92, Math.min(1.08, 1 + diff * 0.65));
			if (Math.abs(bgVideo.playbackRate - rate) >= 0.005) {
				try {
					bgVideo.playbackRate = rate;
				} catch {}
			}
			return true;
		}
		if (bgVideo.playbackRate !== 1) {
			try {
				bgVideo.playbackRate = 1;
			} catch {}
		}
		return true;
	}

	function syncSidebarVideoLoop(forceSnap = false) {
		const synced = syncBgVideoToSidebar(forceSnap);
		if (!synced) {
			stopSidebarVideoSync();
			return;
		}
		if (!canvasState.sidebarSyncTimer) {
			canvasState.sidebarSyncTimer = setTimeout(() => {
				canvasState.sidebarSyncTimer = 0;
				safe(() => syncSidebarVideoLoop(false));
			}, SIDEBAR_SYNC_INTERVAL_MS);
		}
	}

	// Avoid decoding a second copy of the Canvas video inside Spotify's Right Sidebar (Now Playing panel)
	// while the full-window Canvas background is active. Pausing keeps frame 0/poster intact with 0% CPU decode.
	function syncSidebarCanvasVideos() {
		const suppress = shouldSuppressSidebarCanvas();
		const sVal = suppress ? "1" : "0";
		setRootDataIfChanged("lmSuppressSidebarCanvas", sVal);
		const allSidebarVideos = collectSidebarVideos();
		for (let i = 0; i < allSidebarVideos.length; i++) {
			const v = allSidebarVideos[i];
			if (!canvasState.sidebarSyncHooked.has(v)) {
				canvasState.sidebarSyncHooked.add(v);
				const onSbReadyOrSeek = () => {
					if (!canvasState.destroyed && !shouldSuppressSidebarCanvas()) safe(() => syncSidebarVideoLoop(true));
				};
				const onSbPauseOrEmpty = () => {
					if (canvasState.sidebarSyncTarget === v) safe(() => syncSidebarVideoLoop(false));
				};
				v.addEventListener("playing", onSbReadyOrSeek);
				v.addEventListener("loadeddata", onSbReadyOrSeek);
				v.addEventListener("seeked", onSbReadyOrSeek);
				v.addEventListener("pause", onSbPauseOrEmpty);
				v.addEventListener("emptied", onSbPauseOrEmpty);
			}
			if (!v.closest("#SpicyLyricsPage") && v.closest(".Root__right-sidebar")) {
				if (!canvasState.sidebarHooked.has(v)) {
					canvasState.sidebarHooked.add(v);
					v.addEventListener("play", () => {
						if (shouldSuppressSidebarCanvas()) {
							try {
								v.pause();
							} catch {}
						}
					});
				}
				if (suppress) {
					if (!v.paused) {
						try {
							v.pause();
						} catch {}
					}
				} else if (v.paused && Spicetify.Player.isPlaying?.() && !document.hidden) {
					v.play().catch(() => {});
				}
			}
		}
		if (suppress || !shouldPlayCanvasVideo() || allSidebarVideos.length === 0) {
			stopSidebarVideoSync();
		} else {
			syncSidebarVideoLoop(false);
		}
	}

	function shouldPlayCanvasVideo() {
		return (
			isCanvasBackdropVisible() &&
			!document.hidden &&
			isEffectivelyFocused() &&
			!perfFreezesMotion() &&
			(!activeEngineConfig().pauseOnTrackPause || !!Spicetify.Player.isPlaying?.())
		);
	}

	function resolveCanvasTargetWidth() {
		const q = activeEngineConfig().canvasQuality;
		if (q === "max") return Infinity;
		if (q === "1080") return 1080;
		if (q === "720") return 720;
		if (q === "480") return 480;
		if (q === "360") return 360;
		return canvasBlur() >= 10 ? 480 : Infinity;
	}
	function canvasQualityTag() {
		const w = resolveCanvasTargetWidth();
		return w === Infinity ? "max" : String(w);
	}

	function stopCanvasFpsLoop() {
		if (canvasState.fpsRaf) {
			cancelAnimationFrame(canvasState.fpsRaf);
			canvasState.fpsRaf = 0;
		}
		if (canvasState.fpsTimer) {
			clearTimeout(canvasState.fpsTimer);
			canvasState.fpsTimer = 0;
		}
		canvasState.fpsLast = 0;
		canvasState.wrap?.classList.remove("lm-video-fps-capped");
		if (canvasState.fpsCanvas) {
			canvasState.fpsCanvas.width = 0;
			canvasState.fpsCanvas.height = 0;
			canvasState.fpsCanvas.remove();
			canvasState.fpsCanvas = null;
			canvasState.fpsCtx = null;
		}
	}

	function syncCanvasFpsLoop() {
		const capFps = Math.max(0, Math.min(60, Math.round(activeEngineConfig().canvasFps || 0)));
		const activeVideo = canvasState.videos[canvasState.slot];
		const wantCap = capFps > 0 && shouldPlayCanvasVideo() && !!activeVideo && activeVideo.readyState >= 2;
		if (!wantCap) {
			stopCanvasFpsLoop();
			return;
		}
		const wrap = ensureCanvasLayer();
		if (!canvasState.fpsCanvas || !canvasState.fpsCanvas.isConnected) {
			const c = document.createElement("canvas");
			c.className = "lm-backdrop-video-fps";
			c.setAttribute("aria-hidden", "true");
			const dimEl = wrap.querySelector(".lm-backdrop-video-dim");
			if (dimEl) wrap.insertBefore(c, dimEl);
			else wrap.append(c);
			canvasState.fpsCanvas = c;
			canvasState.fpsCtx = c.getContext("2d", { alpha: false });
		}
		if (!canvasState.fpsCtx) {
			stopCanvasFpsLoop();
			return;
		}
		wrap.classList.add("lm-video-fps-capped");
		const drawFrame = () => {
			const v = canvasState.videos[canvasState.slot];
			const c = canvasState.fpsCanvas;
			const ctx = canvasState.fpsCtx;
			if (!v || !c || !ctx || v.readyState < 2 || !v.videoWidth || !v.videoHeight) return;
			const blur = canvasBlur();
			const downscale = activeEngineConfig().canvasDownscaleBlur;
			const maxW = !downscale || blur < 10 ? v.videoWidth : blur >= 30 ? 240 : 360;
			const targetW = Math.min(v.videoWidth, maxW);
			const targetH = Math.max(1, Math.round((v.videoHeight / v.videoWidth) * targetW));
			if (c.width !== targetW || c.height !== targetH) {
				c.width = targetW;
				c.height = targetH;
			}
			try {
				ctx.drawImage(v, 0, 0, targetW, targetH);
			} catch {
				stopCanvasFpsLoop();
			}
		};
		const scheduleNextStep = (fps) => {
			if (canvasState.fpsRaf || canvasState.fpsTimer) return;
			if (fps >= 55) {
				canvasState.fpsRaf = requestAnimationFrame(step);
				return;
			}
			const wait = Math.max(4, Math.floor(1000 / fps - 4));
			canvasState.fpsTimer = setTimeout(() => {
				canvasState.fpsTimer = 0;
				const curFps = Math.max(0, Math.min(60, Math.round(activeEngineConfig().canvasFps || 0)));
				if (curFps <= 0 || !shouldPlayCanvasVideo()) {
					stopCanvasFpsLoop();
					return;
				}
				canvasState.fpsRaf = requestAnimationFrame(step);
			}, wait);
		};
		const step = (now) => {
			canvasState.fpsRaf = 0;
			const fps = Math.max(0, Math.min(60, Math.round(activeEngineConfig().canvasFps || 0)));
			if (fps <= 0 || !shouldPlayCanvasVideo()) {
				stopCanvasFpsLoop();
				return;
			}
			if (fps >= 55 && now - canvasState.fpsLast < 1000 / fps - 2) {
				canvasState.fpsRaf = requestAnimationFrame(step);
				return;
			}
			canvasState.fpsLast = now;
			drawFrame();
			scheduleNextStep(fps);
		};
		drawFrame();
		scheduleNextStep(capFps);
	}

	function syncCanvasPlayback() {
		const host = backdrop();
		const visible = isCanvasBackdropVisible();
		host.classList.toggle("lm-canvas-active", visible);
		host.classList.toggle("lm-canvas-spicy-hidden", canvasState.spicyOpen || canvasState.sidebarPaused);
		safe(() => windowControlsState.sample?.());
		const play = shouldPlayCanvasVideo();
		const activeVideo = canvasState.videos[canvasState.slot];
		const inactiveVideo = canvasState.videos[1 - canvasState.slot];
		if (activeVideo) {
			if (play && activeVideo.readyState >= 2) {
				activeVideo.play().catch(() => {});
			} else {
				try {
					activeVideo.pause();
				} catch {}
			}
		}
		if (inactiveVideo && !inactiveVideo.classList.contains("is-visible")) {
			try {
				inactiveVideo.pause();
			} catch {}
		}
		syncCanvasFpsLoop();
		syncSidebarCanvasVideos();
		if (play && activeVideo?.readyState >= 2) safe(() => syncBgVideoToSidebar(true));
		syncAnimation();
	}

	function deactivateCanvas(immediate = false) {
		canvasState.request++;
		canvasState.abort?.abort();
		canvasState.abort = null;
		canvasState.activeErrorCleanup?.();
		canvasState.activeErrorCleanup = null;
		clearCanvasTimers();
		const wasActive = canvasState.active;
		canvasState.active = false;
		canvasState.spicyOpen = false;
		canvasState.sidebarPaused = false;
		canvasState.source = null;
		canvasState.covering = false;
		canvasState.loadedUri = null;
		canvasState.loadedQuality = null;
		canvasState.loadedUpc = null;
		stopCanvasFpsLoop();
		stopSidebarVideoSync();
		ensureFallbackBackdrop();
		backdrop().classList.remove("lm-canvas-active");
		if (wasActive) safe(applyAccent);
		syncAnimation();
		refreshSettingsMenu();
		if (immediate) {
			releaseVideoSlot(0);
			releaseVideoSlot(1);
		} else {
			canvasState.clearTimer = setTimeout(() => {
				canvasState.clearTimer = 0;
				if (!canvasState.active) {
					releaseVideoSlot(0);
					releaseVideoSlot(1);
				}
			}, (activeEngineConfig().canvasFadeMs ?? CANVAS_FADE_MS) + 80);
		}
	}

	async function canvasGraphqlReady(timeoutMs = 5000) {
		for (let waited = 0; ; waited += 100) {
			const gql = Spicetify.GraphQL;
			if (gql?.Request && gql.Definitions?.canvas) return gql;
			if (canvasState.gqlWaitSpent || waited >= timeoutMs) {
				canvasState.gqlWaitSpent = true;
				if (gql?.Request && !gql.Definitions?.canvas && !canvasState.defWarned) {
					canvasState.defWarned = true;
					warn("Spicetify.GraphQL.Definitions.canvas is not available on this Spotify version; falling back to Animated background");
				}
				return null;
			}
			await new Promise((resolve) => setTimeout(resolve, 100));
		}
	}

	async function getSpotifyAccessToken() {
		try {
			const direct = Spicetify.Platform?.Session?.accessToken;
			if (typeof direct === "string" && direct) return direct;
			if (typeof Spicetify.Platform?.AuthorizationAPI?.getState === "function") {
				const auth = await Spicetify.Platform.AuthorizationAPI.getState();
				if (typeof auth?.token?.accessToken === "string" && auth.token.accessToken) return auth.token.accessToken;
			}
		} catch {}
		return null;
	}

	function getCachedCanvas(uri) {
		if (!canvasCache.has(uri)) return null;
		const entry = canvasCache.get(uri);
		canvasCache.delete(uri);
		canvasCache.set(uri, entry);
		return entry;
	}

	function trimCanvasCache() {
		const { max, bytes } = perfCanvasCacheLimits();
		if (max <= 0) {
			canvasCache.clear();
			canvasCacheBytes = 0;
			motionUpcCache.clear();
			motionSignedUrls.clear();
			motionMissUntil.clear();
			return;
		}
		while (canvasCache.size > max || (canvasCache.size > 1 && canvasCacheBytes > bytes)) {
			const oldest = canvasCache.keys().next().value;
			canvasCacheBytes -= canvasCache.get(oldest)?.totalBytes || 0;
			canvasCache.delete(oldest);
		}
	}

	function putCachedCanvas(uri, entry) {
		const { max } = perfCanvasCacheLimits();
		if (max <= 0) return;
		if (canvasCache.has(uri)) {
			canvasCacheBytes -= canvasCache.get(uri).totalBytes || 0;
			canvasCache.delete(uri);
		}
		canvasCache.set(uri, entry);
		canvasCacheBytes += entry.totalBytes || 0;
		trimCanvasCache();
	}

	function summarizeProfile(profile) {
		if (!profile) return null;
		return {
			id: profile.id ?? profile.profile_id ?? null,
			width: profile.video_width ?? profile.width ?? null,
			height: profile.video_height ?? profile.height ?? null,
			codec: profile.video_codec ?? null,
			fileType: profile.file_type ?? null,
			bitrate: profile.video_bitrate ?? profile.bitrate ?? null,
		};
	}

	async function fetchCanvasBuffers(uri, signal) {
		const targetWidth = resolveCanvasTargetWidth();
		const qualityTag = targetWidth === Infinity ? "max" : String(targetWidth);
		const cacheKey = `${uri}@${qualityTag}`;
		const cached = getCachedCanvas(cacheKey);
		if (cached) return { ...cached, found: true, fromCache: true };

		const gql = await canvasGraphqlReady();
		if (signal.aborted) return null;
		if (!gql) {
			canvasState.envError = "gql-unavailable";
			if (backgroundMode() === "canvas") {
				notifyUser("canvas-gql", "Spotify Canvas API isn't available on this Spotify/Spicetify version. Falling back to Fluid.", true, 6500);
			}
			refreshSettingsMenu();
			return { found: false, error: "Spicetify.GraphQL.Definitions.canvas unavailable" };
		}

		let gqlRes;
		try {
			gqlRes = await gql.Request(gql.Definitions.canvas, { trackUri: uri });
		} catch (e) {
			return { found: false, error: `Canvas GraphQL request failed: ${e?.message || e}` };
		}
		if (signal.aborted) return null;

		const canvas = gqlRes?.data?.trackUnion?.canvas;
		if (!canvas || typeof canvas.type !== "string" || !canvas.type.includes("VIDEO") || !isValidCanvasFileId(canvas.fileId)) {
			canvasState.envError = null;
			return { found: false, error: null };
		}

		let token = await getSpotifyAccessToken();
		if (signal.aborted) return null;
		if (!token) {
			canvasState.envError = "no-token";
			return { found: false, fileId: canvas.fileId, error: "No Spotify access token available" };
		}

		let manifest;
		try {
			const sendManifest = (tok) => fetch(CANVAS_MANIFEST_URL(canvas.fileId), {
				headers: { authorization: `Bearer ${tok}` },
				signal,
			});
			let res = await sendManifest(token);
			if (res.status === 401 && typeof Spicetify.Platform?.AuthorizationAPI?.getState === "function") {
				const auth = await Spicetify.Platform.AuthorizationAPI.getState();
				const freshToken = auth?.token?.accessToken;
				if (freshToken && freshToken !== token) {
					token = freshToken;
					res = await sendManifest(token);
				}
			}
			if (!res.ok) return { found: false, fileId: canvas.fileId, error: `Manifest HTTP ${res.status}` };
			manifest = await res.json();
		} catch (e) {
			if (signal.aborted) return null;
			return { found: false, fileId: canvas.fileId, error: `Manifest fetch failed: ${e?.message || e}` };
		}
		if (signal.aborted) return null;
		canvasState.envError = null;

		const built = buildCanvasSegmentUrls(manifest, targetWidth);
		if (built.error) return { found: false, fileId: canvas.fileId, error: built.error };

		const urls = [built.initUrl, ...built.segmentUrls];
		for (const url of urls) {
			if (!CANVAS_CDN_URL_RE.test(url)) return { found: false, fileId: canvas.fileId, profile: built.profile, error: "Disallowed CDN URL" };
		}
		let buffers;
		let totalBytes = 0;
		try {
			buffers = await Promise.all(
				urls.map(async (url) => {
					const res = await fetch(url, { signal });
					if (!res.ok) throw new Error(`Segment HTTP ${res.status}`);
					const declared = Number(res.headers.get("content-length"));
					if (Number.isFinite(declared) && declared > CANVAS_MAX_BYTES) throw new Error("Canvas exceeds 10 MB cap");
					const buf = await res.arrayBuffer();
					totalBytes += buf.byteLength;
					if (totalBytes > CANVAS_MAX_BYTES) throw new Error("Canvas exceeds 10 MB cap");
					return buf;
				}),
			);
		} catch (e) {
			if (signal.aborted) return null;
			return { found: false, fileId: canvas.fileId, profile: built.profile, error: e?.message || `Segment fetch failed: ${e}` };
		}

		const entry = { fileId: canvas.fileId, profile: built.profile, qualityTag, buffers, totalBytes };
		putCachedCanvas(cacheKey, entry);
		return { ...entry, found: true, fromCache: false };
	}

	function attachBuffersToVideo(video, slotIndex, buffers, req, signal) {
		return new Promise((resolve, reject) => {
			if (typeof MediaSource === "undefined" || !MediaSource.isTypeSupported(CANVAS_MIME)) {
				canvasState.envError = "mse-unsupported";
				if (!canvasState.mseWarned) {
					canvasState.mseWarned = true;
					notifyUser("canvas-mse", "WebM/VP9 video playback isn't supported on this system. Falling back to Fluid.", true, 6500);
				}
				refreshSettingsMenu();
				return reject(new Error(`MediaSource unsupported (${CANVAS_MIME})`));
			}
			releaseVideoSlot(slotIndex);
			const ms = new MediaSource();
			const url = URL.createObjectURL(ms);
			canvasState.objectUrls[slotIndex] = url;

			let settled = false;
			let readyTimeout = 0;
			const cleanup = () => {
				if (readyTimeout) {
					clearTimeout(readyTimeout);
					readyTimeout = 0;
				}
				video.removeEventListener("error", onVideoError);
				video.removeEventListener("loadeddata", onReady);
				video.removeEventListener("canplay", onReady);
				ms.removeEventListener("sourceopen", onSourceOpen);
				signal?.removeEventListener("abort", onSignalAbort);
			};
			const fail = (err) => {
				if (settled) return;
				settled = true;
				cleanup();
				reject(err instanceof Error ? err : new Error(String(err)));
			};
			const finishReady = () => {
				if (settled) return;
				settled = true;
				cleanup();
				resolve();
			};
			const stale = () => req !== canvasState.request || canvasState.destroyed || !!signal?.aborted;

			const onVideoError = () => fail(new Error(`Video decode error (${video.error?.code || "unknown"})`));
			const onSignalAbort = () => fail(new Error("aborted"));
			const onReady = () => finishReady();

			const onSourceOpen = async () => {
				if (stale()) return fail(new Error("aborted"));
				let sb;
				try {
					sb = ms.addSourceBuffer(CANVAS_MIME);
					sb.mode = "sequence";
				} catch (e) {
					return fail(e);
				}
				try {
					for (const buf of buffers) {
						if (stale() || ms.readyState !== "open") return fail(new Error("aborted"));
						await new Promise((res, rej) => {
							const done = () => {
								sb.removeEventListener("updateend", done);
								sb.removeEventListener("error", onErr);
								sb.removeEventListener("abort", onAbort);
								signal?.removeEventListener("abort", onAbort);
								res();
							};
							const onErr = () => {
								sb.removeEventListener("updateend", done);
								sb.removeEventListener("error", onErr);
								sb.removeEventListener("abort", onAbort);
								signal?.removeEventListener("abort", onAbort);
								rej(new Error("SourceBuffer append error"));
							};
							const onAbort = () => {
								sb.removeEventListener("updateend", done);
								sb.removeEventListener("error", onErr);
								sb.removeEventListener("abort", onAbort);
								signal?.removeEventListener("abort", onAbort);
								rej(new Error("SourceBuffer append aborted"));
							};
							sb.addEventListener("updateend", done, { once: true });
							sb.addEventListener("error", onErr, { once: true });
							sb.addEventListener("abort", onAbort, { once: true });
							signal?.addEventListener("abort", onAbort, { once: true });
							sb.appendBuffer(new Uint8Array(buf));
						});
					}
					if (stale()) return fail(new Error("aborted"));
					if (ms.readyState === "open") ms.endOfStream();
				} catch (e) {
					return fail(e);
				}

				if (video.readyState >= 2) return finishReady();
				readyTimeout = setTimeout(() => fail(new Error("Timed out waiting for Canvas first frame")), 5000);
				video.addEventListener("loadeddata", onReady, { once: true });
				video.addEventListener("canplay", onReady, { once: true });
			};

			if (stale()) return fail(new Error("aborted"));
			video.addEventListener("error", onVideoError, { once: true });
			ms.addEventListener("sourceopen", onSourceOpen, { once: true });
			signal?.addEventListener("abort", onSignalAbort, { once: true });

			video.src = url;
			try {
				video.load();
			} catch {}
		});
	}

	// ---- Motion Artwork helpers (album UPC → signed WebM URL)
	function isMotionMissed(upc) {
		const until = motionMissUntil.get(upc);
		if (until === undefined) return false;
		if (Date.now() < until) return true;
		motionMissUntil.delete(upc);
		return false;
	}

	function markMotionMissed(upc) {
		motionSignedUrls.delete(upc);
		motionMissUntil.delete(upc);
		motionMissUntil.set(upc, Date.now() + MOTION_MISS_TTL_MS);
		while (motionMissUntil.size > MOTION_META_CACHE_MAX) {
			motionMissUntil.delete(motionMissUntil.keys().next().value);
		}
	}

	function putMotionUpc(albumId, upc) {
		motionUpcCache.delete(albumId);
		motionUpcCache.set(albumId, upc);
		while (motionUpcCache.size > MOTION_META_CACHE_MAX) {
			motionUpcCache.delete(motionUpcCache.keys().next().value);
		}
	}

	function forgetMotionUrl(upc, url) {
		if (motionSignedUrls.get(upc) === url) motionSignedUrls.delete(upc);
	}

	async function fetchAlbumUpc(albumId, signal) {
		if (motionUpcCache.has(albumId)) return { upc: motionUpcCache.get(albumId), error: null };
		const gid = safe(() => Spicetify.URI?.idToHex?.(albumId)) || base62ToHex(albumId);
		if (!gid) return { upc: null, error: "Could not convert album ID to hex" };

		const send = async (token) => {
			const headers = {
				Accept: "application/json",
				Authorization: `Bearer ${token}`,
			};
			if (Spicetify.Platform?.version) headers["Spotify-App-Version"] = Spicetify.Platform.version;
			if (Spicetify.Platform?.PlatformData?.app_platform) headers["App-Platform"] = Spicetify.Platform.PlatformData.app_platform;
			return fetch(MOTION_ALBUM_METADATA_URL(gid), { headers, signal });
		};

		let token = await getSpotifyAccessToken();
		if (signal.aborted) return null;
		if (!token) return { upc: null, error: "No Spotify access token for album metadata" };
		try {
			let res = await send(token);
			if (res.status === 401 && typeof Spicetify.Platform?.AuthorizationAPI?.getState === "function") {
				const auth = await Spicetify.Platform.AuthorizationAPI.getState();
				const freshToken = auth?.token?.accessToken;
				if (freshToken && freshToken !== token) {
					token = freshToken;
					res = await send(token);
				}
			}
			if (res.status === 404) {
				putMotionUpc(albumId, null);
				return { upc: null, error: null };
			}
			if (!res.ok) return { upc: null, error: `Album metadata HTTP ${res.status}` };
			const data = await res.json();
			const entry = data?.external_id?.find((e) => e?.type?.toLowerCase() === "upc");
			const upc = normalizeUpc(entry?.id);
			putMotionUpc(albumId, upc);
			return { upc, error: null };
		} catch (e) {
			if (signal.aborted) return null;
			return { upc: null, error: `Album metadata fetch failed: ${e?.message || e}` };
		}
	}

	async function fetchMotionArtworkUrl(upc, signal, fresh = false) {
		const cached = motionSignedUrls.get(upc);
		if (cached && !fresh) {
			motionSignedUrls.delete(upc);
			motionSignedUrls.set(upc, cached);
			return { url: cached, reused: true, error: null };
		}
		try {
			const res = await fetch(MOTION_SIGN_URL(upc), { cache: "no-store", signal });
			if (!res.ok) return { url: null, reused: false, error: `Motion artwork sign API HTTP ${res.status}` };
			const url = buildMotionArtworkUrl(await res.json());
			if (!url) return { url: null, reused: false, error: "Motion artwork sign API returned invalid URL" };
			motionSignedUrls.delete(upc);
			motionSignedUrls.set(upc, url);
			while (motionSignedUrls.size > MOTION_SIGNED_URL_CACHE_MAX) {
				motionSignedUrls.delete(motionSignedUrls.keys().next().value);
			}
			return { url, reused: false, error: null };
		} catch (e) {
			if (signal.aborted) return null;
			return { url: null, reused: false, error: `Motion artwork sign fetch failed: ${e?.message || e}` };
		}
	}

	function attachUrlToVideo(video, slotIndex, url, req, signal) {
		return new Promise((resolve, reject) => {
			releaseVideoSlot(slotIndex);
			let settled = false;
			let readyTimeout = 0;
			const cleanup = () => {
				if (readyTimeout) {
					clearTimeout(readyTimeout);
					readyTimeout = 0;
				}
				video.removeEventListener("error", onVideoError);
				video.removeEventListener("loadeddata", onReady);
				video.removeEventListener("canplay", onReady);
				video.removeEventListener("playing", onReady);
				signal?.removeEventListener("abort", onSignalAbort);
			};
			const fail = (err, code = 0) => {
				if (settled) return;
				settled = true;
				cleanup();
				const error = err instanceof Error ? err : new Error(String(err));
				error.mediaErrorCode = code;
				reject(error);
			};
			const finishReady = () => {
				if (settled) return;
				settled = true;
				cleanup();
				if (!shouldPlayCanvasVideo()) {
					try {
						video.pause();
					} catch {}
				}
				resolve();
			};
			const stale = () => req !== canvasState.request || canvasState.destroyed || !!signal?.aborted;
			let triedCors = true;
			const onVideoError = () => {
				if (triedCors && video.crossOrigin === "anonymous") {
					triedCors = false;
					try {
						video.removeAttribute("crossorigin");
						video.addEventListener("error", onVideoError, { once: true });
						video.src = url;
						video.load();
						video.play().catch(() => {});
						return;
					} catch {}
				}
				const code = video.error?.code || 0;
				fail(new Error(`Motion artwork video error (code ${code || "unknown"})`), code);
			};
			const onSignalAbort = () => fail(new Error("aborted"));
			const onReady = () => finishReady();

			if (stale()) return fail(new Error("aborted"));
			readyTimeout = setTimeout(() => fail(new Error("Timed out loading motion artwork")), MOTION_LOAD_TIMEOUT_MS);
			video.addEventListener("error", onVideoError, { once: true });
			video.addEventListener("loadeddata", onReady, { once: true });
			video.addEventListener("canplay", onReady, { once: true });
			video.addEventListener("playing", onReady, { once: true });
			signal?.addEventListener("abort", onSignalAbort, { once: true });

			video.crossOrigin = "anonymous";
			video.src = url;
			video.play().catch(() => {});
		});
	}

	async function tryLoadMotionArtwork(item, req, signal) {
		const albumId = extractAlbumId(item);
		if (!albumId) return { ok: false, albumId: null, upc: null, error: null };

		const upcRes = await fetchAlbumUpc(albumId, signal);
		if (!upcRes || signal.aborted || req !== canvasState.request) return null;
		const { upc } = upcRes;
		if (!upc) return { ok: false, albumId, upc: null, error: upcRes.error };
		if (isMotionMissed(upc)) return { ok: false, albumId, upc, error: null };

		// Same album already playing motion artwork: keep the live video seamlessly without reloading.
		if (canvasState.active && canvasState.source === "motion" && canvasState.loadedUpc === upc && canvasState.videos[canvasState.slot]?.readyState >= 2) {
			return { ok: true, reusedActive: true, fromCache: true, albumId, upc, error: null };
		}

		ensureCanvasLayer();
		const incomingSlot = 1 - canvasState.slot;
		const outgoingSlot = canvasState.slot;
		const incoming = canvasState.videos[incomingSlot];
		const outgoing = canvasState.videos[outgoingSlot];

		let signed = await fetchMotionArtworkUrl(upc, signal, false);
		if (!signed || signal.aborted || req !== canvasState.request) return null;
		if (!signed.url) return { ok: false, albumId, upc, error: signed.error };

		for (let attempt = 0; attempt < 2; attempt++) {
			try {
				await attachUrlToVideo(incoming, incomingSlot, signed.url, req, signal);
				return { ok: true, reusedActive: false, fromCache: signed.reused, albumId, upc, url: signed.url, incomingSlot, outgoingSlot, incoming, outgoing, error: null };
			} catch (e) {
				if (req !== canvasState.request || canvasState.destroyed || signal.aborted) {
					releaseVideoSlot(incomingSlot);
					return null;
				}
				forgetMotionUrl(upc, signed.url);
				releaseVideoSlot(incomingSlot);
				if (attempt === 0 && signed.reused) {
					signed = await fetchMotionArtworkUrl(upc, signal, true);
					if (!signed || signal.aborted || req !== canvasState.request) return null;
					if (signed.url) continue;
					return { ok: false, albumId, upc, error: signed.error };
				}
				if (e?.mediaErrorCode && e.mediaErrorCode !== 2) {
					markMotionMissed(upc);
					return { ok: false, albumId, upc, error: null };
				}
				return { ok: false, albumId, upc, error: e?.message || String(e) };
			}
		}
		return { ok: false, albumId, upc, error: null };
	}

	function revealVideoSlot(incomingSlot, outgoingSlot, source, uri, upc, signedUrl, qualityTag = null) {
		const incoming = canvasState.videos[incomingSlot];
		const outgoing = canvasState.videos[outgoingSlot];
		canvasState.activeErrorCleanup?.();
		canvasState.activeErrorCleanup = null;
		clearCanvasTimers();

		canvasState.slot = incomingSlot;
		canvasState.active = true;
		canvasState.source = source;
		canvasState.loadedUri = uri;
		canvasState.loadedQuality = qualityTag || null;
		canvasState.loadedUpc = upc || null;

		if (source === "motion" && upc && signedUrl) {
			const onMidLoopError = () => {
				if (canvasState.slot !== incomingSlot || canvasState.source !== "motion") return;
				forgetMotionUrl(upc, signedUrl);
				deactivateCanvas(false);
			};
			incoming.addEventListener("error", onMidLoopError, { once: true });
			canvasState.activeErrorCleanup = () => incoming.removeEventListener("error", onMidLoopError);
		}

		if (shouldPlayCanvasVideo() && !shouldSuppressSidebarCanvas()) {
			safe(() => syncBgVideoToSidebar(true));
		}
		backdrop().classList.toggle("lm-canvas-active", isCanvasBackdropVisible());
		incoming.classList.add("is-visible");
		outgoing?.classList.remove("is-visible");

		if (shouldPlayCanvasVideo()) {
			incoming.play().catch(() => {});
		} else {
			try {
				incoming.pause();
			} catch {}
		}
		syncCanvasFpsLoop();
		if (shouldPlayCanvasVideo()) {
			safe(() => syncSidebarVideoLoop(true));
		} else {
			stopSidebarVideoSync();
		}

		safe(applyAccent);
		refreshSettingsMenu();
		canvasState.covering = false;
		canvasState.coverTimer = setTimeout(() => {
			canvasState.coverTimer = 0;
			if (canvasState.active && canvasState.slot === incomingSlot) {
				canvasState.covering = true;
				state.settleUntil = 0;
				releaseVideoSlot(outgoingSlot);
				clearBackdropLayers();
				analysis.data = null;
				disposeKawarp();
				syncAnimation();
			}
		}, (activeEngineConfig().canvasFadeMs ?? CANVAS_FADE_MS) + 80);
	}

	async function loadCanvasForItem(item) {
		const uri = item?.uri || null;
		canvasState.trackUri = uri;

		if (
			canvasState.destroyed ||
			backgroundMode() !== "canvas" ||
			perfDisablesHeavyBg() ||
			matchMedia(MOTION_QUERY).matches ||
			matchMedia(TRANSPARENCY_QUERY).matches
		) {
			deactivateCanvas(false);
			return;
		}
		if (canvasState.spicyOpen || canvasState.sidebarPaused) {
			canvasState.request++;
			canvasState.abort?.abort();
			canvasState.abort = null;
			syncCanvasPlayback();
			return;
		}
		// While minimized or out of focus (unless configured to keep playing unfocused), defer loading new videos:
		if (document.hidden || !isEffectivelyFocused()) {
			canvasState.deferredLoad = true;
			if (canvasState.loadedUri !== uri) deactivateCanvas(true);
			else syncCanvasPlayback();
			return;
		}
		canvasState.deferredLoad = false;
		if (!uri || !uri.startsWith("spotify:track:")) {
			canvasState.last = {
				source: "fallback",
				trackUri: uri,
				found: false,
				fromCache: false,
				fileId: null,
				profile: null,
				segments: 0,
				bytes: 0,
				albumId: null,
				upc: null,
				motionFound: false,
				motionError: null,
				error: null,
			};
			deactivateCanvas(false);
			return;
		}
		if (canvasState.active && canvasState.loadedUri === uri && canvasState.videos[canvasState.slot]?.readyState >= 2) {
			syncCanvasPlayback();
			return;
		}

		const req = ++canvasState.request;
		canvasState.abort?.abort();
		const abort = new AbortController();
		canvasState.abort = abort;
		if (canvasState.active && canvasState.coverTimer) {
			canvasState.covering = true;
			state.settleUntil = 0;
			releaseVideoSlot(1 - canvasState.slot);
			syncAnimation();
		}
		clearCanvasTimers();

		// 1. Try Spotify Canvas first
		let canvasResult;
		try {
			canvasResult = await fetchCanvasBuffers(uri, abort.signal);
		} catch (e) {
			if (req !== canvasState.request || abort.signal.aborted) return;
			canvasResult = { found: false, error: e?.message || String(e) };
		}
		if (req !== canvasState.request || canvasState.destroyed || !canvasResult) return;

		let canvasError = canvasResult.error || null;
		if (canvasResult.found) {
			ensureCanvasLayer();
			const incomingSlot = 1 - canvasState.slot;
			const outgoingSlot = canvasState.slot;
			const incoming = canvasState.videos[incomingSlot];
			try {
				await attachBuffersToVideo(incoming, incomingSlot, canvasResult.buffers, req, abort.signal);
				if (req !== canvasState.request || canvasState.destroyed) {
					releaseVideoSlot(incomingSlot);
					return;
				}
				canvasState.last = {
					source: "canvas",
					trackUri: uri,
					found: true,
					fromCache: !!canvasResult.fromCache,
					fileId: canvasResult.fileId || null,
					profile: summarizeProfile(canvasResult.profile),
					segments: canvasResult.buffers.length,
					bytes: canvasResult.totalBytes,
					albumId: extractAlbumId(item),
					upc: null,
					motionFound: false,
					motionError: null,
					error: null,
				};
				revealVideoSlot(incomingSlot, outgoingSlot, "canvas", uri, null, null, canvasResult.qualityTag);
				refreshSettingsMenu();
				return;
			} catch (e) {
				if (req !== canvasState.request || canvasState.destroyed) {
					releaseVideoSlot(incomingSlot);
					return;
				}
				canvasError = e?.message || String(e);
				warn("Canvas playback failed for", uri, "-", canvasError);
				releaseVideoSlot(incomingSlot);
			}
		} else if (canvasError) {
			warn("Canvas unavailable for", uri, "-", canvasError);
		}

		// 2. No playable Canvas → try Motion Artwork (if enabled in active engine config)
		const motionResult = activeEngineConfig().motionArtworkEnabled
			? await tryLoadMotionArtwork(item, req, abort.signal)
			: { ok: false, albumId: extractAlbumId(item), upc: null, error: null };
		if (req !== canvasState.request || canvasState.destroyed || !motionResult) return;

		if (motionResult.ok) {
			canvasState.last = {
				source: "motion",
				trackUri: uri,
				found: false,
				fromCache: !!motionResult.fromCache,
				fileId: canvasResult.fileId || null,
				profile: summarizeProfile(canvasResult.profile),
				segments: 0,
				bytes: 0,
				albumId: motionResult.albumId,
				upc: motionResult.upc,
				motionFound: true,
				motionError: null,
				error: canvasError,
			};
			if (motionResult.reusedActive) {
				canvasState.loadedUri = uri;
				syncCanvasPlayback();
				refreshSettingsMenu();
				return;
			}
			revealVideoSlot(motionResult.incomingSlot, motionResult.outgoingSlot, "motion", uri, motionResult.upc, motionResult.url);
			refreshSettingsMenu();
			return;
		}

		// 3. Neither Canvas nor Motion Artwork → fall back to Animated (Kawarp)
		if (motionResult.error) warn("Motion artwork unavailable for", uri, "-", motionResult.error);
		canvasState.last = {
			source: "fallback",
			trackUri: uri,
			found: !!canvasResult.found,
			fromCache: false,
			fileId: canvasResult.fileId || null,
			profile: summarizeProfile(canvasResult.profile),
			segments: 0,
			bytes: 0,
			albumId: motionResult.albumId,
			upc: motionResult.upc,
			motionFound: false,
			motionError: motionResult.error,
			error: canvasError,
		};
		deactivateCanvas(false);
		refreshSettingsMenu();
	}

	function onCanvasSongChange(item) {
		if (!canvasState.initialized) return;
		safe(syncSidebarCanvasVideos);
		if (backgroundMode() !== "canvas") {
			canvasState.trackUri = item?.uri || null;
			return;
		}
		safe(() => loadCanvasForItem(item));
	}

	function onCanvasModeChange(mode) {
		if (!canvasState.initialized) return;
		syncSidebarCanvasVideos();
		if (mode === "canvas" && !perfDisablesHeavyBg() && !matchMedia(MOTION_QUERY).matches && !matchMedia(TRANSPARENCY_QUERY).matches) {
			safe(() => loadCanvasForItem(currentItem()));
		} else {
			deactivateCanvas(mode === "visualizer" || perfDisablesHeavyBg());
		}
	}

	function onCanvasMediaPrefChange() {
		if (!canvasState.initialized) return;
		syncSidebarCanvasVideos();
		if (backgroundMode() === "canvas") {
			if (perfDisablesHeavyBg() || matchMedia(MOTION_QUERY).matches || matchMedia(TRANSPARENCY_QUERY).matches) {
				deactivateCanvas(true);
				loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
			} else {
				loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
				if (!analysis.data) loadAnalysis(currentItem()?.uri);
				safe(() => loadCanvasForItem(currentItem()));
			}
		} else if (backgroundMode() === "visualizer") {
			safe(syncVisualizer);
			if (perfDisablesHeavyBg() || matchMedia(MOTION_QUERY).matches || matchMedia(TRANSPARENCY_QUERY).matches) {
				loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
			}
		} else {
			syncCanvasPlayback();
		}
	}

	function cleanupCanvas() {
		canvasState.destroyed = true;
		canvasState.initialized = false;
		canvasState.request++;
		canvasState.abort?.abort();
		canvasState.abort = null;
		canvasState.activeErrorCleanup?.();
		canvasState.activeErrorCleanup = null;
		clearCanvasTimers();
		if (canvasState.hiddenReleaseTimer) {
			clearTimeout(canvasState.hiddenReleaseTimer);
			canvasState.hiddenReleaseTimer = 0;
		}
		if (canvasState.spicyTimer) {
			clearTimeout(canvasState.spicyTimer);
			canvasState.spicyTimer = 0;
		}
		canvasState.spicyObserver?.disconnect();
		canvasState.spicyObserver = null;
		canvasState.spicyPageObserver?.disconnect();
		canvasState.spicyPageObserver = null;
		canvasState.spicyPageEl = null;
		canvasState.listeners?.abort();
		canvasState.listeners = null;
		if (canvasState.battery && canvasState.onBatteryChange) {
			try {
				canvasState.battery.removeEventListener("chargingchange", canvasState.onBatteryChange);
			} catch {}
		}
		canvasState.battery = null;
		canvasState.onBatteryChange = null;
		stopCanvasFpsLoop();
		stopSidebarVideoSync();
		releaseVideoSlot(0);
		releaseVideoSlot(1);
		canvasState.wrap?.remove();
		canvasState.wrap = null;
		canvasState.videos = [null, null];
		canvasState.active = false;
		canvasState.spicyOpen = false;
		canvasState.sidebarPaused = false;
		canvasState.source = null;
		canvasState.covering = false;
		canvasState.loadedUri = null;
		canvasState.loadedQuality = null;
		canvasState.loadedUpc = null;
		delete root.dataset.lmSuppressSidebarCanvas;
		document.getElementById("lm-backdrop")?.classList.remove("lm-canvas-active", "lm-canvas-spicy-hidden");
		cleanupVisualizer();
	}

	// ================================================================== Visualizer (vivy) background
	// Runs the exact installed vivy behind-lyrics engine (extensions/visualizer/behind-lyrics.js) inside
	// #lm-backdrop when Background = "Visualizer" is chosen, without touching CustomApps\visualizer or
	// colliding with Spicy Lyrics' own vivy instance. Shares ALL vivy settings (Preset, Knobs, Effects,
	// Colour, Picture, Frame rate) directly via vivy's localStorage keys, while keeping Darkness separate.
	const VIVY_CANDIDATE_URLS = [
		"extensions/vivy/behind-lyrics.js",
		"extensions/visualizer/behind-lyrics.js",
		"extensions/behind-lyrics.js",
	];
	function discoverVivyScriptUrls() {
		const out = [];
		const add = (u) => {
			if (typeof u === "string" && u && !out.includes(u)) out.push(u);
		};
		try {
			for (const s of document.scripts || []) {
				const src = s?.getAttribute?.("src") || s?.src || "";
				if (/(?:^|\/)behind-lyrics\.js(?:[?#]|$)/i.test(src)) add(src);
			}
		} catch {}
		for (const u of VIVY_CANDIDATE_URLS) add(u);
		return out;
	}
	const VIVY_SPICY_STORAGE_KEY = "vivy:behind-lyrics";
	const VIVY_SPICY_EVENT = "vivy-behind-lyrics";
	const VIVY_PRESET_KEY = "vivy:preset";
	const VIVY_PICTURE_KEY = "vivy:picture";
	const VIVY_BG_STORAGE_KEY = "lcl-vivy-bg";
	const VIVY_BG_EVENT = "lm-vivy-bg";
	const VIVY_PRESETS = [
		["ridge", "Ridgeline"],
		["layers3d", "Drift"],
	];
	const VIVY_DEFAULT_PRESET = "ridge";
	const VIVY_DEFAULT_DIM = 0.35;
	const VIVY_PICTURE_DEFAULTS = { brightness: 1, contrast: 1, saturation: 1, transparency: 0 };
	const VIVY_PICTURE_RANGES = { brightness: [0, 2], contrast: [0, 2], saturation: [0, 2], transparency: [0, 1] };

	const vivyState = {
		initialized: false,
		loaded: false,
		loading: null,
		failed: false,
		reason: null, // "not-installed" | "incompatible" | "error" | null
		error: null,
		sourceUrl: null,
		host: null,
		active: false,
		listeners: null,
		wasOnVivyPage: false,
		writingStorage: false,
		restoreSetItem: null,
		contrastSvg: null,
	};

	function clampVivyDim(value, fallback = VIVY_DEFAULT_DIM) {
		const num = Number(value);
		return Number.isFinite(num) ? Math.round(Math.min(0.9, Math.max(0, num)) * 100) / 100 : fallback;
	}

	function normalizeVivyPreset(value, fallback = VIVY_DEFAULT_PRESET) {
		return VIVY_PRESETS.some(([id]) => id === value) ? value : fallback;
	}

	function readVivyPicture() {
		const out = { ...VIVY_PICTURE_DEFAULTS };
		try {
			const raw = JSON.parse(localStorage.getItem(VIVY_PICTURE_KEY) || "null");
			if (raw && typeof raw === "object") {
				for (const key of Object.keys(out)) {
					const val = raw[key];
					if (typeof val === "number" && Number.isFinite(val)) {
						out[key] = Math.max(VIVY_PICTURE_RANGES[key][0], Math.min(VIVY_PICTURE_RANGES[key][1], val));
					}
				}
			}
		} catch {}
		return out;
	}

	function readVivySharedPreset() {
		try {
			const raw = JSON.parse(localStorage.getItem(VIVY_SPICY_STORAGE_KEY) || "null");
			if (raw && VIVY_PRESETS.some(([id]) => id === raw.preset)) return raw.preset;
		} catch {}
		try {
			const p = localStorage.getItem(VIVY_PRESET_KEY);
			if (VIVY_PRESETS.some(([id]) => id === p)) return p;
		} catch {}
		return VIVY_DEFAULT_PRESET;
	}

	function readVivyBgPrefs() {
		const sharedPreset = readVivySharedPreset();
		try {
			const raw = JSON.parse(localStorage.getItem(VIVY_BG_STORAGE_KEY) || "null");
			if (!raw || typeof raw !== "object") return { on: false, preset: sharedPreset, dim: VIVY_DEFAULT_DIM };
			return {
				on: !!raw.on,
				preset: normalizeVivyPreset(raw.preset, sharedPreset),
				dim: clampVivyDim(raw.dim, VIVY_DEFAULT_DIM),
			};
		} catch {
			return { on: false, preset: sharedPreset, dim: VIVY_DEFAULT_DIM };
		}
	}

	function writeVivyBgPrefs(patch) {
		const next = { ...readVivyBgPrefs(), ...patch };
		next.preset = normalizeVivyPreset(next.preset, VIVY_DEFAULT_PRESET);
		next.dim = clampVivyDim(next.dim, VIVY_DEFAULT_DIM);
		next.on = !!next.on;
		store(VIVY_BG_STORAGE_KEY, JSON.stringify(next));
		return next;
	}

	const vivyPreset = () => readVivyBgPrefs().preset;
	const vivyDim = () => clampVivyDim(activePerfPrefs().vivyDim, profileDefault("vivyDim"));

	function applyVivyPreviewStyle() {
		setRootPropIfChanged("--lm-vivy-dim", String(vivyDim()));
	}

	// Applies vivy's exact Picture filter (brightness, SVG gamma contrast, saturation, screen transparency)
	// combined with GlassCanvas's separate Background Darkness on the background visualizer canvas.
	function applyVivyCanvasPictureFilter(canvas, dim) {
		if (!canvas) return;
		const pic = readVivyPicture();
		const effBrightness = Math.max(0, pic.brightness * (1 - clampVivyDim(dim, 0)));
		const filters = [];
		if (Math.abs(effBrightness - 1) > 1e-4) filters.push(`brightness(${effBrightness.toFixed(4)})`);
		if (Math.abs(pic.contrast - 1) > 1e-4) {
			const ns = "http://www.w3.org/2000/svg";
			let filter = document.getElementById("lm-vivy-contrast");
			if (!filter) {
				const svg = document.createElementNS(ns, "svg");
				svg.id = "lm-vivy-contrast-svg";
				svg.setAttribute("aria-hidden", "true");
				svg.setAttribute("style", "position:absolute;width:0;height:0;pointer-events:none");
				filter = document.createElementNS(ns, "filter");
				filter.id = "lm-vivy-contrast";
				filter.setAttribute("color-interpolation-filters", "sRGB");
				const transfer = document.createElementNS(ns, "feComponentTransfer");
				for (const ch of ["R", "G", "B"]) {
					const fn = document.createElementNS(ns, "feFunc" + ch);
					fn.setAttribute("type", "gamma");
					transfer.append(fn);
				}
				filter.append(transfer);
				svg.append(filter);
				document.body.append(svg);
				vivyState.contrastSvg = svg;
			}
			const exponent = String(2 ** (pic.contrast - 1));
			for (const fn of filter.firstElementChild.children) fn.setAttribute("exponent", exponent);
			filters.push('url("#lm-vivy-contrast")');
		}
		if (Math.abs(pic.saturation - 1) > 1e-4) filters.push(`saturate(${pic.saturation.toFixed(4)})`);
		canvas.style.filter = filters.join(" ");
		canvas.style.mixBlendMode = pic.transparency > 0 ? "screen" : "";
	}

	function setVivyPreset(preset) {
		const clean = normalizeVivyPreset(preset, VIVY_DEFAULT_PRESET);
		writeVivyBgPrefs({ preset: clean });
		// Sync preset with vivy (/visualizer & Spicy Lyrics) while leaving Spicy Lyrics' on/dim untouched.
		vivyState.writingStorage = true;
		try {
			store(VIVY_PRESET_KEY, clean);
			const cur = JSON.parse(localStorage.getItem(VIVY_SPICY_STORAGE_KEY) || "null");
			const nextSpicy = {
				on: typeof cur?.on === "boolean" ? cur.on : false,
				preset: clean,
				dim: typeof cur?.dim === "number" && Number.isFinite(cur.dim) ? cur.dim : VIVY_DEFAULT_DIM,
			};
			store(VIVY_SPICY_STORAGE_KEY, JSON.stringify(nextSpicy));
			window.dispatchEvent(new CustomEvent(VIVY_SPICY_EVENT, { detail: nextSpicy }));
		} catch {} finally {
			vivyState.writingStorage = false;
		}
		applyVivyPreviewStyle();
		safe(() => syncVisualizer(true));
	}

	const VIVY_FPS_OPTIONS = [
		["0", "Native"],
		["120", "120 fps"],
		["60", "60 fps"],
		["30", "30 fps"],
	];
	function vivyFps() {
		try {
			const v = Number(localStorage.getItem("vivy:fps"));
			return [0, 30, 60, 120].includes(v) ? v : 0;
		} catch {
			return 0;
		}
	}
	function setVivyFps(fps) {
		const num = Number(fps);
		const clean = [0, 30, 60, 120].includes(num) ? num : 0;
		vivyState.writingStorage = true;
		try {
			store("vivy:fps", String(clean));
		} finally {
			vivyState.writingStorage = false;
		}
		window.__lmVivySync?.();
		safe(() => syncVisualizer(true));
	}

	function setVivyDim(dim) {
		// Darkness is strictly separate for GlassCanvas's background — never writes to vivy:behind-lyrics.
		const clamped = clampVivyDim(dim, profileDefault("vivyDim"));
		setActivePerfPref("vivyDim", clamped);
		writeVivyBgPrefs({ dim: clamped });
		applyVivyPreviewStyle();
		safe(() => syncVisualizer(false));
	}

	function resetVisualizerSettings() {
		// Resets GlassCanvas's own background darkness without wiping shared vivy knobs/colours/picture.
		const defDim = profileDefault("vivyDim");
		setActivePerfPref("vivyDim", defDim);
		writeVivyBgPrefs({ on: false, preset: readVivySharedPreset(), dim: defDim });
		applyVivyPreviewStyle();
		safe(syncVisualizer);
	}

	function isVivyPageOpen() {
		try {
			const path = Spicetify.Platform?.History?.location?.pathname || location.pathname || "";
			return /^\/(?:vivy|visualizer)(?:\/|$)/i.test(path);
		} catch {
			return false;
		}
	}

	function shouldRunVisualizer() {
		return (
			backgroundMode() === "visualizer" &&
			!perfDisablesHeavyBg() &&
			!canvasState.destroyed &&
			!document.hidden &&
			!canvasState.spicyOpen &&
			!isVivyPageOpen() &&
			!matchMedia(MOTION_QUERY).matches &&
			!matchMedia(TRANSPARENCY_QUERY).matches
		);
	}

	function shouldAnimateVisualizer() {
		return (
			shouldRunVisualizer() &&
			isEffectivelyFocused() &&
			!perfFreezesMotion() &&
			(!activeEngineConfig().pauseOnTrackPause || !!Spicetify.Player.isPlaying?.())
		);
	}

	function isVisualizerCovering() {
		return vivyState.active && shouldRunVisualizer() && !vivyState.failed;
	}

	function ensureVivyHost() {
		const container = backdrop();
		if (vivyState.host?.isConnected && container.contains(vivyState.host)) return vivyState.host;
		for (const stale of container.querySelectorAll(".lm-backdrop-vivy-host")) stale.remove();
		const host = document.createElement("div");
		host.className = "lm-backdrop-vivy-host";
		host.setAttribute("aria-hidden", "true");
		// Append at the end so .lm-backdrop-layer stays at children[0] and [1] for showBackdrop().
		container.append(host);
		vivyState.host = host;
		return host;
	}

	function dispatchVivyBg(stateObj) {
		try {
			window.dispatchEvent(new CustomEvent(VIVY_BG_EVENT, { detail: stateObj }));
		} catch (e) {
			warn("Failed dispatching visualizer event:", e);
		}
	}

	function ensureVivyScriptLoaded(forceNotify = false) {
		if (vivyState.loaded) return Promise.resolve(true);
		if (vivyState.failed) return Promise.resolve(false);
		if (vivyState.loading) return vivyState.loading;
		vivyState.loading = (async () => {
			try {
				let raw = null;
				let matchedUrl = null;
				for (const url of discoverVivyScriptUrls()) {
					try {
						const res = await fetch(url, { cache: "no-store" });
						if (res.ok) {
							raw = await res.text();
							matchedUrl = url;
							break;
						}
					} catch {}
				}
				if (!raw) {
					const err = new Error("Install the Vivy visualizer custom app for Spicetify to use Visualizer backgrounds.");
					err.code = "not-installed";
					throw err;
				}
				const patched = patchVivyBehindLyricsSource(raw);
				if (!patched) {
					const err = new Error("Installed Vivy version is incompatible with GlassCanvas — update Vivy or GlassCanvas.");
					err.code = "incompatible";
					throw err;
				}
				// Seed storage right before execution so vivy's initial boot reads our current on/preset/dim.
				writeVivyBgPrefs({ on: shouldRunVisualizer(), preset: vivyPreset(), dim: vivyDim() });
				const script = document.createElement("script");
				script.id = "lm-vivy-bg-runtime";
				script.textContent = patched;
				(document.head || document.documentElement).append(script);
				script.remove();
				vivyState.loaded = true;
				vivyState.failed = false;
				vivyState.reason = null;
				vivyState.error = null;
				vivyState.sourceUrl = matchedUrl;
				safe(syncVisualizer);
				refreshSettingsMenu();
				return true;
			} catch (e) {
				vivyState.failed = true;
				vivyState.reason = e?.code || "error";
				vivyState.error = e?.message || String(e);
				warn("Visualizer (vivy) background unavailable, falling back:", vivyState.error);
				if (backgroundMode() === "visualizer" || forceNotify) {
					const toastMsg = vivyState.reason === "not-installed"
						? "Visualizer requires the Vivy custom app. Install Vivy for Spicetify, then click Retry."
						: vivyState.error;
					notifyUser("vivy-unavailable", toastMsg, true, 6500, forceNotify);
				}
				vivyState.active = false;
				backdrop().classList.remove("lm-vivy-active", "lm-vivy-transparent");
				vivyState.host?.remove();
				vivyState.host = null;
				if (backgroundMode() === "visualizer") {
					loadBackdrop(state.backdropUrl, state.request, state.previewUrl, true);
				}
				refreshSettingsMenu();
				return false;
			} finally {
				vivyState.loading = null;
			}
		})();
		return vivyState.loading;
	}

	async function retryVivyLoad() {
		if (vivyState.loaded) {
			safe(() => syncVisualizer(true));
			return true;
		}
		vivyState.failed = false;
		vivyState.reason = null;
		vivyState.error = null;
		refreshSettingsMenu();
		const ok = await ensureVivyScriptLoaded(true);
		if (ok) safe(() => syncVisualizer(true));
		return ok;
	}

	function syncVisualizer(redraw = false) {
		if (!vivyState.initialized) return;
		const onVivyPage = isVivyPageOpen();
		if (vivyState.wasOnVivyPage && !onVivyPage) {
			try {
				const pagePreset = localStorage.getItem(VIVY_PRESET_KEY);
				if (VIVY_PRESETS.some(([id]) => id === pagePreset)) writeVivyBgPrefs({ preset: pagePreset });
			} catch {}
		}
		vivyState.wasOnVivyPage = onVivyPage;
		applyVivyPreviewStyle();
		const want = shouldRunVisualizer() && !vivyState.failed;
		const wasActive = vivyState.active;
		vivyState.active = want;
		const prefs = writeVivyBgPrefs({ on: want, preset: vivyPreset(), dim: vivyDim() });
		const transparent = want && readVivyPicture().transparency > 0;
		const host = backdrop();
		host.classList.toggle("lm-vivy-active", want);
		host.classList.toggle("lm-vivy-transparent", transparent);
		if (want) {
			ensureVivyHost();
			if (transparent) {
				if (state.backdropUrl) showBackdrop(state.backdropUrl);
			} else {
				clearBackdropLayers();
			}
			disposeKawarp();
			if (vivyState.loaded) {
				// Pick up any knob/colour/picture/FPS edits made in /vivy whenever returning to active state.
				if (!wasActive) window.__lmVivySync?.();
				dispatchVivyBg(redraw ? { ...prefs, redraw: true } : prefs);
			} else {
				safe(ensureVivyScriptLoaded);
			}
		} else {
			if (vivyState.loaded) dispatchVivyBg(prefs);
			if (vivyState.host?.isConnected) vivyState.host.remove();
		}
		syncAnimation();
	}

	function createVisualizerSettingsControls(el, onUpdate) {
		const node = el("div", "lm-canvas-controls lm-vivy-controls");

		// Preset (Ridgeline / Drift) + separate Background Darkness; knobs, colours, picture, and FPS sync from /vivy.
		const presetRow = el("div", "lm-canvas-slider");
		const presetHead = el("span", "lm-canvas-slider-head");
		presetHead.append(el("span", "lm-canvas-slider-name", "Preset"));
		const presetGroup = el("div", "lm-segmented lm-vivy-preset-group");
		presetGroup.setAttribute("role", "radiogroup");
		presetGroup.setAttribute("aria-label", "Visualizer preset");
		const presetButtons = VIVY_PRESETS.map(([id, label]) => {
			const btn = el("button", "", label);
			btn.type = "button";
			btn.setAttribute("role", "radio");
			btn.addEventListener("click", () => {
				safe(() => setVivyPreset(id));
				onUpdate();
			});
			presetGroup.append(btn);
			return [id, btn];
		});
		presetRow.append(presetHead, presetGroup);
		node.append(presetRow);

		const dimRow = el("div", "lm-canvas-slider");
		const dimHead = el("span", "lm-canvas-slider-head");
		const dimTitle = el("span", "lm-canvas-slider-name lm-vivy-resettable", "Darkness");
		dimTitle.title = "Background darkness (separate from Spicy Lyrics). Double-click to reset to 0.35.";
		const dimReadout = el("span", "lm-canvas-slider-value");
		dimHead.append(dimTitle, dimReadout);
		const dimInput = el("input", "lm-canvas-range");
		dimInput.type = "range";
		dimInput.min = "0";
		dimInput.max = "0.9";
		dimInput.step = "0.01";
		dimInput.setAttribute("aria-label", "Background visualizer darkness");
		dimTitle.addEventListener("dblclick", () => {
			safe(() => setVivyDim(profileDefault("vivyDim")));
			onUpdate();
		});
		let dimRaf = 0;
		let pendingDim = null;
		dimInput.addEventListener("input", () => {
			const v = Number(dimInput.value);
			dimReadout.textContent = v.toFixed(2);
			pendingDim = v;
			if (!dimRaf) {
				dimRaf = requestAnimationFrame(() => {
					dimRaf = 0;
					if (pendingDim === null) return;
					const val = pendingDim;
					pendingDim = null;
					safe(() => setVivyDim(val));
					onUpdate();
				});
			}
		});
		dimRow.append(dimHead, dimInput);
		node.append(dimRow);

		const note = el("div", "lm-vivy-note");
		node.append(note);

		return {
			node,
			sync: () => {
				node.hidden = backgroundMode() !== "visualizer";
				const currentPreset = vivyPreset();
				presetButtons.forEach(([id, btn]) => btn.setAttribute("aria-checked", String(id === currentPreset)));
				const d = vivyDim();
				dimInput.value = String(d);
				dimReadout.textContent = d.toFixed(2);
				dimTitle.title = `Background darkness (separate from Spicy Lyrics). Double-click to reset to ${profileDefault("vivyDim").toFixed(2)}.`;
				note.textContent = vivyState.failed
					? vivyState.reason === "not-installed"
						? "Install the Vivy custom app for Spicetify to use Visualizer backgrounds."
						: `Vivy unavailable (${vivyState.error || "failed to load"}).`
					: "Knobs, colours, picture, and FPS sync automatically from the Vivy app.";
			},
		};
	}

	function onVivyStorageWrite(key, rawValue) {
		if (vivyState.writingStorage || !vivyState.initialized) return;
		if (key === VIVY_PRESET_KEY) {
			if (VIVY_PRESETS.some(([id]) => id === rawValue) && rawValue !== vivyPreset()) {
				writeVivyBgPrefs({ preset: rawValue });
				safe(() => syncVisualizer(true));
				refreshSettingsMenu();
			}
			return;
		}
		if (key === VIVY_SPICY_STORAGE_KEY) {
			try {
				const parsed = JSON.parse(rawValue || "null");
				if (VIVY_PRESETS.some(([id]) => id === parsed?.preset) && parsed.preset !== vivyPreset()) {
					writeVivyBgPrefs({ preset: parsed.preset });
					safe(() => syncVisualizer(true));
					refreshSettingsMenu();
				}
			} catch {}
			return;
		}
		if (key.startsWith("vivy:tune:") || key.startsWith("vivy:colours:") || key === "vivy:fps") {
			window.__lmVivySync?.();
			if (vivyState.active) safe(() => syncVisualizer(true));
			return;
		}
		if (key === VIVY_PICTURE_KEY) {
			if (vivyState.active) safe(() => syncVisualizer(false));
		}
	}

	function cleanupVisualizer() {
		vivyState.listeners?.abort();
		vivyState.listeners = null;
		vivyState.restoreSetItem?.();
		vivyState.restoreSetItem = null;
		const prefs = writeVivyBgPrefs({ on: false, preset: vivyPreset(), dim: vivyDim() });
		if (vivyState.loaded) dispatchVivyBg(prefs);
		vivyState.host?.remove();
		vivyState.host = null;
		vivyState.contrastSvg?.remove();
		vivyState.contrastSvg = null;
		vivyState.active = false;
		vivyState.initialized = false;
		delete window.__lmVivyPaused;
		delete window.__lmVivyApplyPic;
		delete window.__lmVivySync;
		document.getElementById("lm-backdrop")?.classList.remove("lm-vivy-active", "lm-vivy-transparent");
	}

	function initVisualizer() {
		if (vivyState.initialized) return;
		vivyState.initialized = true;
		window.__lmVivyPaused = () => !shouldAnimateVisualizer();
		window.__lmVivyApplyPic = (canvas, dim) => applyVivyCanvasPictureFilter(canvas, dim);
		applyVivyPreviewStyle();
		vivyState.listeners = new AbortController();
		const { signal } = vivyState.listeners;
		// Intercept vivy:* localStorage writes so any edit inside /visualizer (knobs, colours, picture, FPS, preset)
		// syncs into the background visualizer instantaneously without modifying CustomApps\visualizer.
		try {
			const origSetItem = Storage.prototype.setItem;
			const wrappedSetItem = function (key, value) {
				origSetItem.call(this, key, value);
				if (this === localStorage && typeof key === "string" && key.startsWith("vivy:")) {
					safe(() => onVivyStorageWrite(key, String(value)));
				}
			};
			Storage.prototype.setItem = wrappedSetItem;
			vivyState.restoreSetItem = () => {
				if (Storage.prototype.setItem === wrappedSetItem) Storage.prototype.setItem = origSetItem;
			};
		} catch {}
		// Mirror preset changes made in vivy's UI (/visualizer → behind the lyrics) — never overwrite separate Background Darkness.
		window.addEventListener(VIVY_SPICY_EVENT, (event) => {
			const detail = event?.detail;
			if (!detail || typeof detail !== "object") return;
			if (!VIVY_PRESETS.some(([id]) => id === detail.preset) || detail.preset === vivyPreset()) return;
			writeVivyBgPrefs({ preset: detail.preset });
			safe(() => syncVisualizer(true));
			refreshSettingsMenu();
		}, { signal });
		safe(syncVisualizer);
	}

	function visualizerDebugReport() {
		const host = vivyState.host;
		const canvas = host?.querySelector(".lm-vivy-canvas") || null;
		const animating = shouldAnimateVisualizer();
		let pausedReason = null;
		if (backgroundMode() !== "visualizer") pausedReason = `mode:${backgroundMode()}`;
		else if (perfDisablesHeavyBg()) pausedReason = `perf:${perfProfile()}`;
		else if (matchMedia(MOTION_QUERY).matches) pausedReason = "reduced-motion";
		else if (matchMedia(TRANSPARENCY_QUERY).matches) pausedReason = "reduced-transparency";
		else if (canvasState.spicyOpen) pausedReason = "spicy-lyrics";
		else if (isVivyPageOpen()) pausedReason = "vivy-page";
		else if (document.hidden) pausedReason = "document-hidden";
		else if (!canvasState.focused) pausedReason = "window-unfocused";
		else if (perfFreezesMotion()) pausedReason = `perf:${perfProfile()}`;
		else if (!Spicetify.Player.isPlaying?.()) pausedReason = "playback-paused";

		const report = {
			mode: backgroundMode(),
			performance: perfProfile(),
			active: vivyState.active,
			running: !!(vivyState.active && canvas?.isConnected),
			animating,
			pausedReason,
			loaded: vivyState.loaded,
			failed: vivyState.failed,
			preset: vivyPreset(),
			dim: vivyDim(),
			focused: canvasState.focused,
			spicyOpen: canvasState.spicyOpen,
			vivyPageOpen: isVivyPageOpen(),
			hidden: document.hidden,
			canvasSize: canvas ? `${canvas.width}x${canvas.height}` : null,
			error: vivyState.error,
		};
		const statusLabel = report.running
			? report.animating
				? `visualizer (${report.preset}) animating`
				: `visualizer (${report.preset}) frozen (${pausedReason})`
			: `visualizer stopped (${pausedReason || "idle"})`;
		console.info("[GlassCanvas]", statusLabel, report);
		return report;
	}

	function initCanvas() {
		if (canvasState.initialized) return;
		canvasState.destroyed = false;
		canvasState.initialized = true;
		canvasState.focused = typeof document.hasFocus === "function" ? document.hasFocus() : true;
		applyCanvasStyle();
		ensureCanvasLayer();
		const SPICY_IGNORE_CLOSEST = "#main-view, .Root__main-view, .Root__nav-bar, #Desktop_LeftSidebar_Id, .lm-settings-shell, #lm-backdrop, #lm-glass-optics, [data-tippy-root], #context-menu, .Root__now-playing-bar, .os-scrollbar, generic-modal, .GenericModal__overlay";
		const isSpicyMutationRelevant = (records) => {
			if (!records) return true;
			const isSpicyNode = (n) => n?.nodeType === 1 && (n.id === "SpicyLyricsPage" || n.id === "SpicyLyricsNPVCard");
			for (let i = 0; i < records.length; i++) {
				const r = records[i];
				const t = r.target;
				if (t?.nodeType === 1 && !t.closest?.(SPICY_IGNORE_CLOSEST)) return true;
				for (let j = 0; j < r.addedNodes.length; j++) {
					if (isSpicyNode(r.addedNodes[j])) return true;
				}
				for (let j = 0; j < r.removedNodes.length; j++) {
					if (isSpicyNode(r.removedNodes[j])) return true;
				}
			}
			return false;
		};
		const scheduleDomCheck = (records) => {
			if (!canvasState.spicyTimer && !document.hidden && canvasState.focused && isSpicyMutationRelevant(records)) {
				canvasState.spicyTimer = setTimeout(() => {
					canvasState.spicyTimer = 0;
					safe(syncSidebarCanvasVideos);
					safe(checkSpicyLyrics);
				}, 300);
			}
		};
		const wakeFromIdle = () => {
			if (document.hidden) return;
			if (state.deferredSongChange) {
				safe(onSongChange);
				return;
			}
			safe(syncSidebarCanvasVideos);
			safe(checkSpicyLyrics);
			if (backgroundMode() === "animated" && !perfFreezesMotion() && !perfDisablesKawarp() && !analysis.data) loadAnalysis(currentItem()?.uri);
			if (
				canvasState.focused &&
				backgroundMode() === "canvas" &&
				!perfDisablesHeavyBg() &&
				!matchMedia(MOTION_QUERY).matches &&
				!matchMedia(TRANSPARENCY_QUERY).matches
			) {
				const item = currentItem();
				const uri = item?.uri || null;
				if (canvasState.deferredLoad || (uri && uri !== canvasState.trackUri && !canvasState.spicyOpen && !canvasState.sidebarPaused)) {
					canvasState.deferredLoad = false;
					safe(() => loadCanvasForItem(item));
					return;
				}
			}
			safe(syncCanvasPlayback);
		};
		canvasState.spicyObserver = new MutationObserver(scheduleDomCheck);
		if (!document.hidden) canvasState.spicyObserver.observe(document.body, { childList: true, subtree: true });
		canvasState.listeners = new AbortController();
		const { signal } = canvasState.listeners;
		window.addEventListener("focus", () => {
			canvasState.focused = true;
			wakeFromIdle();
			safe(syncVisualizer);
		}, { signal });
		window.addEventListener("blur", () => {
			canvasState.focused = false;
			if (activeEngineConfig().unfocusedAction === "play") return;
			state.settleUntil = 0;
			if (canvasState.abort) {
				canvasState.abort.abort();
				canvasState.abort = null;
				canvasState.deferredLoad = true;
			}
			if (activeEngineConfig().unfocusedAction === "unload" && backgroundMode() === "canvas") {
				canvasState.deferredLoad = true;
				deactivateCanvas(true);
			} else {
				safe(syncCanvasPlayback);
			}
			safe(syncVisualizer);
		}, { signal });
		document.addEventListener("visibilitychange", () => {
			if (document.hidden) {
				state.settleUntil = 0;
				canvasState.spicyObserver?.disconnect();
				if (canvasState.spicyTimer) {
					clearTimeout(canvasState.spicyTimer);
					canvasState.spicyTimer = 0;
				}
				if (canvasState.abort) {
					canvasState.abort.abort();
					canvasState.abort = null;
					canvasState.deferredLoad = true;
				}
				safe(syncCanvasPlayback);
				safe(syncVisualizer);
				const releaseHiddenResources = () => {
					canvasState.hiddenReleaseTimer = 0;
					if (!document.hidden || canvasState.destroyed) return;
					// Release decoded VP9 video surfaces, MSE buffers, WebGL Kawarp context, and audio analysis RAM while minimized
					canvasState.request++;
					canvasState.abort?.abort();
					canvasState.abort = null;
					canvasState.activeErrorCleanup?.();
					canvasState.activeErrorCleanup = null;
					clearCanvasTimers();
					stopSidebarVideoSync();
					releaseVideoSlot(0);
					releaseVideoSlot(1);
					canvasState.active = false;
					canvasState.source = null;
					canvasState.covering = false;
					canvasState.loadedUri = null;
					canvasState.loadedUpc = null;
					canvasState.deferredLoad = true;
					backdrop().classList.remove("lm-canvas-active");
					clearBackdropLayers();
					disposeKawarp();
					analysis.data = null;
					analysis.uri = null;
					state.deferredSongChange = true;
				};
				const delayMs = perfHiddenReleaseDelayMs();
				if (delayMs === 0) {
					releaseHiddenResources();
				} else if (delayMs > 0 && !canvasState.hiddenReleaseTimer) {
					canvasState.hiddenReleaseTimer = setTimeout(releaseHiddenResources, delayMs);
				}
			} else {
				if (canvasState.hiddenReleaseTimer) {
					clearTimeout(canvasState.hiddenReleaseTimer);
					canvasState.hiddenReleaseTimer = 0;
				}
				canvasState.spicyObserver?.observe(document.body, { childList: true, subtree: true });
				canvasState.focused = typeof document.hasFocus === "function" ? document.hasFocus() : true;
				wakeFromIdle();
				safe(syncVisualizer);
			}
		}, { signal });
		window.addEventListener("beforeunload", cleanupCanvas, { signal });
		window.addEventListener("beforeunload", flushPerfSettingsStore, { signal });
		window.addEventListener("pagehide", flushPerfSettingsStore, { signal });
		window.addEventListener("online", () => {
			if (canvasState.destroyed) return;
			if (backgroundMode() === "canvas") safe(() => loadCanvasForItem(currentItem()));
			refreshSettingsMenu();
		}, { signal });
		window.addEventListener("offline", () => {
			if (!canvasState.destroyed) refreshSettingsMenu();
		}, { signal });
		// Track AC vs battery power; applies Plugged In / On Battery default profiles and Custom battery overrides.
		const applyPowerState = (onBat, initial = false) => {
			if (canvasState.destroyed) return;
			const changed = onBat !== canvasState.onBattery;
			if (!initial && !changed) return;
			canvasState.onBattery = onBat;
			const defaults = readPowerDefaults();
			const target = onBat ? defaults.battery : defaults.ac;
			if (target && target !== "none" && perfProfile() !== target) {
				safe(() => setPerfProfile(target));
			} else if (changed && perfProfile() === "custom") {
				const savedBg = readPerfSettingsStore()[customStoreKeyForSlot(liveCustomSlot())]?.bgMode;
				if (BG_MODES.some(([m]) => m === savedBg)) store(BG_KEY, savedBg);
				safe(() => applyPerfProfile(true));
			}
			refreshSettingsMenu();
		};
		if (typeof navigator !== "undefined" && typeof navigator.getBattery === "function") {
			navigator.getBattery().then((battery) => {
				if (canvasState.destroyed) return;
				canvasState.batterySupport = "supported";
				canvasState.battery = battery;
				canvasState.onBatteryChange = () => applyPowerState(!battery.charging, false);
				battery.addEventListener("chargingchange", canvasState.onBatteryChange);
				applyPowerState(!battery.charging, true);
			}).catch(() => {
				canvasState.batterySupport = "unsupported";
				applyPowerState(false, true);
			});
		} else {
			canvasState.batterySupport = "unsupported";
			applyPowerState(false, true);
		}
		safe(syncSidebarCanvasVideos);
		safe(checkSpicyLyrics);
	}

	function canvasDebugReport() {
		const activeVideo = canvasState.videos[canvasState.slot];
		const playing = !!(activeVideo && !activeVideo.paused && !activeVideo.ended && activeVideo.readyState >= 2);
		let pausedReason = null;
		if (backgroundMode() !== "canvas") pausedReason = `mode:${backgroundMode()}`;
		else if (perfDisablesHeavyBg()) pausedReason = `perf:${perfProfile()}`;
		else if (matchMedia(MOTION_QUERY).matches) pausedReason = "reduced-motion";
		else if (matchMedia(TRANSPARENCY_QUERY).matches) pausedReason = "reduced-transparency";
		else if (canvasState.spicyOpen) pausedReason = "spicy-lyrics";
		else if (canvasState.sidebarPaused) pausedReason = "now-playing-sidebar";
		else if (document.hidden) pausedReason = "document-hidden";
		else if (!canvasState.focused) pausedReason = "window-unfocused";
		else if (perfFreezesMotion()) pausedReason = `perf:${perfProfile()}`;
		else if (!canvasState.active) pausedReason = "fallback-animated";
		else if (!Spicetify.Player.isPlaying?.()) pausedReason = "playback-paused";

		const report = {
			mode: backgroundMode(),
			performance: perfProfile(),
			source: canvasState.active ? canvasState.source : "fallback",
			active: canvasState.active,
			playing,
			pausedReason,
			focused: canvasState.focused,
			trackUri: canvasState.last.trackUri ?? canvasState.trackUri,
			found: canvasState.last.found,
			fromCache: canvasState.last.fromCache,
			fileId: canvasState.last.fileId,
			profile: canvasState.last.profile,
			segments: canvasState.last.segments,
			bytes: canvasState.last.bytes,
			albumId: canvasState.last.albumId,
			upc: canvasState.last.upc,
			motionFound: canvasState.last.motionFound,
			motionError: canvasState.last.motionError,
			cacheSize: canvasCache.size,
			cacheBytes: canvasCacheBytes,
			motionCacheSize: motionSignedUrls.size,
			videoReadyState: activeVideo?.readyState ?? 0,
			videoSize: activeVideo ? `${activeVideo.videoWidth}x${activeVideo.videoHeight}` : null,
			blur: canvasBlur(),
			dim: canvasDim(),
			spicyLyricsOpen: canvasState.spicyOpen,
			sidebarPaused: canvasState.sidebarPaused,
			keepBgWithSidebar: activeEngineConfig().keepBgWithSidebar,
			sidebarSynced: !!canvasState.sidebarSyncTarget,
			sidebarDriftMs: canvasState.sidebarSyncDriftMs,
			error: canvasState.last.error,
		};
		const statusLabel = report.active ? `${report.source} playing` : report.error || report.motionError ? `fallback (${report.error || report.motionError})` : "fallback (animated)";
		console.info("[GlassCanvas]", statusLabel, report);
		return report;
	}

	const WINDOW_STATE_SERVICE = "spotify.desktop.window_state_esperanto.proto.DesktopWindowState";
	const UPDATE_UI_SERVICE = "spotify.desktop.update_ui_esperanto.proto.DesktopUpdateUi";
	const WINDOW_STATE = { UNSPECIFIED: 0, NORMAL: 1, MAXIMIZED: 2, MINIMIZED: 3, HIDDEN: 4 };
	const windowControlsState = {
		active: false,
		initialized: false,
		activating: false,
		prebootHidden: false,
		reason: "pending",
		mountedIn: null,
		windowState: 0,
		tone: null,
		tones: [null, null, null],
		luminance: null,
		luminances: [null, null, null],
		source: null,
		tainted: false,
		lastZoom: null,
		dragFlushPending: false,
		el: null,
		btns: [],
		maxBtn: null,
		sub: null,
		transport: null,
		origSetVis: null,
		nativeApi: null,
		sampleCanvas: null,
		sampleCtx: null,
		sampleRaf: 0,
		sample: null,
		coverImg: null,
		coverUrl: null,
		rootObserver: null,
		appRootObserver: null,
		backdropObserver: null,
		observedAppRoot: null,
		observedBackdrop: null,
	};

	function platformCheck() {
		if (
			root.classList.contains("spotify__os--is-macos") ||
			root.classList.contains("spotify__os--is-linux") ||
			root.classList.contains("spotify__container--is-web") ||
			Spicetify.Platform?.operatingSystem === "macOS" ||
			Spicetify.Platform?.operatingSystem === "Linux" ||
			Spicetify.Platform?.container === "web"
		) {
			return "deny";
		}
		const ua = safe(() => navigator.userAgent) || "";
		const isWin =
			root.classList.contains("spotify__os--is-windows") ||
			Spicetify.Platform?.operatingSystem === "Windows" ||
			/\bWindows\b/i.test(ua);
		const isDesktop =
			root.classList.contains("spotify__container--is-desktop") ||
			Spicetify.Platform?.container === "desktop" ||
			typeof window.executeEsperantoCall === "function";
		if (isWin && isDesktop) return "allow";
		if (!isWin && ua && !/\bWindows\b/i.test(ua)) return "deny";
		return "wait";
	}

	function resolveRegistryService(description) {
		const registry = Spicetify.Platform?.Registry;
		const map = registry?._map;
		if (!map || typeof map.keys !== "function" || typeof registry?.resolve !== "function") return null;
		for (const sym of map.keys()) {
			if (sym?.description === description) {
				try {
					return registry.resolve(sym);
				} catch {
					return null;
				}
			}
		}
		return null;
	}

	function createDirectEsperantoTransport() {
		if (typeof window.executeEsperantoCall !== "function") return null;
		const encoder = new TextEncoder();
		const encodeFrame = (service, method, payload) => {
			const sBytes = encoder.encode(service);
			const mBytes = encoder.encode(method);
			const pBytes = payload instanceof Uint8Array ? payload : new Uint8Array(payload || 0);
			const buf = new Uint8Array(4 + sBytes.byteLength + 4 + mBytes.byteLength + 4 + pBytes.byteLength);
			const view = new DataView(buf.buffer, buf.byteOffset);
			let offset = 0;
			for (const part of [sBytes, mBytes, pBytes]) {
				view.setInt32(offset, part.byteLength, false);
				buf.set(part, offset + 4);
				offset += 4 + part.byteLength;
			}
			return buf.buffer;
		};
		const send = ({ service, method, payload }, persistent, onSuccess, onFailure) => {
			const token = window.executeEsperantoCall({
				request: encodeFrame(service, method, payload),
				persistent,
				onSuccess: (buf) => {
					if (buf instanceof ArrayBuffer) onSuccess(new Uint8Array(buf));
					else if (ArrayBuffer.isView(buf)) onSuccess(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength));
					else onFailure(new Error(`${service}.${method} invalid payload`));
				},
				onFailure: (code, msg) => onFailure(new Error(`${service}.${method} failed (${code}): ${msg}`)),
			});
			return {
				cancel: () => {
					if (typeof window.cancelEsperantoCall === "function") window.cancelEsperantoCall(token);
				},
			};
		};
		return {
			callSingle: (req) => new Promise((resolve, reject) => send(req, false, resolve, reject)),
			callStream: (req, onData) => send(req, true, onData, () => {}),
		};
	}

	function sendDirectButtonsVisibility(show) {
		const t = createDirectEsperantoTransport();
		if (!t) return null;
		// Proto3 SetButtonsVisibilityRequest: field 1 (bool showButtons) omitted when false -> empty bytes; [8, 1] when true.
		const payload = show ? new Uint8Array([8, 1]) : new Uint8Array(0);
		return t.callSingle({ service: UPDATE_UI_SERVICE, method: "SetButtonsVisibility", payload });
	}

	function rollbackPrebootWindowControls() {
		if (root.dataset) delete root.dataset.lmWcPreboot;
		if (!windowControlsState.prebootHidden) return;
		windowControlsState.prebootHidden = false;
		if (typeof windowControlsState.origSetVis === "function") {
			try {
				Promise.resolve(windowControlsState.origSetVis(true)).catch(() => {});
				return;
			} catch {}
		}
		const nativeApi = Spicetify?.Platform?.NativeAPI || resolveRegistryService("NativeAPI");
		if (typeof nativeApi?.setWindowButtonsVisibility === "function") {
			try {
				Promise.resolve(nativeApi.setWindowButtonsVisibility(true)).catch(() => {});
				return;
			} catch {}
		}
		safe(() => sendDirectButtonsVisibility(true)?.catch?.(() => {}));
	}

	// Runs synchronously at t=0ms before Spotify boots UI/NotifyViewLoaded, performs a single loop-guarded reload once per
	// cold Windows Desktop launch so CEF releases the top-right native mouse-move hit-test region immediately on first open.
	function prebootWindowControls() {
		if (
			root.classList.contains("spotify__os--is-macos") ||
			root.classList.contains("spotify__os--is-linux") ||
			root.classList.contains("spotify__container--is-web")
		) {
			return false;
		}
		if (typeof window.executeEsperantoCall !== "function") return false;
		const ua = safe(() => navigator.userAgent) || "";
		if (!/\bWindows\b/i.test(ua)) return false;
		if (root.dataset) root.dataset.lmWcPreboot = "1";
		windowControlsState.prebootHidden = true;
		const req = sendDirectButtonsVisibility(false);
		req?.then?.(() => {
			try {
				if (sessionStorage.getItem("lm-wc-cold-boot") === "1") return;
				const now = Date.now();
				const lastAt = Number(localStorage.getItem("lcl-wc-last-reload") || 0);
				if (Number.isFinite(lastAt) && now - lastAt < 10000) {
					sessionStorage.setItem("lm-wc-cold-boot", "1");
					return;
				}
				sessionStorage.setItem("lm-wc-cold-boot", "1");
				localStorage.setItem("lcl-wc-last-reload", String(now));
				window.location?.reload?.();
			} catch {}
		}).catch?.(() => {});
		return true;
	}

	function encodeWindowStateReq(state) {
		return new Uint8Array(state ? [8, state] : []);
	}

	function decodeWindowStateRes(bytes) {
		const buf = bytes instanceof Uint8Array
			? bytes
			: ArrayBuffer.isView(bytes)
				? new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength)
				: bytes instanceof ArrayBuffer
					? new Uint8Array(bytes)
					: null;
		if (!buf || !buf.length) return 0;
		let pos = 0;
		while (pos < buf.length) {
			let tag = 0;
			let shift = 0;
			while (pos < buf.length) {
				const b = buf[pos++];
				tag |= (b & 0x7f) << shift;
				if (!(b & 0x80)) break;
				shift += 7;
			}
			const field = tag >>> 3;
			const wire = tag & 7;
			if (wire === 0) {
				let val = 0;
				shift = 0;
				while (pos < buf.length) {
					const b = buf[pos++];
					val |= (b & 0x7f) << shift;
					if (!(b & 0x80)) break;
					shift += 7;
				}
				if (field === 1) return val;
			} else if (wire === 2) {
				let len = 0;
				shift = 0;
				while (pos < buf.length) {
					const b = buf[pos++];
					len |= (b & 0x7f) << shift;
					if (!(b & 0x80)) break;
					shift += 7;
				}
				pos += len;
			} else if (wire === 5) {
				pos += 4;
			} else if (wire === 1) {
				pos += 8;
			} else {
				break;
			}
		}
		return 0;
	}

	function buildWindowControlSvg(buildContent) {
		const SVG_NS = "http://www.w3.org/2000/svg";
		const make = (tag, attrs) => {
			const node = typeof document.createElementNS === "function"
				? document.createElementNS(SVG_NS, tag)
				: document.createElement(tag);
			if (attrs) {
				for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
			}
			return node;
		};
		const svg = make("svg", { viewBox: "0 0 12 12", width: "12", height: "12", "aria-hidden": "true" });
		buildContent(svg, make);
		return svg;
	}

	function initWindowControls(attempt = 0) {
		if (windowControlsState.initialized || windowControlsState.activating) return;
		const plat = platformCheck();
		if (plat === "deny") {
			windowControlsState.reason = "non-windows-or-web";
			safe(rollbackPrebootWindowControls);
			return;
		}
		const nativeApi = Spicetify.Platform?.NativeAPI || resolveRegistryService("NativeAPI");
		const regTransport = resolveRegistryService("EsperantoTransport");
		const transport = typeof regTransport?.callSingle === "function"
			? regTransport
			: createDirectEsperantoTransport();
		const apisReady = plat === "allow" &&
			typeof nativeApi?.setWindowButtonsVisibility === "function" &&
			typeof transport?.callSingle === "function";
		const navRight = apisReady ? document.querySelector(".main-globalNav-contentRight") : null;
		if (!apisReady || !navRight) {
			if (attempt < 60) {
				windowControlsState.reason = apisReady ? "waiting-nav" : "waiting-api";
				setTimeout(() => safe(() => initWindowControls(attempt + 1)), 250);
			} else {
				windowControlsState.reason = plat === "wait"
					? "non-windows-or-web"
					: apisReady
						? "nav-unavailable"
						: "api-unavailable";
				safe(rollbackPrebootWindowControls);
			}
			return;
		}

		windowControlsState.activating = true;
		windowControlsState.nativeApi = nativeApi;
		windowControlsState.transport = transport;
		const callWindowState = (method, payload = new Uint8Array(0)) =>
			transport.callSingle({ service: WINDOW_STATE_SERVICE, method, payload });

		const syncMaxButton = (stateCode) => {
			if (stateCode) windowControlsState.windowState = stateCode;
			const maxBtn = windowControlsState.maxBtn;
			if (!maxBtn) return;
			const isMax = windowControlsState.windowState === WINDOW_STATE.MAXIMIZED;
			if (isMax) maxBtn.dataset.maximized = "1";
			else delete maxBtn.dataset.maximized;
			const label = isMax ? "Restore" : "Maximize";
			maxBtn.setAttribute("aria-label", label);
			maxBtn.setAttribute("title", label);
		};

		// Toggles -webkit-app-region across a frame boundary so CEF recalculates non-client draggable hit-test regions on cold launch.
		const invalidateDragRegions = () => {
			if (windowControlsState.dragFlushPending) return;
			const dragEl = document.querySelector?.(".body-drag-top");
			if (!dragEl?.style) return;
			windowControlsState.dragFlushPending = true;
			dragEl.style.setProperty("-webkit-app-region", "none", "important");
			void dragEl.offsetHeight;
			const restore = () => {
				windowControlsState.dragFlushPending = false;
				dragEl.style.removeProperty?.("-webkit-app-region");
				void dragEl.offsetHeight;
			};
			if (typeof requestAnimationFrame === "function") {
				requestAnimationFrame(restore);
			} else {
				setTimeout(restore, 16);
			}
		};

		const syncWindowControlsZoom = () => {
			const appRoot = document.querySelector(".Root");
			let zoom = "";
			if (appRoot) {
				zoom = appRoot.style?.getPropertyValue?.("--zoom-level")?.trim() || "";
				if (!zoom && typeof getComputedStyle === "function") {
					zoom = getComputedStyle(appRoot).getPropertyValue("--zoom-level").trim();
				}
			}
			const parsed = parseFloat(zoom);
			const nextZoom = Number.isFinite(parsed) && parsed > 0 ? String(parsed) : "100";
			if (windowControlsState.lastZoom === nextZoom) return;
			windowControlsState.lastZoom = nextZoom;
			root.style?.setProperty?.("--lm-zoom-level", nextZoom);
			invalidateDragRegions();
		};

		const getSampleCtx = () => {
			if (windowControlsState.sampleCtx) return windowControlsState.sampleCtx;
			if (typeof document.createElement !== "function") return null;
			const c = document.createElement("canvas");
			c.width = 18;
			c.height = 6;
			windowControlsState.sampleCanvas = c;
			windowControlsState.sampleCtx =
				safe(() => c.getContext?.("2d", { willReadFrequently: true })) ||
				safe(() => c.getContext?.("2d")) ||
				null;
			return windowControlsState.sampleCtx;
		};

		const clamp01 = (v) => Math.max(0, Math.min(1, v));
		const blendOver = (rgb, ov, a) => {
			const k = clamp01(a);
			return [
				rgb[0] * (1 - k) + ov[0] * k,
				rgb[1] * (1 - k) + ov[1] * k,
				rgb[2] * (1 - k) + ov[2] * k,
			];
		};
		const applyBrightness = (rgb, b) => [clamp01(rgb[0] * b), clamp01(rgb[1] * b), clamp01(rgb[2] * b)];
		const applyContrast = (rgb, c) => [
			clamp01((rgb[0] - 0.5) * c + 0.5),
			clamp01((rgb[1] - 0.5) * c + 0.5),
			clamp01((rgb[2] - 0.5) * c + 0.5),
		];

		const drawCoverRegion = (ctx, src, sw, sh, vw, vh, rx, ry, rw, rh, scaleFactor = 1) => {
			if (!(sw > 0 && sh > 0 && vw > 0 && vh > 0 && rw > 0 && rh > 0)) return false;
			const coverScale = Math.max(vw / sw, vh / sh) * scaleFactor;
			if (!(coverScale > 0)) return false;
			const drawW = sw * coverScale;
			const drawH = sh * coverScale;
			const offX = (vw - drawW) / 2;
			const offY = (vh - drawH) / 2;
			const sx = Math.max(0, Math.min(sw - 1, (rx - offX) / coverScale));
			const sy = Math.max(0, Math.min(sh - 1, (ry - offY) / coverScale));
			const sW = Math.max(1, Math.min(sw - sx, rw / coverScale));
			const sH = Math.max(1, Math.min(sh - sy, rh / coverScale));
			try {
				ctx.clearRect?.(0, 0, 18, 6);
				ctx.drawImage(src, sx, sy, sW, sH, 0, 0, 18, 6);
				return true;
			} catch {
				return false;
			}
		};

		const readZoneRgbs = (ctx) => {
			try {
				const imgData = ctx.getImageData(0, 0, 18, 6);
				const d = imgData?.data;
				if (!d || !d.length) return null;
				const sums = [0, 0, 0, 0, 0, 0, 0, 0, 0];
				const counts = [0, 0, 0];
				const totalPixels = d.length / 4;
				const cols = totalPixels === 108 ? 18 : Math.max(3, Math.floor(totalPixels / 6));
				for (let p = 0; p < totalPixels; p++) {
					const x = p % cols;
					const zone = Math.min(2, Math.floor((x * 3) / cols));
					const o = p * 4;
					const base = zone * 3;
					sums[base] += d[o];
					sums[base + 1] += d[o + 1];
					sums[base + 2] += d[o + 2];
					counts[zone]++;
				}
				windowControlsState.tainted = false;
				return [0, 1, 2].map((z) => {
					const inv = 1 / ((counts[z] || 1) * 255);
					const base = z * 3;
					return [sums[base] * inv, sums[base + 1] * inv, sums[base + 2] * inv];
				});
			} catch {
				windowControlsState.sampleCanvas = null;
				windowControlsState.sampleCtx = null;
				windowControlsState.tainted = true;
				return null;
			}
		};

		const ensureCoverSampleImage = (url) => {
			if (!url) {
				windowControlsState.coverUrl = null;
				windowControlsState.coverImg = null;
				return null;
			}
			if (windowControlsState.coverUrl === url) return windowControlsState.coverImg;
			windowControlsState.coverUrl = url;
			windowControlsState.coverImg = null;
			if (typeof Image !== "function") return null;
			const img = new Image();
			img.crossOrigin = "anonymous";
			img.onload = () => {
				if (windowControlsState.coverUrl !== url) return;
				windowControlsState.coverImg = img;
				sampleWindowControlsTone();
			};
			img.onerror = () => {
				if (windowControlsState.coverUrl === url) windowControlsState.coverImg = null;
			};
			img.src = url;
			return null;
		};

		const computeSampledRgbs = (wrap) => {
			const ctx = getSampleCtx();
			if (!ctx) return null;
			const backdropEl = document.getElementById("lm-backdrop");
			if (!backdropEl) return null;
			const vw = Math.max(1, window.innerWidth || root.clientWidth || 1280);
			const vh = Math.max(1, window.innerHeight || root.clientHeight || 720);
			const rawRect = safe(() => wrap?.getBoundingClientRect?.());
			const rect = rawRect && rawRect.width > 0 && rawRect.height > 0
				? rawRect
				: { left: Math.max(0, vw - 135), top: 0, width: 135, height: 60 };
			const rx = rect.left;
			const ry = rect.top + Math.min(8, rect.height * 0.15);
			const rw = rect.width;
			const rh = Math.max(12, rect.height - (ry - rect.top));

			const isLight = root.dataset.lmTheme === "light";
			const isClear = root.dataset.lmPanels === "clear";
			const solidSurfaces = typeof matchMedia === "function" && !!safe(() => matchMedia(SOLID_SURFACES_QUERY)?.matches);
			const rootStyle = typeof getComputedStyle === "function" ? safe(() => getComputedStyle(root)) : null;

			let rgbs = null;
			let source = "fallback";

			if (backdropEl.classList.contains("lm-canvas-active") && !backdropEl.classList.contains("lm-canvas-spicy-hidden")) {
				const fpsCanvas = backdropEl.querySelector(".lm-backdrop-video-wrap.lm-video-fps-capped .lm-backdrop-video-fps");
				const slotVideo = canvasState.videos?.[canvasState.slot];
				const video = (slotVideo && slotVideo.readyState >= 2 && slotVideo.videoWidth > 0 ? slotVideo : null) ||
					backdropEl.querySelector(".lm-backdrop-video.is-visible") ||
					slotVideo;
				const src = fpsCanvas && fpsCanvas.width > 0 && fpsCanvas.height > 0
					? fpsCanvas
					: (video && video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0 ? video : null);
				const blurNumRaw = parseFloat(rootStyle?.getPropertyValue("--lm-canvas-blur-num"));
				const overscanRaw = parseFloat(rootStyle?.getPropertyValue("--lm-canvas-overscan"));
				const blurNum = Number.isFinite(blurNumRaw) ? blurNumRaw : 20;
				const overscan = Number.isFinite(overscanRaw) ? overscanRaw : 0.002;
				const isSharp = root.dataset.lmCanvasTier === "sharp";
				if (src) {
					const sw = src === fpsCanvas ? src.width : src.videoWidth;
					const sh = src === fpsCanvas ? src.height : src.videoHeight;
					const scaleFactor = isSharp ? 1 : 1 + blurNum * overscan;
					if (drawCoverRegion(ctx, src, sw, sh, vw, vh, rx, ry, rw, rh, scaleFactor)) {
						rgbs = readZoneRgbs(ctx);
						if (rgbs) source = src === fpsCanvas ? "canvas-fps" : "canvas-video";
					}
				}
				if (!rgbs && state.backdropUrl) {
					const coverImg = ensureCoverSampleImage(state.backdropUrl);
					if (coverImg && coverImg.complete && coverImg.naturalWidth > 0) {
						const coverCtx = getSampleCtx();
						if (coverCtx && drawCoverRegion(coverCtx, coverImg, coverImg.naturalWidth, coverImg.naturalHeight, vw, vh, rx, ry, rw, rh, 1.3)) {
							rgbs = readZoneRgbs(coverCtx);
							if (rgbs) source = "cover";
						}
					}
				}
				if (rgbs) {
					const dimRaw = parseFloat(rootStyle?.getPropertyValue("--lm-canvas-dim"));
					const canvasDim = Number.isFinite(dimRaw) ? clamp01(dimRaw) : 0.35;
					rgbs = rgbs.map((rgb) => {
						if (isLight && isClear && !solidSurfaces) {
							return blendOver(applyBrightness(applyContrast(rgb, 0.45), 1.65), [1, 1, 1], canvasDim);
						}
						if (isLight) {
							return blendOver(blendOver(rgb, [0, 0, 0], canvasDim), [1, 1, 1], 0.5);
						}
						return blendOver(rgb, [0, 0, 0], canvasDim);
					});
				}
			} else if (backdropEl.classList.contains("lm-vivy-active")) {
				const vivyCanvas = backdropEl.querySelector(".lm-backdrop-vivy-host canvas");
				if (vivyCanvas && vivyCanvas.width > 0 && vivyCanvas.height > 0) {
					try {
						const cw = vivyCanvas.width;
						const ch = vivyCanvas.height;
						const sx = Math.max(0, Math.min(cw - 1, (rx / vw) * cw));
						const sy = Math.max(0, Math.min(ch - 1, (ry / vh) * ch));
						const sW = Math.max(1, Math.min(cw - sx, (rw / vw) * cw));
						const sH = Math.max(1, Math.min(ch - sy, (rh / vh) * ch));
						const coverImg = backdropEl.classList.contains("lm-vivy-transparent")
							? ensureCoverSampleImage(state.backdropUrl)
							: null;
						if (coverImg && coverImg.complete && coverImg.naturalWidth > 0) {
							drawCoverRegion(ctx, coverImg, coverImg.naturalWidth, coverImg.naturalHeight, vw, vh, rx, ry, rw, rh, 1.3);
						} else {
							ctx.fillStyle = isLight ? "rgb(242,242,247)" : "rgb(0,0,0)";
							ctx.fillRect(0, 0, 18, 6);
						}
						ctx.drawImage(vivyCanvas, sx, sy, sW, sH, 0, 0, 18, 6);
						rgbs = readZoneRgbs(ctx);
						if (rgbs) {
							source = "vivy";
							const vDimRaw = parseFloat(rootStyle?.getPropertyValue("--lm-vivy-dim"));
							const vivyDim = Number.isFinite(vDimRaw) ? clamp01(vDimRaw) : 0.35;
							rgbs = rgbs.map((rgb) => {
								let out = applyBrightness(rgb, 1 - vivyDim * 0.78);
								if (isLight && !(isClear && !solidSurfaces)) {
									out = blendOver(out, [1, 1, 1], 0.5);
								}
								return out;
							});
						}
					} catch {
						windowControlsState.sampleCanvas = null;
						windowControlsState.sampleCtx = null;
						rgbs = null;
					}
				}
			} else if (backdropEl.classList.contains("lm-kawarp")) {
				const kwCanvas = backdropEl.querySelector(".lm-backdrop-canvas");
				if (kwCanvas && kwCanvas.width > 0 && kwCanvas.height > 0) {
					try {
						const cw = kwCanvas.width;
						const ch = kwCanvas.height;
						const sx = Math.max(0, Math.min(cw - 1, (rx / vw) * cw));
						const sy = Math.max(0, Math.min(ch - 1, (ry / vh) * ch));
						const sW = Math.max(1, Math.min(cw - sx, (rw / vw) * cw));
						const sH = Math.max(1, Math.min(ch - sy, (rh / vh) * ch));
						ctx.clearRect?.(0, 0, 18, 6);
						ctx.drawImage(kwCanvas, sx, sy, sW, sH, 0, 0, 18, 6);
						rgbs = readZoneRgbs(ctx);
						if (rgbs) {
							source = "kawarp";
							rgbs = rgbs.map((rgb) => {
								if (!isLight) {
									return applyBrightness(rgb, isClear && !solidSurfaces ? 0.6 : 0.65);
								}
								if (isClear && !solidSurfaces) {
									return applyBrightness(applyContrast(rgb, 0.4), 1.7);
								}
								return blendOver(rgb, [1, 1, 1], 0.5);
							});
						}
					} catch {
						windowControlsState.sampleCanvas = null;
						windowControlsState.sampleCtx = null;
						rgbs = null;
					}
				}
			} else if (state.backdropUrl) {
				const coverImg = ensureCoverSampleImage(state.backdropUrl);
				if (coverImg && coverImg.complete && coverImg.naturalWidth > 0) {
					if (drawCoverRegion(ctx, coverImg, coverImg.naturalWidth, coverImg.naturalHeight, vw, vh, rx, ry, rw, rh, 1.3)) {
						rgbs = readZoneRgbs(ctx);
						if (rgbs) {
							source = "cover";
							rgbs = rgbs.map((rgb) => {
								if (!isLight) {
									return isClear && !solidSurfaces ? applyBrightness(rgb, 0.6) : blendOver(rgb, [0, 0, 0], 0.45);
								}
								if (isClear && !solidSurfaces) {
									return applyBrightness(applyContrast(rgb, 0.4), 1.7);
								}
								return blendOver(rgb, [1, 1, 1], 0.5);
							});
						}
					}
				}
			}

			windowControlsState.source = source;
			if (!rgbs) return null;

			if (document.querySelector('[data-lm-settings-overlay="1"]:not([data-lm-peek-hide="1"])')) {
				const modalAlpha = isLight ? 0.16 : 0.3;
				rgbs = rgbs.map((rgb) => blendOver(rgb, [0, 0, 0], modalAlpha));
			}
			return rgbs;
		};

		const sampleWindowControlsTone = () => {
			const wrap = windowControlsState.el;
			if (!wrap) return;
			const btns = windowControlsState.btns;
			const rgbs = safe(() => computeSampledRgbs(wrap));
			if (!rgbs) {
				const fallbackTone = root.dataset.lmTheme === "light" ? "light" : "dark";
				windowControlsState.luminance = null;
				windowControlsState.luminances = [null, null, null];
				windowControlsState.source = "fallback";
				for (let i = 0; i < 3; i++) {
					if (windowControlsState.tones[i] !== fallbackTone || btns[i]?.dataset.lmTone !== fallbackTone) {
						windowControlsState.tones[i] = fallbackTone;
						if (btns[i]) btns[i].dataset.lmTone = fallbackTone;
					}
				}
				if (windowControlsState.tone !== fallbackTone || wrap.dataset.lmTone !== fallbackTone) {
					windowControlsState.tone = fallbackTone;
					wrap.dataset.lmTone = fallbackTone;
				}
				syncSampleLoop();
				return;
			}
			const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
			let lumSum = 0;
			let lightCount = 0;
			for (let i = 0; i < 3; i++) {
				const rgb = rgbs[i];
				const lum = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
				lumSum += lum;
				const prev = windowControlsState.tones[i];
				const nextTone = prev === "dark"
					? (lum >= 0.195 ? "light" : "dark")
					: prev === "light"
						? (lum <= 0.165 ? "dark" : "light")
						: (lum >= 0.18 ? "light" : "dark");
				if (nextTone === "light") lightCount++;
				windowControlsState.luminances[i] = Math.round(lum * 1000) / 1000;
				if (windowControlsState.tones[i] !== nextTone || btns[i]?.dataset.lmTone !== nextTone) {
					windowControlsState.tones[i] = nextTone;
					if (btns[i]) btns[i].dataset.lmTone = nextTone;
				}
			}
			windowControlsState.luminance = Math.round((lumSum / 3) * 1000) / 1000;
			const summaryTone = lightCount >= 2 ? "light" : "dark";
			if (windowControlsState.tone !== summaryTone || wrap.dataset.lmTone !== summaryTone) {
				windowControlsState.tone = summaryTone;
				wrap.dataset.lmTone = summaryTone;
			}
			syncSampleLoop();
		};

		const isLiveBackdropMotion = () => {
			const wrap = windowControlsState.el;
			if (!wrap || document.hidden || wrap.dataset.lmFullscreen || wrap.dataset.lmAutoHidden) return false;
			const backdropEl = document.getElementById("lm-backdrop");
			if (!backdropEl) return false;
			if (backdropEl.classList.contains("lm-canvas-active") && !backdropEl.classList.contains("lm-canvas-spicy-hidden")) {
				const slotVideo = canvasState.videos?.[canvasState.slot];
				const video = (slotVideo && slotVideo.readyState >= 2 ? slotVideo : null) || backdropEl.querySelector(".lm-backdrop-video.is-visible") || slotVideo;
				return Boolean(video && !video.paused && video.readyState >= 2);
			}
			if (backdropEl.classList.contains("lm-vivy-active")) return true;
			if (backdropEl.classList.contains("lm-kawarp")) return Boolean(state.kawarp?.isPlaying);
			return false;
		};

		const syncSampleLoop = () => {
			if (isLiveBackdropMotion()) {
				if (!windowControlsState.sampleRaf) {
					const tick = () => {
						windowControlsState.sampleRaf = 0;
						if (!isLiveBackdropMotion()) return;
						safe(sampleWindowControlsTone);
					};
					windowControlsState.sampleRaf = typeof requestAnimationFrame === "function"
						? requestAnimationFrame(tick)
						: setTimeout(tick, 16);
				}
			} else if (windowControlsState.sampleRaf) {
				if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(windowControlsState.sampleRaf);
				else if (typeof clearTimeout === "function") clearTimeout(windowControlsState.sampleRaf);
				windowControlsState.sampleRaf = 0;
			}
		};

		windowControlsState.sample = sampleWindowControlsTone;

		const clearHover = () => {
			for (const b of windowControlsState.btns) b.classList?.remove("is-hovered");
		};

		const hideNative = () => {
			if (document.fullscreenElement || !windowControlsState.origSetVis) return;
			return windowControlsState.origSetVis(false);
		};

		const ensureObservers = () => {
			if (typeof MutationObserver !== "function") return;
			const appRoot = document.querySelector(".Root");
			if (appRoot && windowControlsState.observedAppRoot !== appRoot) {
				windowControlsState.appRootObserver?.disconnect();
				const appRootObs = new MutationObserver(() => safe(syncWindowControlsZoom));
				appRootObs.observe(appRoot, { attributes: true, attributeFilter: ["style"] });
				windowControlsState.appRootObserver = appRootObs;
				windowControlsState.observedAppRoot = appRoot;
				syncWindowControlsZoom();
			}
			const backdropEl = document.getElementById("lm-backdrop");
			if (backdropEl && windowControlsState.observedBackdrop !== backdropEl) {
				windowControlsState.backdropObserver?.disconnect();
				const bdObs = new MutationObserver(() => safe(sampleWindowControlsTone));
				bdObs.observe(backdropEl, { attributes: true, attributeFilter: ["class"] });
				windowControlsState.backdropObserver = bdObs;
				windowControlsState.observedBackdrop = backdropEl;
				safe(sampleWindowControlsTone);
			}
		};

		const mountControls = () => {
			const wrap = windowControlsState.el;
			if (!wrap) return false;
			const useBody = root.dataset.lclOs === "1" && root.dataset.lclPortal !== "1";
			const target = useBody ? document.body : document.querySelector(".main-globalNav-contentRight");
			let mountedNow = false;
			if (target && wrap.parentElement !== target) {
				target.appendChild(wrap);
				windowControlsState.mountedIn = useBody ? "osShell" : "globalNav";
				mountedNow = true;
			}
			syncWindowControlsZoom();
			ensureObservers();
			if (mountedNow) invalidateDragRegions();
			return mountedNow;
		};
		windowControlsState.mount = mountControls;

		const patchControlMessageApi = () => {
			const ctrlApi = Spicetify.Platform?.ControlMessageAPI || resolveRegistryService("ControlMessageAPI");
			if (!ctrlApi) return;
			if (typeof ctrlApi.setTitlebarHeight === "function" && !ctrlApi._lmOrigSetTitlebarHeight) {
				const origSetHeight = ctrlApi.setTitlebarHeight.bind(ctrlApi);
				ctrlApi._lmOrigSetTitlebarHeight = origSetHeight;
				ctrlApi.setTitlebarHeight = async (h) => {
					const res = await origSetHeight(h);
					safe(hideNative);
					safe(invalidateDragRegions);
					return res;
				};
			}
			if (typeof ctrlApi.notifyViewLoaded === "function" && !ctrlApi._lmOrigNotifyViewLoaded) {
				const origNotify = ctrlApi.notifyViewLoaded.bind(ctrlApi);
				ctrlApi._lmOrigNotifyViewLoaded = origNotify;
				ctrlApi.notifyViewLoaded = async (uri) => {
					const res = await origNotify(uri);
					safe(mountControls);
					safe(hideNative);
					safe(invalidateDragRegions);
					safe(sampleWindowControlsTone);
					return res;
				};
			}
		};

		(async () => {
			let initialState = 0;
			try {
				const res = await callWindowState("GetWindowState");
				initialState = decodeWindowStateRes(res);
			} catch {
				windowControlsState.activating = false;
				if (attempt < 60) {
					windowControlsState.reason = "retrying-ipc";
					setTimeout(() => safe(() => initWindowControls(attempt + 1)), 350);
				} else {
					windowControlsState.reason = "ipc-failed";
					safe(rollbackPrebootWindowControls);
				}
				return;
			}

			const origSetVis = nativeApi._lmOrigSetWindowButtonsVisibility || nativeApi.setWindowButtonsVisibility.bind(nativeApi);
			try {
				await origSetVis(false);
			} catch {
				windowControlsState.activating = false;
				if (attempt < 60) {
					windowControlsState.reason = "retrying-ipc";
					setTimeout(() => safe(() => initWindowControls(attempt + 1)), 350);
				} else {
					windowControlsState.reason = "ipc-failed";
					safe(rollbackPrebootWindowControls);
				}
				return;
			}

			windowControlsState.origSetVis = origSetVis;
			nativeApi._lmOrigSetWindowButtonsVisibility = origSetVis;
			nativeApi.setWindowButtonsVisibility = async (show) => {
				const wrap = windowControlsState.el;
				if (wrap) {
					if (show === false) wrap.dataset.lmAutoHidden = "1";
					else delete wrap.dataset.lmAutoHidden;
				}
				return origSetVis(false);
			};

			document.getElementById("lm-window-controls")?.remove();
			const wrap = document.createElement("div");
			wrap.id = "lm-window-controls";
			wrap.className = "lm-window-controls link-subtle";
			wrap.setAttribute("role", "group");
			wrap.setAttribute("aria-label", "Window controls");

			const mkBtn = (cls, label, buildSvg, onClick) => {
				const btn = document.createElement("button");
				btn.type = "button";
				btn.className = `lm-wc-btn ${cls}`;
				btn.setAttribute("aria-label", label);
				btn.setAttribute("title", label);
				btn.appendChild(buildWindowControlSvg(buildSvg));
				btn.addEventListener("pointerenter", () => btn.classList?.add("is-hovered"));
				btn.addEventListener("pointerleave", () => btn.classList?.remove("is-hovered"));
				btn.addEventListener("pointercancel", () => btn.classList?.remove("is-hovered"));
				btn.addEventListener("click", (e) => {
					e.stopPropagation();
					onClick();
				});
				return btn;
			};

			const minBtn = mkBtn(
				"lm-wc-min",
				"Minimize",
				(svg, make) => svg.appendChild(make("line", { x1: "1.5", y1: "6", x2: "10.5", y2: "6" })),
				() => safe(() => callWindowState("SetWindowState", encodeWindowStateReq(WINDOW_STATE.MINIMIZED))),
			);

			const maxBtn = mkBtn(
				"lm-wc-max",
				"Maximize",
				(svg, make) => {
					const maxGroup = make("g", { class: "lm-wc-icon-max" });
					maxGroup.appendChild(make("rect", { x: "2", y: "2", width: "8", height: "8", rx: "1.2" }));
					const restoreGroup = make("g", { class: "lm-wc-icon-restore" });
					restoreGroup.appendChild(make("path", { d: "M4 2.5h5.2a.8.8 0 0 1 .8.8V8.5M2 4.5h6.5v5.5H2z" }));
					svg.appendChild(maxGroup);
					svg.appendChild(restoreGroup);
				},
				async () => {
					let cur = windowControlsState.windowState;
					if (!cur) {
						try {
							cur = decodeWindowStateRes(await callWindowState("GetWindowState"));
						} catch {}
					}
					const next = cur === WINDOW_STATE.MAXIMIZED ? WINDOW_STATE.NORMAL : WINDOW_STATE.MAXIMIZED;
					syncMaxButton(next);
					try {
						await callWindowState("SetWindowState", encodeWindowStateReq(next));
					} catch {}
				},
			);

			const closeBtn = mkBtn(
				"lm-wc-close",
				"Close",
				(svg, make) => svg.appendChild(make("path", { d: "M2 2L10 10M10 2L2 10" })),
				() => safe(() => callWindowState("CloseWindow")),
			);

			wrap.appendChild(minBtn);
			wrap.appendChild(maxBtn);
			wrap.appendChild(closeBtn);

			windowControlsState.el = wrap;
			windowControlsState.btns = [minBtn, maxBtn, closeBtn];
			windowControlsState.maxBtn = maxBtn;
			syncMaxButton(initialState || WINDOW_STATE.NORMAL);
			if (document.fullscreenElement) wrap.dataset.lmFullscreen = "1";

			mountControls();
			patchControlMessageApi();
			setRootDataIfChanged("lmWindowControls", "1");
			if (root.dataset) delete root.dataset.lmWcPreboot;
			windowControlsState.prebootHidden = false;
			safe(hideNative);
			safe(invalidateDragRegions);
			sampleWindowControlsTone();
			windowControlsState.initialized = true;
			windowControlsState.activating = false;
			windowControlsState.active = true;
			windowControlsState.reason = "active";

			if (typeof MutationObserver === "function") {
				windowControlsState.rootObserver?.disconnect();
				const rootObs = new MutationObserver(() => safe(sampleWindowControlsTone));
				rootObs.observe(root, { attributes: true, attributeFilter: ["data-lm-theme", "data-lm-panels", "data-lm-bg", "data-lm-canvas-tier"] });
				windowControlsState.rootObserver = rootObs;
			}

			syncSampleLoop();

			if (typeof transport.callStream === "function") {
				try {
					windowControlsState.sub = transport.callStream(
						{ service: WINDOW_STATE_SERVICE, method: "SubscribeWindowState", payload: new Uint8Array(0) },
						(bytes) => syncMaxButton(decodeWindowStateRes(bytes)),
					);
				} catch {}
			}

			document.addEventListener("fullscreenchange", () => {
				if (!windowControlsState.el) return;
				if (document.fullscreenElement) {
					windowControlsState.el.dataset.lmFullscreen = "1";
					clearHover();
					syncSampleLoop();
				} else {
					delete windowControlsState.el.dataset.lmFullscreen;
					safe(mountControls);
					safe(hideNative);
					safe(invalidateDragRegions);
					safe(sampleWindowControlsTone);
				}
			});

			document.addEventListener("visibilitychange", () => {
				if (document.hidden) {
					clearHover();
					syncSampleLoop();
				} else {
					safe(mountControls);
					safe(hideNative);
					safe(invalidateDragRegions);
					safe(sampleWindowControlsTone);
				}
			});

			window.addEventListener?.("focus", () => {
				safe(mountControls);
				safe(hideNative);
				safe(invalidateDragRegions);
				safe(sampleWindowControlsTone);
			});

			window.addEventListener?.("blur", clearHover);

			window.addEventListener?.("resize", () => {
				safe(mountControls);
				safe(syncWindowControlsZoom);
				safe(invalidateDragRegions);
				safe(sampleWindowControlsTone);
			});

			Spicetify.Player?.addEventListener?.("songchange", () => safe(sampleWindowControlsTone));
			Spicetify.Player?.addEventListener?.("onplaypause", () => safe(sampleWindowControlsTone));
			Spicetify.Platform?.History?.listen?.(() => {
				safe(mountControls);
				safe(sampleWindowControlsTone);
			});

			for (const ms of [400, 1500]) {
				setTimeout(() => {
					safe(mountControls);
					safe(hideNative);
					safe(invalidateDragRegions);
					safe(sampleWindowControlsTone);
				}, ms);
			}
		})();
	}

	// ===================================================================== GlassCanvasLauncher — Soft Studio OS
	const LCL_ICONS = {
		listen: '<svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 8.2 9 3l6.2 5.2v6.1a1.1 1.1 0 0 1-1.1 1.1H3.9a1.1 1.1 0 0 1-1.1-1.1V8.2Z"/></svg>',
		library: '<svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 3.5v11M7.5 3.5v11M11.8 3.9l2.8 10.6"/></svg>',
		search: '<svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5"/><path d="m12 12 3.2 3.2"/></svg>',
		sliders: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11"/><circle cx="6" cy="4.5" r="1.5" fill="currentColor"/><circle cx="10.5" cy="8" r="1.5" fill="currentColor"/><circle cx="7" cy="11.5" r="1.5" fill="currentColor"/></svg>',
		play: '<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M4.2 2.8v10.4L13 8 4.2 2.8Z"/></svg>',
		pause: '<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="3.5" y="2.8" width="3.2" height="10.4" rx="1"/><rect x="9.3" y="2.8" width="3.2" height="10.4" rx="1"/></svg>',
		prev: '<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="2.6" y="3" width="1.9" height="10" rx="0.8"/><path d="M13.2 3.2v9.6L5.3 8l7.9-4.8Z"/></svg>',
		next: '<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="11.5" y="3" width="1.9" height="10" rx="0.8"/><path d="M2.8 3.2v9.6L10.7 8 2.8 3.2Z"/></svg>',
		shuffle: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4.5h2.5l6.5 7H14M12 9.5l2 2-2 2M2 11.5h2.5l2-2.2M10 4.5H14M12 2.5l2 2-2 2"/></svg>',
		repeat: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.5 2.5l2 2-2 2M2.5 8V6.5a2 2 0 0 1 2-2h9M4.5 13.5l-2-2 2-2M13.5 8v1.5a2 2 0 0 1-2 2h-9"/></svg>',
		heart: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 13.4s-5.2-3.2-5.2-6.9A3 3 0 0 1 8 4.4a3 3 0 0 1 5.2 2.1c0 3.7-5.2 6.9-5.2 6.9Z"/></svg>',
		back: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.2 5.2 8l4.8 4.8"/></svg>',
		chevronUp: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 10 4-4 4 4"/></svg>',
		vol: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h2.5L9 3v10L5.5 10H3V6ZM11.5 5.5a3.5 3.5 0 0 1 0 5"/></svg>',
		close: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>',
		refresh: '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.3-3.4M13 3.2v2.4h-2.4"/></svg>',
		chevronRight: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>',
		lyrics: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 4h10M3 8h7M3 12h9"/></svg>',
		queue: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5h8M2.5 8h8M2.5 11.5h5M11.5 9.2l2.6 1.6-2.6 1.6V9.2Z"/></svg>',
		plus: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 5.2v5.6M5.2 8h5.6"/></svg>',
		check: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m5.5 8.1 1.7 1.7 3.4-3.6"/></svg>',
		smartShuffle: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 11.8h2.2l4.4-7.6h4.7M11.6 2.3l1.9 1.9-1.9 1.9"/><path d="M6.4 6.6 5.1 4.2H2.2M8.8 9.6l1.3 2.2h3.4M11.6 9.9l1.9 1.9-1.9 1.9"/><path d="M3.6 1.5l.45 1.15 1.15.45-1.15.45L3.6 4.7l-.45-1.15L2 3.1l1.15-.45z" fill="currentColor" stroke="none"/></svg>',
		repeatOne: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.5 2.5 13.5 4.5 11.5 6.5"/><path d="M2.5 7.5V6a1.5 1.5 0 0 1 1.5-1.5h9.5"/><path d="M4.5 13.5 2.5 11.5 4.5 9.5"/><path d="M13.5 8.5V10a1.5 1.5 0 0 1-1.5 1.5H2.5"/><path d="M7.2 6.8 8.2 6v4" stroke-width="1.6"/></svg>',
		queueAdd: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4h10.5M2.5 8h6.5M2.5 12h5.5M12 9.2v4.6M9.7 11.5h4.6"/></svg>',
		queueRemove: '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4h10.5M2.5 8h6.5M2.5 12h5.5" opacity="0.72"/><path d="M9.9 9.4l3.8 3.8M13.7 9.4l-3.8 3.8" stroke-width="1.75"/></svg>',
		pin: '<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M9.828.722a.5.5 0 0 1 .354.146l4.95 4.95a.5.5 0 0 1 0 .707c-.48.48-1.072.588-1.503.588-.177 0-.335-.018-.46-.039l-3.134 3.134a5.9 5.9 0 0 1 .16 1.013c.046.702-.032 1.687-.72 2.375a.5.5 0 0 1-.707 0l-2.829-2.828-3.182 3.182a.5.5 0 0 1-.707-.708l3.182-3.181L2.393 7.232a.5.5 0 0 1 0-.707c.688-.688 1.673-.767 2.375-.72a5.9 5.9 0 0 1 1.013.16l3.134-3.133a2.8 2.8 0 0 1-.04-.461c0-.43.108-1.022.589-1.503a.5.5 0 0 1 .353-.146z"/></svg>',
	};

	const lclState = {
		view: "home", // home | library | explore | detail
		viewHistory: [],
		detailPayload: null,
		portal: false,
		theaterOpen: false,
		npTab: null, // null (centered) | lyrics | queue
		sideTab: null, // null | lyrics | queue
		stageIdle: false,
		stageIdleTimer: 0,
		spicyCardToggleClicked: false,
		activeLyricsMeta: { source: null, type: null, spicyInstalled: false, spicyHosted: false, spicyMode: null, npvTriggered: false },
		spotlightOpen: false,
		quickOpen: false,
		libViewFilter: "all", // all | pinned | playlists | albums
		libViewQuery: "",
		libViewSort: "default", // default | az
		exploreScope: "spotify", // spotify | library
		exploreCat: "all", // all | tracks | playlists | albums | artists
		exploreQuery: "",
		exploreGenre: null,
		genres: [],
		genresLoaded: false,
		genreCache: new Map(),
		exploreSeq: 0,
		exploreTimer: 0,
		libIndex: null,
		libIndexing: false,
		libIndexPromise: null,
		artists: [],
		playlists: [],
		albums: [],
		pinned: [],
		suppressPinClickUntil: 0,
		homeDirty: false,
		libraryDirty: false,
		lastRecentFetchAt: 0,
		recentTracks: [],
		topTracks: [],
		lyricsCache: new Map(),
		activeLyrics: null,
		activeLyricsTrackId: null,
		activeLyricIdx: -1,
		lyricsTimer: 0,
		progTimer: 0,
		scrubbingTheater: false,
		scrubbingHero: false,
		liveQueue: [],
		queueHydrated: false,
		viewForward: [],
		lastNavSource: "",
		browserHistoryId: 0,
		pickerOpen: false,
		pickerTrack: null,
		addedTrackMap: new Map(),
		playlistTrackCache: new Map(),
		pickerMembershipSeq: 0,
		pickerBusyPlaylists: new Set(),
		spotlightCache: new Map(),
		libIndexBuiltAt: 0,
		libIndexDirty: false,
		libAutoReindexTimer: 0,
		artistPayload: null,
		artistCache: new Map(),
		trackMetaCache: new Map(),
		serverListenScores: { albums: new Map(), playlists: new Map() },
		homeGqlCache: { fetchedAt: 0, homeShorts: [], homeHabitShelves: [], homeRecentShelf: [] },
		quickPlayDiagnostics: { refreshedAt: 0, sources: {}, topAlbums: [], topPlaylists: [] },
		homeRefreshInFlight: false,
		lastHomeAutoRefreshAt: 0,
		libRefreshInFlight: false,
		lastLibAutoRefreshAt: 0,
		qpMetaCache: new Map(),
		activeListenSession: null,
		recentLocalFlushes: [],
		lastCloudSyncAt: 0,
		lastHiddenAt: 0,
		cloudSyncInFlight: false,
		artistPendingMap: new Map(),
		motionCoverPending: new Map(),
		lastFetchedNativeSig: "",
		ignoreNativePinUntil: 0,
		nativePinEventBound: false,
		nativePinSyncTimer: 0,
		artistReqSeq: 0,
		artistLogoCache: new Map(),
		artistNameUriCache: new Map(),
		artistActiveTopTracks: [],
		spotlightIdx: 0,
		spotlightItems: [],
		spotlightSearchTimer: 0,
		spotlightSearchSeq: 0,
		spotlightRemote: [],
		userProfile: null,
		initError: null,
	};

	let lclApi = {
		openSpotlight: () => {},
		closeSpotlight: () => {},
		toggleTheater: () => {},
		toggleLibraryDrawer: () => {},
		toggleQueueDrawer: () => {},
		openView: () => {},
		togglePortal: () => {},
		refresh: () => {},
	};

	function formatMs(ms) {
		const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
		return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
	}

	function greetingText() {
		const h = new Date().getHours();
		if (h < 12) return "Good morning";
		if (h < 18) return "Good afternoon";
		return "Good evening";
	}

	function createMiniVizEl(extraClass = "", count = 3) {
		const wrap = document.createElement("span");
		wrap.className = `lcl-viz${extraClass ? " " + extraClass : ""}`;
		wrap.setAttribute("aria-hidden", "true");
		for (let i = 0; i < count; i++) {
			const b = document.createElement("span");
			b.className = `lcl-viz-bar lcl-viz-b${(i % 4) + 1}`;
			wrap.appendChild(b);
		}
		return wrap;
	}

	function lclBgLabel() { return BG_MODES.find(([id]) => id === backgroundMode())?.[1] || "Blur"; }
	function lclGlassLabel() { return PANEL_MODES.find(([id]) => id === panelsMode())?.[1] || "Liquid"; }
	function lclProfileLabel() { return PERF_MODES.find(([id]) => id === perfProfile())?.[1] || "Max Effect"; }

	function safePlayer(fn, fallback = null) {
		try {
			const v = fn();
			return v === undefined ? fallback : v;
		} catch {
			return fallback;
		}
	}

	function extractTrackArtists(src) {
		const out = [];
		const seen = new Set();
		const pushA = (name, uri) => {
			const nm = String(name || "").trim();
			if (!nm || nm === "Pick something to listen to") return;
			const key = nm.toLowerCase();
			if (seen.has(key)) return;
			seen.add(key);
			out.push({ name: nm, uri: String(uri || "").startsWith("spotify:artist:") ? String(uri) : "" });
		};
		if (!src) return out;
		if (typeof src === "string") {
			for (const part of src.split(",")) pushA(part, "");
			return out;
		}
		if (Array.isArray(src.artistItems) && src.artistItems.length) {
			for (const a of src.artistItems) pushA(a?.name, a?.uri);
		}
		if (!out.length && Array.isArray(src.artists?.items)) {
			for (const a of src.artists.items) pushA(a?.profile?.name || a?.name, a?.uri);
		}
		if (!out.length && Array.isArray(src.artists)) {
			for (const a of src.artists) pushA(a?.profile?.name || a?.name, a?.uri);
		}
		if (!out.length && src.metadata) {
			const md = src.metadata;
			if (md.artist_name) pushA(md.artist_name, md.artist_uri);
			for (let i = 1; i <= 10; i++) {
				const nm = md["artist_name:" + i];
				if (!nm) continue;
				pushA(nm, md["artist_uri:" + i] || "");
			}
		}
		if (!out.length && typeof src.artist === "string") {
			for (const part of src.artist.split(",")) pushA(part, "");
		}
		return out;
	}

	function lclTrackInfo() {
		const item = safePlayer(() => currentItem() || Spicetify.Player?.data?.item, null);
		const uri = item?.uri || "";
		const id = uri.startsWith("spotify:track:") ? uri.split(":")[2] : "";
		const rawArt = item?.album?.images?.[0]?.url || item?.images?.[0]?.url || item?.metadata?.image_xlarge_url || item?.metadata?.image_url || "";
		const artistItems = extractTrackArtists(item);
		const pState = safePlayer(() => Spicetify.Platform?.PlayerAPI?._state || Spicetify.Player?.origin?._state || Spicetify.Player?.data, null);
		const smartShuffle = Boolean(
			pState?.smartShuffle
			|| Spicetify.Player?.data?.smartShuffle
			|| pState?.options?.modes?.context_enhancement === "RECOMMENDATION"
			|| pState?.contextMetadata?.enhanced_context === "true"
			|| safePlayer(() => document.querySelector?.('.Root__top-container [data-testid="control-button-shuffle"]')?.getAttribute("aria-label")?.toLowerCase().includes("smart"), false)
		);
		const shuffled = Boolean(safePlayer(() => Spicetify.Player?.getShuffle?.(), pState?.shuffle) || smartShuffle);
		return {
			item,
			uri,
			id,
			title: item?.name || item?.metadata?.title || "Not Playing",
			artists: artistItems.map((a) => a.name).join(", ") || item?.metadata?.artist_name || "Pick something to listen to",
			artistItems,
			album: item?.album?.name || item?.metadata?.album_title || "",
			albumUri: item?.album?.uri || item?.metadata?.album_uri || "",
			art: artworkUrl(rawArt) || rawArt || "",
			playing: Boolean(safePlayer(() => Spicetify.Player?.isPlaying?.(), state?.playing)),
			liked: Boolean(safePlayer(() => Spicetify.Player?.getHeart?.(), false)),
			shuffled,
			smartShuffle,
			repeat: Number(safePlayer(() => Spicetify.Player?.getRepeat?.(), 0)) || 0,
		};
	}

	function normalizeQueueEntry(entry, defaultProvider = "context") {
		const t = entry?.contextTrack || entry?.track || entry;
		const uri = t?.uri || "";
		if (!uri || uri.startsWith("spotify:delimiter")) return null;
		const uid = t?.uid || entry?.uid || "";
		const rawProvider = String(t?.provider || entry?.provider || defaultProvider || "context").toLowerCase();
		const provider = rawProvider === "queue" ? "queue" : "context";
		const title = t?.metadata?.title || t?.name || "Track";
		const artistItems = extractTrackArtists(t);
		const artist = artistItems.map((a) => a.name).join(", ") || t?.metadata?.artist_name || "";
		const rawArt = t?.metadata?.image_url || t?.metadata?.image_large_url || t?.album?.images?.[0]?.url || "";
		const durationMs = Number(t?.metadata?.duration || t?.duration?.milliseconds || t?.duration_ms || 0) || 0;
		return { uri, uid, provider, title, artist, artists: artistItems, art: artworkUrl(rawArt) || rawArt || "", durationMs };
	}

	function extractQueueList(source) {
		if (!source) return [];
		if (Array.isArray(source)) {
			const out = [];
			for (const entry of source) {
				const n = normalizeQueueEntry(entry, "context");
				if (n) out.push(n);
			}
			return out;
		}
		const queued = Array.isArray(source.queued) ? source.queued : [];
		const nextUp = Array.isArray(source.nextUp) ? source.nextUp : (Array.isArray(source.nextTracks) ? source.nextTracks : []);
		const out = [];
		for (const entry of queued) {
			const n = normalizeQueueEntry(entry, "queue");
			if (n) out.push(n);
		}
		for (const entry of nextUp) {
			const n = normalizeQueueEntry(entry, "context");
			if (n) out.push(n);
		}
		return out;
	}

	function lclQueueNext(limit = 25) {
		let raw;
		if (lclState.queueHydrated) {
			raw = Array.isArray(lclState.liveQueue) ? lclState.liveQueue : [];
		} else {
			const candidates = [
				lclState.liveQueue,
				extractQueueList(safePlayer(() => Spicetify.Queue?.nextTracks, null)),
				extractQueueList(safePlayer(() => Spicetify.Platform?.PlayerAPI?._queue?.getQueue?.(), null)),
				extractQueueList(safePlayer(() => Spicetify.Platform?.PlayerAPI?._state?.nextUp, null)),
			];
			raw = candidates.find((arr) => Array.isArray(arr) && arr.length > 0) || [];
		}
		const out = [];
		const seen = new Set();
		for (let i = 0; i < raw.length; i++) {
			const item = raw[i];
			const key = item.uid ? ("uid:" + item.uid) : ("uri:" + item.uri + ":" + i);
			if (seen.has(key)) continue;
			seen.add(key);
			out.push({ ...item, queueStep: out.length });
			if (out.length >= limit) break;
		}
		return out;
	}

	function isPortalPath(pathname) {
		const p = String(pathname || "");
		return /^\/(marketplace|visualizer|listening-stats|lyrics-plus|preferences|settings)(\/|$)/i.test(p);
	}

	function uriToPath(uri) {
		if (!uri || typeof uri !== "string") return "/";
		const parts = uri.split(":");
		if (parts.length >= 3 && parts[0] === "spotify") {
			if (parts[1] === "playlist") return `/playlist/${parts[2]}`;
			if (parts[1] === "album") return `/album/${parts[2]}`;
			if (parts[1] === "artist") return `/artist/${parts[2]}`;
			if (parts[1] === "show") return `/show/${parts[2]}`;
			if (parts[1] === "collection") return "/collection/tracks";
		}
		return "/";
	}

	function pickBestImage(sources, minWidth = 300) {
		if (!Array.isArray(sources) || !sources.length) return "";
		const valid = [];
		for (const s of sources) {
			if (!s) continue;
			if (typeof s === "string") valid.push({ url: s, width: 0 });
			else if (s.url) valid.push({ url: String(s.url), width: Number(s.width) || 0 });
		}
		if (!valid.length) return "";
		let chosen = "";
		const sized = valid.filter((v) => v.width > 0);
		if (sized.length) {
			sized.sort((a, b) => a.width - b.width);
			chosen = (sized.find((v) => v.width >= minWidth) || sized[sized.length - 1]).url;
		} else {
			chosen = valid[0].url;
		}
		return artworkUrl(chosen) || chosen || "";
	}

	function artistInitials(name) {
		const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
		if (!parts.length) return "♪";
		if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
		return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
	}

	function setImgSrc(img, url) {
		if (!img) return;
		if (url) {
			if (img.src !== url) img.src = url;
			img.dataset.empty = "0";
		} else {
			img.removeAttribute("src");
			img.dataset.empty = "1";
		}
	}

	// ---------------- Data Loaders (Spotify 1.3.14 Native APIs First) ----------------
	function isSpotifyItemPinned(raw) {
		if (!raw || typeof raw !== "object") return false;
		if (raw.pinned === true || raw.isPinned === true || raw.pin === true) return true;
		if (typeof raw.pinnedAt === "number" && raw.pinnedAt > 0) return true;
		if (typeof raw.pinnedAt === "string" && raw.pinnedAt.length > 0) return true;
		if (raw.metadata && (raw.metadata.pinned === true || raw.metadata.isPinned === true)) return true;
		if (raw.item && (raw.item.pinned === true || raw.item.isPinned === true)) return true;
		return false;
	}

	async function loadLclPlaylists(force = false) {
		if (lclState.playlists.length && !force) return lclState.playlists;
		const out = [];
		const seen = new Set();
		const pushPl = (name, uri, image, pinned) => {
			if (!uri || !name || seen.has(uri)) return;
			if (uri === "spotify:collection:tracks" || !String(uri).startsWith("spotify:playlist:")) return;
			seen.add(uri);
			out.push({ name, uri, image: artworkUrl(image) || image || "", type: "playlist", pinned: Boolean(pinned) });
		};
		const walk = (items) => {
			if (!Array.isArray(items)) return;
			for (const it of items) {
				if (!it) continue;
				if ((it.type === "playlist" || String(it.uri || "").startsWith("spotify:playlist:")) && it.uri && it.name) {
					pushPl(it.name, it.uri, it.images?.[0]?.url || it.metadata?.image_url || "", isSpotifyItemPinned(it));
				} else if (Array.isArray(it.items)) {
					walk(it.items);
				}
				if (out.length >= 500) break;
			}
		};
		try {
			const res = await Spicetify.Platform?.RootlistAPI?.getContents?.({ limit: 500 });
			walk(res?.items || res);
		} catch {}
		try {
			const libApi = Spicetify.Platform?.LibraryAPI;
			if (libApi?.getContents) {
				const plFilterId = libApi.getContentsPrimaryFilterId?.("playlist");
				let offset = 0;
				while (out.length < 500) {
					const opts = { offset, limit: 500, flattenTree: true };
					if (plFilterId !== null && plFilterId !== undefined && plFilterId !== "") opts.filters = [String(plFilterId)];
					const res = await libApi.getContents(opts);
					const items = res?.items || (Array.isArray(res) ? res : []);
					walk(items);
					const total = Number(res?.totalLength) || 0;
					offset += items.length;
					if (!items.length || !total || offset >= total || items.length < 500) break;
				}
			}
		} catch {}
		if (!out.length && Spicetify.CosmosAsync?.get) {
			try {
				const res = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/me/playlists?limit=50");
				for (const pl of res?.items || []) pushPl(pl?.name, pl?.uri, pl?.images?.[0]?.url || "");
			} catch {}
		}
		if (out.length || force) lclState.playlists = out;
		return lclState.playlists;
	}

	async function loadLclAlbums(force = false) {
		if (lclState.albums.length && !force) return lclState.albums;
		const out = [];
		const seen = new Set();
		const pushAlbum = (raw) => {
			const a = raw?.album || raw;
			const uri = a?.uri;
			if (!uri || !String(uri).startsWith("spotify:album:") || seen.has(uri)) return;
			seen.add(uri);
			const artists = Array.isArray(a.artists)
				? a.artists.map((x) => x?.name || x?.profile?.name || "").filter(Boolean).join(", ")
				: "";
			const img = Array.isArray(a.images)
				? pickBestImage(a.images, 300)
				: pickBestImage(a.coverArt?.sources, 300);
			out.push({
				name: a.name || "Album",
				subtitle: artists || "Album",
				uri,
				image: img,
				albumType: a.albumType || a.album_type || "album",
				type: "album",
				pinned: isSpotifyItemPinned(raw) || isSpotifyItemPinned(a),
			});
		};
		const fetchPagedFilter = async (libApi, filterId) => {
			let offset = 0;
			while (out.length < 500) {
				const res = await libApi.getContents({ offset, limit: 500, filters: [filterId] });
				const items = res?.items || [];
				for (const it of items) pushAlbum(it);
				const total = Number(res?.totalLength) || 0;
				offset += items.length;
				if (!items.length || !total || offset >= total || items.length < 500) break;
			}
		};
		const libApi = Spicetify.Platform?.LibraryAPI;
		if (libApi?.getContents) {
			try {
				const albumFilterId = libApi.getContentsPrimaryFilterId?.("album");
				if (albumFilterId !== null && albumFilterId !== undefined && albumFilterId !== "") {
					await fetchPagedFilter(libApi, String(albumFilterId));
				}
			} catch {}
			if (!out.length) {
				try {
					const res = await libApi.getContents({ offset: 0, limit: 500 });
					for (const it of res?.items || []) {
						if (it?.type === "album" || String(it?.uri || "").startsWith("spotify:album:")) pushAlbum(it);
					}
					if (!out.length && Array.isArray(res?.availableFilters)) {
						const albFilter = res.availableFilters.find((f) => f && /album/i.test(String(f.name || f.id || "")));
						if (albFilter?.id !== undefined && albFilter?.id !== null) {
							await fetchPagedFilter(libApi, String(albFilter.id));
						}
					}
				} catch {}
			}
		}
		if (!out.length && Spicetify.CosmosAsync?.get) {
			try {
				const res = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/me/albums?limit=50");
				for (const e of res?.items || []) { if (e) pushAlbum(e?.album || e); }
			} catch {}
		}
		if (out.length || force) lclState.albums = out;
		return lclState.albums;
	}

	const LCL_CUSTOM_PINS_KEY = "lcl-custom-pins-v1";
	const LCL_PINNED_ORDER_KEY = "lcl-pinned-order-v1";
	const LCL_NATIVE_PIN_SIG_KEY = "lcl-native-pin-sig-v1";
	function readLastNativePinSig() {
		try { return String(localStorage.getItem(LCL_NATIVE_PIN_SIG_KEY) || ""); } catch { return ""; }
	}
	function writeLastNativePinSig(sig) {
		try { localStorage.setItem(LCL_NATIVE_PIN_SIG_KEY, String(sig || "")); } catch {}
	}
	function normPinUri(uri) {
		const raw = String(uri || "").trim().split("?")[0];
		if (!raw) return "";
		return raw.replace(/^spotify:user:[^:]+:(playlist|collection):/i, "spotify:$1:");
	}
	function readCustomPins() {
		try {
			const parsed = JSON.parse(localStorage.getItem(LCL_CUSTOM_PINS_KEY) || "null");
			if (parsed && typeof parsed === "object") {
				return {
					added: Array.isArray(parsed.added) ? parsed.added : [],
					removed: Array.isArray(parsed.removed) ? parsed.removed : [],
				};
			}
		} catch {}
		return { added: [], removed: [] };
	}
	function writeCustomPins(data) {
		try {
			localStorage.setItem(LCL_CUSTOM_PINS_KEY, JSON.stringify({
				added: Array.isArray(data?.added) ? data.added : [],
				removed: Array.isArray(data?.removed) ? data.removed : [],
			}));
		} catch {}
	}
	function readPinnedOrder() {
		try {
			const parsed = JSON.parse(localStorage.getItem(LCL_PINNED_ORDER_KEY) || "null");
			if (Array.isArray(parsed)) return parsed.map((u) => normPinUri(u)).filter(Boolean);
		} catch {}
		return [];
	}
	function writePinnedOrder(uris) {
		try {
			const clean = [];
			const seen = new Set();
			for (const u of uris || []) {
				const c = normPinUri(u);
				if (!c || seen.has(c)) continue;
				seen.add(c);
				clean.push(c);
			}
			localStorage.setItem(LCL_PINNED_ORDER_KEY, JSON.stringify(clean));
		} catch {}
	}
	function applyPinnedOrder(items) {
		const order = readPinnedOrder();
		if (!order.length || !Array.isArray(items) || items.length < 2) return items;
		const rank = new Map();
		order.forEach((u, i) => { if (!rank.has(u)) rank.set(u, i); });
		return items.slice().sort((a, b) => {
			const ra = rank.has(normPinUri(a?.uri)) ? rank.get(normPinUri(a?.uri)) : 1e9;
			const rb = rank.has(normPinUri(b?.uri)) ? rank.get(normPinUri(b?.uri)) : 1e9;
			if (ra !== rb) return ra - rb;
			return 0;
		});
	}
	function setCappedMap(map, key, val, max) {
		if (!map) return;
		if (map.has(key)) map.delete(key);
		else if (map.size >= max) map.delete(map.keys().next().value);
		map.set(key, val);
	}

	async function loadLclPinned(force = false) {
		if (lclState.pinned.length && !force) return lclState.pinned;
		const out = [];
		const seen = new Set();
		const findExisting = (type, canon) => {
			const list = type === "album" ? lclState.albums : lclState.playlists;
			return list.find((x) => normPinUri(x?.uri) === canon) || null;
		};
		const pushPinned = (raw, requireFlag = false) => {
			if (!raw) return;
			const target = raw.item || raw.album || raw.playlist || raw;
			if (requireFlag && !isSpotifyItemPinned(raw) && !isSpotifyItemPinned(target)) return;
			const rawUri = String(target.uri || raw.uri || "");
			if (!rawUri || rawUri === "spotify:collection:tracks") return;
			const isAlbum = target.type === "album" || raw.type === "album" || rawUri.startsWith("spotify:album:");
			const isPlaylist = target.type === "playlist" || raw.type === "playlist" || rawUri.startsWith("spotify:playlist:") || /^spotify:user:[^:]+:playlist:/.test(rawUri);
			if (!isAlbum && !isPlaylist) return;
			const type = isAlbum ? "album" : "playlist";
			const canon = normPinUri(rawUri);
			if (!canon || seen.has(canon)) return;
			seen.add(canon);
			const existing = findExisting(type, canon);
			const artists = Array.isArray(target.artists)
				? target.artists.map((x) => x?.name || x?.profile?.name || "").filter(Boolean).join(", ")
				: "";
			const rawImg = Array.isArray(target.images)
				? pickBestImage(target.images, 300)
				: (target.coverArt?.sources ? pickBestImage(target.coverArt.sources, 300) : (target.metadata?.image_url || raw.images?.[0]?.url || raw.metadata?.image_url || ""));
			const image = rawImg ? (artworkUrl(rawImg) || rawImg) : (existing?.image || "");
			const name = target.name || raw.name || existing?.name || (type === "album" ? "Album" : "Playlist");
			const subtitle = type === "album"
				? (artists || existing?.subtitle || "Album")
				: "Playlist";
			out.push({ name, subtitle, uri: canon, image, type, pinned: true });
		};
		const walkFlagged = (items) => {
			if (!Array.isArray(items)) return;
			for (const it of items) {
				if (!it) continue;
				pushPinned(it, true);
				if (Array.isArray(it.items)) walkFlagged(it.items);
			}
		};

		const libApi = Spicetify.Platform?.LibraryAPI;
		const rootApi = Spicetify.Platform?.RootlistAPI;

		// 1. Direct pinned getters if Spotify build exposes them
		if (libApi) {
			for (const fnName of ["getPinnedItems", "getPinned"]) {
				if (typeof libApi[fnName] !== "function") continue;
				try {
					const res = await libApi[fnName]();
					const items = Array.isArray(res) ? res : (Array.isArray(res?.items) ? res.items : (Array.isArray(res?.pinned) ? res.pinned : []));
					for (const it of items) pushPinned(it, false);
				} catch {}
			}
		}

		// 2. Unfiltered LibraryAPI.getContents preserves Spotify's cross-type pin order
		if (libApi?.getContents) {
			try {
				const res = await libApi.getContents({ offset: 0, limit: 100, flattenTree: true });
				if (Array.isArray(res?.pinned)) {
					for (const it of res.pinned) pushPinned(it, false);
				}
				if (Array.isArray(res?.items)) {
					for (const it of res.items) pushPinned(it, true);
				}
			} catch {}
		}

		// 3. Merge any pinned items already returned by filtered loaders or RootlistAPI
		for (const pl of lclState.playlists) { if (pl?.pinned) pushPinned(pl, false); }
		for (const al of lclState.albums) { if (al?.pinned) pushPinned(al, false); }
		if (rootApi?.getContents) {
			try {
				const res = await rootApi.getContents({ limit: 500 });
				walkFlagged(res?.items || res);
			} catch {}
		}

		// 4. Last-resort fallback: inspect mounted native Spotify sidebar DOM for pin icons
		if (!out.length && typeof document?.querySelectorAll === "function") {
			try {
				const roots = document.querySelectorAll('nav[aria-label*="Your Library" i], #Desktop_LeftSidebar_Id, [data-testid="your-library-list"]');
				const seenDom = new Set();
				const hrefRe = new RegExp("/(album|playlist)/([A-Za-z0-9]+)");
				for (const root of roots) {
					const rows = root?.querySelectorAll?.('li, [role="listitem"], [role="row"], [data-testid^="rootlist-item"]') || [];
					for (const row of rows) {
						if (!row?.querySelector) continue;
						const pinEl = row.querySelector('svg[aria-label*="Pinned" i], [aria-label*="Pinned" i], [data-testid*="pin" i]');
						if (!pinEl) continue;
						const link = row.querySelector('a[href*="/album/"], a[href*="/playlist/"]');
						const href = link?.getAttribute?.("href") || "";
						const m = hrefRe.exec(href);
						if (!m) continue;
						const type = m[1];
						const canon = normPinUri("spotify:" + type + ":" + m[2]);
						if (!canon || seenDom.has(canon)) continue;
						seenDom.add(canon);
						const existing = findExisting(type, canon);
						const titleText = (existing?.name || link?.textContent || row.getAttribute?.("aria-label") || "").trim();
						if (!existing && !titleText) continue;
						pushPinned({
							type,
							uri: canon,
							name: existing?.name || titleText,
							subtitle: existing?.subtitle || (type === "album" ? "Album" : "Playlist"),
							image: existing?.image || "",
						}, false);
					}
				}
			} catch {}
		}

		const nativeUris = out.map((it) => normPinUri(it.uri)).filter(Boolean);
		const nativeUriSet = new Set(nativeUris);
		const nativeSig = nativeUris.join("|");
		const prevNativeSig = lclState.lastFetchedNativeSig || readLastNativePinSig();
		const nativeChanged = Boolean(prevNativeSig && nativeSig !== prevNativeSig);

		let custom = readCustomPins();
		if (nativeChanged) {
			const nextAdded = (custom.added || []).filter((it) => !nativeUriSet.has(normPinUri(it?.uri)));
			const nextRemoved = nativeSig === ""
				? []
				: (custom.removed || []).filter((u) => !nativeUriSet.has(normPinUri(u)));
			if (nextAdded.length !== (custom.added || []).length || nextRemoved.length !== (custom.removed || []).length) {
				custom = { added: nextAdded, removed: nextRemoved };
				writeCustomPins(custom);
			}
		}

		const removedSet = new Set((custom.removed || []).map((u) => normPinUri(u)).filter(Boolean));
		const filtered = out.filter((it) => !removedSet.has(normPinUri(it.uri)));
		const keptSet = new Set(filtered.map((it) => normPinUri(it.uri)));
		for (const item of custom.added || []) {
			const canon = normPinUri(item?.uri);
			if (!canon || removedSet.has(canon) || keptSet.has(canon)) continue;
			const isAlbum = item?.type === "album" || canon.startsWith("spotify:album:");
			const isPlaylist = item?.type === "playlist" || canon.startsWith("spotify:playlist:");
			if (!isAlbum && !isPlaylist) continue;
			const type = isAlbum ? "album" : "playlist";
			const existing = findExisting(type, canon);
			keptSet.add(canon);
			filtered.push({
				name: item?.name || existing?.name || (type === "album" ? "Album" : "Playlist"),
				subtitle: type === "album" ? (item?.subtitle || existing?.subtitle || "Album") : "Playlist",
				uri: canon,
				image: item?.image || existing?.image || "",
				type,
				pinned: true,
			});
		}

		const shouldAdoptCloudOrder = nativeChanged || (!prevNativeSig && Boolean(nativeSig) && (custom.added || []).length === 0 && readPinnedOrder().join("|") !== nativeSig);
		if (shouldAdoptCloudOrder) {
			writePinnedOrder(filtered.map((it) => normPinUri(it.uri)).filter(Boolean));
		}
		lclState.lastFetchedNativeSig = nativeSig;
		writeLastNativePinSig(nativeSig);
		lclState.pinned = applyPinnedOrder(filtered);
		return lclState.pinned;
	}

	async function fetchAllPlaylistItems(uri, opts = {}) {
		const maxItems = Number(opts.maxItems) || 10000;
		const preferRest = Boolean(opts.preferRest);
		const items = [];
		if (!preferRest && Spicetify.Platform?.PlaylistAPI?.getContents) {
			const PAGE_SIZE = 500;
			let offset = 0;
			while (offset < maxItems) {
				const page = await Spicetify.Platform.PlaylistAPI.getContents(uri, { offset, limit: PAGE_SIZE }).catch(() => null);
				const batch = Array.isArray(page?.items) ? page.items : [];
				if (!batch.length) break;
				// Guard against stubs/mocks that ignore offset and return the same page repeatedly
				if (
					items.length > 0 &&
					batch[0]?.uri &&
					items[0]?.uri === batch[0].uri &&
					(batch[0].uid || "") === (items[0].uid || "") &&
					batch.length === items.length &&
					!(Number(page?.totalLength || 0) > items.length)
				) {
					break;
				}
				const total = Number(page?.totalLength || page?.unfilteredTotalLength || 0);
				for (let i = 0; i < batch.length; i++) items.push(batch[i]);
				offset += batch.length;
				if (total > 0 && offset >= total) break;
				if (total === 0 && batch.length < PAGE_SIZE) break;
			}
			if (items.length) return { items, source: "platform" };
		}
		if (String(uri || "").startsWith("spotify:playlist:") && Spicetify.CosmosAsync?.get) {
			const id = String(uri).split(":")[2];
			let offset = 0;
			let nextUrl = "https://api.spotify.com/v1/playlists/" + encodeURIComponent(id) + "/tracks?limit=100&offset=0";
			while (nextUrl && offset < maxItems) {
				const res = await Spicetify.CosmosAsync.get(nextUrl).catch(() => null);
				const batch = Array.isArray(res?.items) ? res.items : [];
				if (!batch.length) break;
				for (let i = 0; i < batch.length; i++) {
					const e = batch[i];
					items.push(e?.track || e);
				}
				offset += batch.length;
				const total = Number(res?.total || 0);
				if (total > 0 && offset >= total) break;
				if (typeof res?.next === "string" && res.next) {
					nextUrl = res.next;
				} else if ((total > 0 && offset < total) || (total === 0 && batch.length === 100)) {
					nextUrl = "https://api.spotify.com/v1/playlists/" + encodeURIComponent(id) + "/tracks?limit=100&offset=" + offset;
				} else {
					break;
				}
			}
			return { items, source: items.length ? "rest" : "none" };
		}
		return { items: [], source: "none" };
	}

	const LCL_LISTEN_STATS_KEY = "lcl-listen-stats-v4";
	const LCL_DIRECT_ALBUMS_KEY = "lcl-direct-albums-v1";
	const LCL_INGESTED_PLAYS_KEY = "lcl-ingested-plays-v1";
	try { localStorage.removeItem("lcl-listen-stats-v1"); localStorage.removeItem("lcl-listen-stats-v2"); localStorage.removeItem("lcl-listen-stats-v3"); } catch {}
	function readIngestedPlayKeys() {
		try {
			const parsed = JSON.parse(localStorage.getItem(LCL_INGESTED_PLAYS_KEY) || "null");
			if (Array.isArray(parsed)) return parsed.filter((k) => typeof k === "string" && k);
		} catch {}
		return [];
	}
	function writeIngestedPlayKeys(keys) {
		try {
			const arr = Array.from(new Set(keys || []));
			if (arr.length > 250) arr.splice(0, arr.length - 250);
			localStorage.setItem(LCL_INGESTED_PLAYS_KEY, JSON.stringify(arr));
		} catch {}
	}
	function ingestCrossDeviceRecentlyPlayed(items) {
		if (!Array.isArray(items) || !items.length) return 0;
		const ingestedArr = readIngestedPlayKeys();
		const ingestedSet = new Set(ingestedArr);
		const localFlushes = Array.isArray(lclState.recentLocalFlushes) ? lclState.recentLocalFlushes : [];
		const stats = readListenStats();
		let ingestedCount = 0;

		// Process oldest -> newest so 45-min session gap math is exact
		const ordered = [];
		for (let i = 0; i < items.length; i++) {
			const e = items[i];
			const t = e?.track;
			const parsedMs = Date.parse(e?.played_at || "");
			if (!t?.uri || !Number.isFinite(parsedMs) || parsedMs <= 0) continue;
			ordered.push({ e, t, parsedMs });
		}
		ordered.sort((a, b) => a.parsedMs - b.parsedMs);

		const creditCrossDevice = (bucket, uri, durMs, playedMs, trackUri, meta, isPlaylist) => {
			if (!uri) return;
			const dk = localDayKey(playedMs);
			const prev = bucket[uri] && typeof bucket[uri] === "object"
				? bucket[uri]
				: { days: {}, lastPlayedAt: 0, name: "", subtitle: isPlaylist ? "Playlist" : "Album", image: "" };
			if (!prev.days || typeof prev.days !== "object") prev.days = {};
			const dayRec = prev.days[dk] && typeof prev.days[dk] === "object"
				? prev.days[dk]
				: { ms: 0, plays: 0, sessions: 0 };
			dayRec.ms = (Number(dayRec.ms) || 0) + Math.min(Math.max(0, Number(durMs) || 180000), 600000);
			dayRec.plays = (Number(dayRec.plays) || 0) + 1;
			const prevLast = Number(prev.lastPlayedAt) || 0;
			if (!dayRec.sessions || !prevLast || Math.abs(playedMs - prevLast) >= 45 * 60 * 1000) {
				dayRec.sessions = (Number(dayRec.sessions) || 0) + 1;
			}
			prev.days[dk] = dayRec;
			if (!isPlaylist && trackUri) {
				if (!prev.tracks || typeof prev.tracks !== "object") prev.tracks = {};
				prev.tracks[trackUri] = Math.max(Number(prev.tracks[trackUri]) || 0, playedMs);
			}
			if (playedMs > prevLast) prev.lastPlayedAt = playedMs;
			if (meta?.name && !prev.name) prev.name = meta.name;
			if (meta?.subtitle && (!prev.subtitle || prev.subtitle === "Album")) prev.subtitle = meta.subtitle;
			if (meta?.image && !prev.image) prev.image = meta.image;
			bucket[uri] = prev;
		};

		for (const { e, t, parsedMs } of ordered) {
			const key = parsedMs + "|" + t.uri;
			if (ingestedSet.has(key)) continue;
			const alreadyCreditedLocally = localFlushes.some((f) => f && f.uri === t.uri && Math.abs(parsedMs - (Number(f.at) || 0)) <= 90000);
			if (alreadyCreditedLocally) {
				ingestedSet.add(key);
				ingestedArr.push(key);
				continue;
			}
			const ctxUri = normPinUri(e?.context?.uri || "");
			const durMs = Number(t.duration_ms) || 180000;
			const albImg = pickBestImage(t.album?.images, 300);
			const artistStr = Array.isArray(t.artists) ? t.artists.map((a) => a?.name).filter(Boolean).join(", ") : "";
			let credited = false;
			if (ctxUri.startsWith("spotify:album:")) {
				creditCrossDevice(stats.albums, ctxUri, durMs, parsedMs, t.uri, { name: t.album?.name || "", subtitle: artistStr || "Album", image: albImg }, false);
				credited = true;
			} else if (ctxUri.startsWith("spotify:playlist:") && !isBlockedQuickPlayPlaylist(ctxUri)) {
				creditCrossDevice(stats.playlists, ctxUri, durMs, parsedMs, t.uri, { subtitle: "Playlist" }, true);
				credited = true;
			}
			ingestedSet.add(key);
			ingestedArr.push(key);
			if (credited) ingestedCount++;
		}
		if (ingestedCount > 0) writeListenStats(stats);
		if (ingestedArr.length !== readIngestedPlayKeys().length) writeIngestedPlayKeys(ingestedArr);
		return ingestedCount;
	}
	function isBlockedQuickPlayPlaylist(uri, name = "") {
		const canon = normPinUri(uri);
		if (canon === "spotify:collection:tracks") return true;
		if (/^spotify:playlist:37i9dQZF1EYkqdzj/i.test(canon)) return true;
		if (canon === "spotify:playlist:37i9dQZF1EP6YuccBxUcC1") return true;
		const cleanName = String(name || "").trim();
		if (cleanName && /^(dj|your dj|daylist)$/i.test(cleanName)) return true;
		return false;
	}
	function readDirectAlbumEvidence(nowMs = Date.now()) {
		const out = {};
		try {
			const parsed = JSON.parse(localStorage.getItem(LCL_DIRECT_ALBUMS_KEY) || "null");
			if (parsed && typeof parsed === "object") {
				for (const [k, v] of Object.entries(parsed)) {
					const canon = normPinUri(k);
					const ts = Number(v) || 0;
					if (canon && canon.startsWith("spotify:album:") && ts > 0 && (nowMs - ts) <= 14 * 86400000) {
						out[canon] = ts;
					}
				}
			}
		} catch {}
		return out;
	}
	function writeDirectAlbumEvidence(map, nowMs = Date.now()) {
		try {
			const kept = Object.entries(map || {})
				.filter(([k, v]) => k.startsWith("spotify:album:") && (nowMs - (Number(v) || 0)) <= 14 * 86400000)
				.sort((a, b) => (Number(b[1]) || 0) - (Number(a[1]) || 0))
				.slice(0, 80);
			const obj = {};
			for (const [k, v] of kept) obj[k] = Number(v) || nowMs;
			localStorage.setItem(LCL_DIRECT_ALBUMS_KEY, JSON.stringify(obj));
		} catch {}
	}
	function localDayKey(ms = Date.now()) {
		const d = new Date(Number(ms) || Date.now());
		return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
	}
	function dayDiffFromToday(dayKey, nowMs = Date.now()) {
		const parts = String(dayKey || "").split("-").map(Number);
		if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return 999;
		const nowD = new Date(nowMs);
		const todayUtc = Date.UTC(nowD.getFullYear(), nowD.getMonth(), nowD.getDate());
		const keyUtc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
		return Math.round((todayUtc - keyUtc) / 86400000);
	}
	function readListenStats() {
		const out = { albums: {}, playlists: {} };
		try {
			const parsed = JSON.parse(localStorage.getItem(LCL_LISTEN_STATS_KEY) || "null");
			if (parsed && typeof parsed === "object") {
				if (parsed.albums && typeof parsed.albums === "object") out.albums = parsed.albums;
				if (parsed.playlists && typeof parsed.playlists === "object") out.playlists = parsed.playlists;
			}
		} catch {}
		return out;
	}
	function pruneListenBucket(bucket, max = 80, nowMs = Date.now()) {
		const kept = [];
		for (const [k, raw] of Object.entries(bucket || {})) {
			if (!k || !raw || typeof raw !== "object") continue;
			const rawDays = raw.days && typeof raw.days === "object" ? raw.days : {};
			const days = {};
			let totalMs = 0;
			let dayCount = 0;
			for (const [dk, dv] of Object.entries(rawDays)) {
				const age = dayDiffFromToday(dk, nowMs);
				if (age < 0 || age > 30 || !dv || typeof dv !== "object") continue;
				const ms = Math.max(0, Number(dv.ms) || 0);
				const plays = Math.max(0, Number(dv.plays) || 0);
				const sessions = Math.max(0, Number(dv.sessions) || 0);
				if (ms <= 0 && plays <= 0) continue;
				days[dk] = { ms, plays, sessions };
				totalMs += ms;
				dayCount++;
			}
			if (!dayCount) continue;
			const rawTracks = raw.tracks && typeof raw.tracks === "object" ? raw.tracks : {};
			const keptTracks = [];
			for (const [tu, ts] of Object.entries(rawTracks)) {
				const tMs = Number(ts) || 0;
				if (!tu || tMs <= 0 || (nowMs - tMs) > 31 * 86400000) continue;
				keptTracks.push([tu, tMs]);
			}
			keptTracks.sort((a, b) => b[1] - a[1]);
			const tracks = {};
			for (let i = 0; i < Math.min(60, keptTracks.length); i++) tracks[keptTracks[i][0]] = keptTracks[i][1];
			kept.push([k, {
				days,
				tracks,
				lastPlayedAt: Number(raw.lastPlayedAt) || 0,
				name: raw.name || "",
				subtitle: raw.subtitle || "",
				image: raw.image || "",
				_totalMs: totalMs,
			}]);
		}
		kept.sort((a, b) => {
			const msDiff = b[1]._totalMs - a[1]._totalMs;
			if (msDiff !== 0) return msDiff;
			return b[1].lastPlayedAt - a[1].lastPlayedAt;
		});
		const trimmed = {};
		for (let i = 0; i < Math.min(max, kept.length); i++) {
			const rec = kept[i][1];
			const outRec = {
				days: rec.days,
				lastPlayedAt: rec.lastPlayedAt,
				name: rec.name,
				subtitle: rec.subtitle,
				image: rec.image,
			};
			if (rec.tracks && Object.keys(rec.tracks).length) outRec.tracks = rec.tracks;
			trimmed[kept[i][0]] = outRec;
		}
		return trimmed;
	}
	function writeListenStats(stats) {
		const now = Date.now();
		try {
			localStorage.setItem(LCL_LISTEN_STATS_KEY, JSON.stringify({
				albums: pruneListenBucket(stats?.albums, 80, now),
				playlists: pruneListenBucket(stats?.playlists, 80, now),
			}));
		} catch {}
	}
	function countLocalUniqueTracks(entry, nowMs = Date.now()) {
		if (!entry || typeof entry !== "object") return 0;
		if (entry.tracks && typeof entry.tracks === "object") {
			let n = 0;
			for (const [tu, ts] of Object.entries(entry.tracks)) {
				const tMs = Number(ts) || 0;
				if (!tu || tMs <= 0 || (nowMs - tMs) > 31 * 86400000) continue;
				n++;
			}
			return n;
		}
		if (Array.isArray(entry.trackIds)) return new Set(entry.trackIds.filter(Boolean)).size;
		return 0;
	}
	function scoreLocalHabitEntry(entry, nowMs = Date.now(), kind = "album") {
		if (!entry || typeof entry !== "object" || !entry.days || typeof entry.days !== "object") {
			return { qualified: false, score: 0, totalMs: 0, activeDays: 0, recentStreakDays: 0, uniqueTracks: 0, lastPlayedAt: 0 };
		}
		let totalMs = 0;
		let totalPlays = 0;
		let totalSessions = 0;
		let activeDays = 0;
		let hoursPts = 0;
		let playsPts = 0;
		const activeAgeSet = new Set();

		for (const [dk, dv] of Object.entries(entry.days)) {
			if (!dv || typeof dv !== "object") continue;
			const age = dayDiffFromToday(dk, nowMs);
			if (age < 0 || age > 30) continue;
			const ms = Math.max(0, Number(dv.ms) || 0);
			const plays = Math.max(0, Number(dv.plays) || 0);
			const isActive = ms >= 60000 || plays >= 2;
			const sessions = Math.max(isActive ? 1 : 0, Number(dv.sessions) || 0);
			totalMs += ms;
			totalPlays += plays;
			totalSessions += sessions;
			if (isActive) {
				activeDays++;
				activeAgeSet.add(age);
			}
			const w = Math.exp(-age / 14);
			hoursPts += (ms / 3600000) * 18 * w;
			playsPts += Math.min(plays, 25) * 0.6 * w;
		}

		// Consecutive-day streak ending today or yesterday, or max consecutive run inside last 7 days
		let recentStreakDays = 0;
		let cur = 0;
		for (let age = 0; age <= 7; age++) {
			if (activeAgeSet.has(age)) {
				cur++;
				if (cur > recentStreakDays) recentStreakDays = cur;
			} else {
				cur = 0;
			}
		}

		const uniqueTracks = countLocalUniqueTracks(entry, nowMs);
		const meetsHabit = (
			totalMs >= 90 * 60 * 1000 ||
			totalPlays >= 18 ||
			(activeDays >= 2 && (totalMs >= 10 * 60 * 1000 || totalPlays >= 3)) ||
			(totalSessions >= 3 && totalMs >= 30 * 60 * 1000)
		);
		const qualified = meetsHabit && (kind !== "album" || uniqueTracks >= 4);
		if (!qualified) {
			return { qualified: false, score: 0, totalMs, activeDays, recentStreakDays, uniqueTracks, lastPlayedAt: Number(entry.lastPlayedAt) || 0 };
		}
		const daysPts = activeDays * 6;
		const streakPts = recentStreakDays >= 2 ? recentStreakDays * 10 : 0;
		return {
			qualified: true,
			score: hoursPts + playsPts + daysPts + streakPts,
			totalMs,
			activeDays,
			recentStreakDays,
			uniqueTracks,
			lastPlayedAt: Number(entry.lastPlayedAt) || 0,
		};
	}
	async function hydrateQuickPlayPlaylistMeta(rawUri) {
		const canon = normPinUri(rawUri);
		if (!canon || !canon.startsWith("spotify:playlist:")) return null;
		const existing = lclState.playlists.find((p) => normPinUri(p?.uri) === canon);
		if (existing?.name) return { name: existing.name, image: existing.image || "" };
		const cached = lclState.qpMetaCache.get(canon);
		if (cached?.name) return cached;
		let meta = null;
		try {
			if (typeof Spicetify.Platform?.PlaylistAPI?.getMetadata === "function") {
				const pm = await Spicetify.Platform.PlaylistAPI.getMetadata(canon);
				if (pm?.name) meta = { name: pm.name, image: pickBestImage(pm.images, 300) };
			}
		} catch {}
		if (!meta && Spicetify.CosmosAsync?.get) {
			try {
				const id = canon.split(":")[2];
				if (id) {
					const rm = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/playlists/" + encodeURIComponent(id) + "?fields=name,images");
					if (rm?.name) meta = { name: rm.name, image: pickBestImage(rm.images, 300) };
				}
			} catch {}
		}
		if (meta?.name) {
			setCappedMap(lclState.qpMetaCache, canon, meta, 120);
			const stats = readListenStats();
			if (stats.playlists[canon]) {
				stats.playlists[canon].name = stats.playlists[canon].name || meta.name;
				if (!stats.playlists[canon].image && meta.image) stats.playlists[canon].image = meta.image;
				writeListenStats(stats);
			}
		}
		return meta;
	}
	function flushActiveListenSession(onUpdated) {
		const active = lclState.activeListenSession;
		if (!active || !active.startedAt) return false;
		const now = Date.now();
		const maxCap = Math.min(Number(active.durationMs) || 300000, 600000);
		const elapsedMs = Math.min(Math.max(0, now - active.startedAt), maxCap);
		active.startedAt = now;
		// Skip filter: ignore tracks played for less than 20 seconds
		if (elapsedMs < 20000) return false;

		const stats = readListenStats();
		const dk = localDayKey(now);
		let changed = false;
		const creditBucket = (bucket, uri, meta, isPlaylist) => {
			if (!uri) return;
			const prev = bucket[uri] && typeof bucket[uri] === "object"
				? bucket[uri]
				: { days: {}, lastPlayedAt: 0, name: "", subtitle: isPlaylist ? "Playlist" : "Album", image: "" };
			if (!prev.days || typeof prev.days !== "object") prev.days = {};
			const dayRec = prev.days[dk] && typeof prev.days[dk] === "object"
				? prev.days[dk]
				: { ms: 0, plays: 0, sessions: 0 };
			dayRec.ms = (Number(dayRec.ms) || 0) + elapsedMs;
			if (!active.creditedPlay) dayRec.plays = (Number(dayRec.plays) || 0) + 1;
			if (!dayRec.sessions || (now - (Number(prev.lastPlayedAt) || 0)) >= 45 * 60 * 1000) {
				dayRec.sessions = (Number(dayRec.sessions) || 0) + 1;
			}
			prev.days[dk] = dayRec;
			if (!isPlaylist && active.uri) {
				if (!prev.tracks || typeof prev.tracks !== "object") prev.tracks = {};
				prev.tracks[active.uri] = now;
			}
			prev.lastPlayedAt = now;
			if (meta?.name && !prev.name) prev.name = meta.name;
			if (meta?.subtitle && (!prev.subtitle || prev.subtitle === "Album")) prev.subtitle = meta.subtitle;
			if (meta?.image && !prev.image) prev.image = meta.image;
			bucket[uri] = prev;
			changed = true;
			if (isPlaylist && !prev.name) {
				hydrateQuickPlayPlaylistMeta(uri).then((m) => { if (m?.name && typeof onUpdated === "function") onUpdated(); }).catch(() => {});
			}
		};

		if (active.albUri && active.albUri.startsWith("spotify:album:")) {
			creditBucket(stats.albums, active.albUri, active.meta?.album, false);
		}
		if (active.ctxUri && active.ctxUri.startsWith("spotify:playlist:") && !isBlockedQuickPlayPlaylist(active.ctxUri, active.meta?.playlist?.name)) {
			creditBucket(stats.playlists, active.ctxUri, active.meta?.playlist, true);
		}
		if (changed) {
			active.creditedPlay = true;
			if (!Array.isArray(lclState.recentLocalFlushes)) lclState.recentLocalFlushes = [];
			lclState.recentLocalFlushes.push({ uri: active.uri, at: now });
			if (lclState.recentLocalFlushes.length > 40) lclState.recentLocalFlushes.splice(0, lclState.recentLocalFlushes.length - 40);
			writeListenStats(stats);
		}
		return changed;
	}
	function beginActiveListenSession(onUpdated) {
		const flushed = flushActiveListenSession(onUpdated);
		const item = Spicetify.Player?.data?.item;
		const ctx = Spicetify.Player?.data?.context;
		const itemUri = String(item?.uri || "");
		if (!itemUri) {
			lclState.activeListenSession = null;
			return flushed;
		}
		const ctxUri = normPinUri(ctx?.uri || "");
		// Strict context separation: ONLY credit an album when playing directly from that album context
		const albUri = ctxUri.startsWith("spotify:album:") ? ctxUri : "";
		const libAl = albUri ? lclState.albums.find((a) => normPinUri(a?.uri) === albUri) : null;
		const libPl = ctxUri.startsWith("spotify:playlist:") ? lclState.playlists.find((p) => normPinUri(p?.uri) === ctxUri) : null;
		const cachedPl = ctxUri.startsWith("spotify:playlist:") ? lclState.qpMetaCache.get(ctxUri) : null;
		const artistSub = Array.isArray(item?.artists) ? item.artists.map((a) => a?.name).filter(Boolean).join(", ") : "";
		const albImg = pickBestImage(item?.album?.images, 300) || artworkUrl(item?.metadata?.image_url) || "";
		const durationMs = Number(item?.duration?.milliseconds || item?.duration_ms || safePlayer(() => Spicetify.Player?.getDuration?.(), 0)) || 210000;
		const playingNow = safePlayer(() => Boolean(Spicetify.Player?.isPlaying?.()), true);
		lclState.activeListenSession = {
			uri: itemUri,
			albUri: albUri.startsWith("spotify:album:") ? albUri : "",
			ctxUri: ctxUri.startsWith("spotify:playlist:") ? ctxUri : "",
			startedAt: playingNow ? Date.now() : 0,
			durationMs,
			creditedPlay: false,
			meta: {
				album: {
					name: item?.album?.name || libAl?.name || "",
					subtitle: artistSub || libAl?.subtitle || "Album",
					image: albImg || libAl?.image || "",
				},
				playlist: {
					name: libPl?.name || cachedPl?.name || ctx?.metadata?.context_description || "",
					subtitle: "Playlist",
					image: libPl?.image || cachedPl?.image || "",
				},
			},
		};
		return flushed;
	}
	function recordLivePlayForQuickPlay(onUpdated) {
		return beginActiveListenSession(onUpdated);
	}

	async function loadLclRecentAndTop() {
		const USER_TOP_CONTENT_DEF = {
			name: "userTopContent",
			operation: "query",
			sha256Hash: "61b7353d3625780022dbc63d459eb64cd609e7e5e2a820f9160d65030efe2e15",
			value: null,
		};
		const HOME_GRAPHQL_DEF = {
			name: "home",
			operation: "query",
			sha256Hash: "b15801631eddd11480e2ffff75f2e7e68678c3f2fa4e9893829ee6b7dff1ff0b",
			value: null,
		};
		const now = Date.now();
		const curItem = safePlayer(() => Spicetify.Player?.data?.item, null);
		const curCtx = safePlayer(() => Spicetify.Player?.data?.context, null);
		const curCtxCanon = normPinUri(curCtx?.uri || "");
		const curPlayAlbUri = normPinUri(curItem?.album?.uri || (curCtxCanon.startsWith("spotify:album:") ? curCtxCanon : ""));
		const curPlayPlUri = curCtxCanon.startsWith("spotify:playlist:") ? curCtxCanon : "";
		let localStats = readListenStats();
		const isLocallyQualified = (type, canon) => {
			const bucket = type === "album" ? localStats.albums : localStats.playlists;
			return Boolean(bucket && bucket[canon] && scoreLocalHabitEntry(bucket[canon], now, type).qualified);
		};
		const localAlbumTrackCount = (canon) => countLocalUniqueTracks(localStats.albums?.[canon], now);

		const sources = {
			userTopShort: 0,
			userTopMid: 0,
			homeShorts: 0,
			homeHabit: 0,
			playHistory: 0,
			webRecent: 0,
			crossDeviceIngested: 0,
			webTopShort: 0,
			webTopMid: 0,
		};

		const gqlReq = Spicetify.GraphQL?.Request;
		const cosmosGet = Spicetify.CosmosAsync?.get;
		const playHistApi = Spicetify.Platform?.PlayHistoryAPI;

		const fetchUserTopGql = (timeRange) => {
			if (typeof gqlReq !== "function") return Promise.resolve(null);
			const def = Spicetify.GraphQL?.Definitions?.userTopContent || USER_TOP_CONTENT_DEF;
			return gqlReq(def, {
				includeTopArtists: false,
				topArtistsInput: { offset: 0, limit: 1, sortBy: "AFFINITY", timeRange: "SHORT_TERM" },
				includeTopTracks: true,
				topTracksInput: { offset: 0, limit: 50, sortBy: "AFFINITY", timeRange },
			});
		};
		const fetchHomeGql = () => {
			if (typeof gqlReq !== "function") return Promise.resolve(null);
			const def = Spicetify.GraphQL?.Definitions?.home || HOME_GRAPHQL_DEF;
			let tz = "";
			try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
			return gqlReq(def, {
				timeZone: tz,
				sp_t: "",
				facet: "",
				sectionItemsLimit: 12,
				homeEndUserIntegration: "INTEGRATION_DESKTOP",
				includeHomeChapterVideoCards: false,
				includeEpisodeContentRatingsV2: false,
			});
		};
		const fetchPlayHistory = () => {
			if (typeof playHistApi?.getContents !== "function") return Promise.resolve(null);
			return playHistApi.getContents();
		};
		const fetchWeb = (url) => (typeof cosmosGet === "function" ? cosmosGet(url) : Promise.resolve(null));

		const homeCache = lclState.homeGqlCache || { fetchedAt: 0, homeShorts: [], homeHabitShelves: [], homeRecentShelf: [] };
		const useHomeCache = (now - (Number(homeCache.fetchedAt) || 0)) < 15 * 60 * 1000 && (homeCache.homeShorts.length > 0 || homeCache.homeHabitShelves.length > 0);
		const [
			topShortGqlRes,
			topMidGqlRes,
			homeGqlRes,
			playHistRes,
			webRecentRes,
			webTopShortRes,
			webTopMidRes,
		] = await Promise.allSettled([
			fetchUserTopGql("SHORT_TERM"),
			fetchUserTopGql("MID_TERM"),
			useHomeCache ? Promise.resolve(null) : fetchHomeGql(),
			fetchPlayHistory(),
			fetchWeb("https://api.spotify.com/v1/me/player/recently-played?limit=50"),
			fetchWeb("https://api.spotify.com/v1/me/top/tracks?limit=50&time_range=short_term"),
			fetchWeb("https://api.spotify.com/v1/me/top/tracks?limit=50&time_range=medium_term"),
		]);

		const valOf = (r) => (r && r.status === "fulfilled" ? r.value : null);
		const rpAlbStats = new Map();
		const rpPlStats = new Map();
		const nativePlayHistAlbs = new Map();
		const touchStat = (map, rawUri, durMs, playedMs, dayKey, meta = null, trackUri = "") => {
			const canon = normPinUri(rawUri);
			if (!canon) return;
			const cur = map.get(canon) || { plays: 0, ms: 0, days: new Set(), tracks: new Set(), lastPlayedAt: 0, name: "", subtitle: "", image: "" };
			cur.plays += 1;
			cur.ms += Math.max(0, Number(durMs) || 180000);
			if (dayKey) cur.days.add(dayKey);
			if (trackUri) cur.tracks.add(trackUri);
			if (playedMs > cur.lastPlayedAt) cur.lastPlayedAt = playedMs;
			if (meta) {
				if (!cur.name && meta.name) cur.name = meta.name;
				if (!cur.subtitle && meta.subtitle) cur.subtitle = meta.subtitle;
				if (!cur.image && meta.image) cur.image = meta.image;
			}
			map.set(canon, cur);
		};

		// Parse Web API recently-played
		const webRecentData = valOf(webRecentRes);
		const webRecentItems = Array.isArray(webRecentData?.items) ? webRecentData.items : [];
		let webRecentTracks = [];
		if (webRecentItems.length) {
			sources.webRecent = webRecentItems.length;
			sources.crossDeviceIngested = ingestCrossDeviceRecentlyPlayed(webRecentItems);
			localStats = readListenStats();
			const seen = new Set();
			for (let i = 0; i < webRecentItems.length; i++) {
				const e = webRecentItems[i];
				const t = e?.track;
				if (!t?.uri) continue;
				const parsedMs = Date.parse(e?.played_at || "");
				const playedMs = Number.isFinite(parsedMs) ? parsedMs : (now - i * 180000);
				const dk = localDayKey(playedMs);
				const durMs = Number(t.duration_ms) || 180000;
				const ctxUri = normPinUri(e?.context?.uri || "");
				const albImg = pickBestImage(t.album?.images, 300);
				const artistStr = t.artists?.map((a) => a.name).filter(Boolean).join(", ") || "";
				// Strict context separation: ONLY credit an album when played directly from that album context
				if (ctxUri.startsWith("spotify:album:")) {
					touchStat(rpAlbStats, ctxUri, durMs, playedMs, dk, { name: t.album?.name || "", subtitle: artistStr || "Album", image: albImg }, t.uri);
				} else if (ctxUri.startsWith("spotify:playlist:") && !isBlockedQuickPlayPlaylist(ctxUri)) {
					touchStat(rpPlStats, ctxUri, durMs, playedMs, dk, { subtitle: "Playlist" }, t.uri);
				}
				if (!seen.has(t.uri) && webRecentTracks.length < 12) {
					seen.add(t.uri);
					webRecentTracks.push({ uri: t.uri, name: t.name || "Track", artist: artistStr, image: albImg, durationMs: durMs });
				}
			}
		}

		// Parse native Platform.PlayHistoryAPI.getContents()
		const playHistData = valOf(playHistRes);
		const playHistItems = Array.isArray(playHistData?.items) ? playHistData.items : [];
		let nativeRecentTracks = [];
		if (playHistItems.length) {
			sources.playHistory = playHistItems.length;
			const seen = new Set();
			for (let i = 0; i < playHistItems.length; i++) {
				const it = playHistItems[i];
				if (!it?.uri) continue;
				const durMs = Number(it?.duration?.milliseconds || it?.duration_ms) || 180000;
				const albUri = normPinUri(it?.album?.uri || "");
				const albImg = pickBestImage(it?.album?.images || it?.images, 300);
				const artistStr = Array.isArray(it?.artists) ? it.artists.map((a) => a?.name).filter(Boolean).join(", ") : "";
				if (albUri.startsWith("spotify:album:")) {
					touchStat(nativePlayHistAlbs, albUri, durMs, now - i * 180000, "", { name: it.album?.name || "", subtitle: artistStr || "Album", image: albImg }, it.uri);
				}
				if (!seen.has(it.uri) && nativeRecentTracks.length < 12) {
					seen.add(it.uri);
					nativeRecentTracks.push({ uri: it.uri, name: it.name || "Track", artist: artistStr, image: albImg, durationMs: durMs });
				}
			}
		}
		if (webRecentTracks.length) lclState.recentTracks = webRecentTracks;
		else if (nativeRecentTracks.length) lclState.recentTracks = nativeRecentTracks;

		// Parse native GraphQL home FIRST (with 15-min snapshot cache so Home re-opens stay 100% consistent)
		let homeShorts = [];
		let homeHabitShelves = [];
		let homeRecentShelf = [];
		if (useHomeCache) {
			homeShorts = homeCache.homeShorts.slice();
			homeHabitShelves = homeCache.homeHabitShelves.slice();
			homeRecentShelf = homeCache.homeRecentShelf.slice();
		} else {
			const homeData = valOf(homeGqlRes);
			const homeSections = homeData?.data?.home?.sectionContainer?.sections?.items || [];
			const extractHomeEntity = (item) => {
				const data = item?.content?.data;
				if (!data) return null;
				const canon = normPinUri(data.uri || item?.uri || "");
				if (!canon || canon === "spotify:collection:tracks") return null;
				if (data.__typename === "Album" || canon.startsWith("spotify:album:")) {
					const artistStr = Array.isArray(data.artists?.items) ? data.artists.items.map((a) => a?.profile?.name).filter(Boolean).join(", ") : "";
					return {
						type: "album",
						uri: canon,
						name: data.name || "",
						subtitle: artistStr || "Album",
						image: pickBestImage(data.coverArt?.sources, 300),
					};
				}
				if (data.__typename === "Playlist" || canon.startsWith("spotify:playlist:")) {
					if (isBlockedQuickPlayPlaylist(canon, data.name)) return null;
					const imgSources = data.images?.items?.[0]?.sources || data.images?.sources || [];
					return {
						type: "playlist",
						uri: canon,
						name: data.name || "",
						subtitle: "Playlist",
						image: pickBestImage(imgSources, 300),
					};
				}
				return null;
			};
			const habitTitleRe = /^(jump\s*back\s*in|heavy\s*rotation|your\s*heavy\s*rotation)$/i;
			for (const sec of homeSections) {
				const tname = sec?.data?.__typename || "";
				const title = String(sec?.data?.title?.transformedLabel || "").trim();
				const sItems = sec?.sectionItems?.items || [];
				if (!Array.isArray(sItems) || !sItems.length) continue;
				if (tname === "HomeShortsSectionData") {
					for (const it of sItems) {
						const ent = extractHomeEntity(it);
						if (ent) homeShorts.push(ent);
					}
				} else if (tname === "HomeRecentlyPlayedSectionData") {
					for (const it of sItems) {
						const ent = extractHomeEntity(it);
						if (ent) homeRecentShelf.push(ent);
					}
				} else if ((tname === "HomeGenericSectionData" || tname === "HomeGridSectionData") && habitTitleRe.test(title)) {
					for (const it of sItems) {
						const ent = extractHomeEntity(it);
						if (ent) homeHabitShelves.push(ent);
					}
				}
			}
			if (homeShorts.length > 0 || homeHabitShelves.length > 0) {
				lclState.homeGqlCache = { fetchedAt: now, homeShorts: homeShorts.slice(), homeHabitShelves: homeHabitShelves.slice(), homeRecentShelf: homeRecentShelf.slice() };
			} else if (homeCache.homeShorts.length > 0 || homeCache.homeHabitShelves.length > 0) {
				homeShorts = homeCache.homeShorts.slice();
				homeHabitShelves = homeCache.homeHabitShelves.slice();
				homeRecentShelf = homeCache.homeRecentShelf.slice();
			}
		}
		sources.homeShorts = homeShorts.length;
		sources.homeHabit = homeHabitShelves.length;

		// Library-or-played filter prevents unsaved Spotify promo/algorithmic items from leaking into Quick Play
		const savedAlbumSet = new Set(lclState.albums.map((a) => normPinUri(a?.uri)).filter(Boolean));
		const savedPlaylistSet = new Set(lclState.playlists.map((p) => normPinUri(p?.uri)).filter(Boolean));
		const isAllowedHomeEntity = (ent) => {
			if (!ent?.uri) return false;
			if (ent.type === "playlist") {
				if (isBlockedQuickPlayPlaylist(ent.uri, ent.name)) return false;
				return savedPlaylistSet.size === 0 || savedPlaylistSet.has(ent.uri) || rpPlStats.has(ent.uri) || Boolean(localStats.playlists?.[ent.uri]);
			}
			if (ent.type === "album") {
				return savedAlbumSet.size === 0 || savedAlbumSet.has(ent.uri) || rpAlbStats.has(ent.uri) || Boolean(localStats.albums?.[ent.uri]);
			}
			return false;
		};
		homeShorts = homeShorts.filter(isAllowedHomeEntity);
		homeHabitShelves = homeHabitShelves.filter(isAllowedHomeEntity);
		homeRecentShelf = homeRecentShelf.filter(isAllowedHomeEntity);

		const albScores = new Map();
		const plScores = new Map();
		const topConfirmedAlbums = new Set();
		const directAlbumMap = readDirectAlbumEvidence(now);
		const directAlbumEvidence = new Set(Object.keys(directAlbumMap));
		let directAlbumDirty = false;
		const markDirectAlbum = (canon) => {
			if (!canon || !canon.startsWith("spotify:album:")) return;
			directAlbumEvidence.add(canon);
			directAlbumMap[canon] = now;
			directAlbumDirty = true;
		};
		for (const ent of homeShorts) {
			if (ent.type === "album") markDirectAlbum(ent.uri);
		}
		for (const ent of homeHabitShelves) {
			if (ent.type === "album") markDirectAlbum(ent.uri);
		}
		for (const [rawUri, loc] of Object.entries(localStats.albums || {})) {
			const canon = normPinUri(rawUri);
			if (canon && scoreLocalHabitEntry(loc, now, "album").qualified) markDirectAlbum(canon);
		}

		const addServerScore = (map, canon, score, meta = null) => {
			if (!canon || !(score > 0)) return;
			const cur = map.get(canon) || { score: 0, activeDays: 0, totalMs: 0, lastPlayedAt: 0, name: "", subtitle: "", image: "" };
			cur.score += score;
			if (meta) {
				if ((Number(meta.activeDays) || 0) > cur.activeDays) cur.activeDays = Number(meta.activeDays) || 0;
				cur.totalMs += Number(meta.totalMs) || 0;
				if ((Number(meta.lastPlayedAt) || 0) > cur.lastPlayedAt) cur.lastPlayedAt = Number(meta.lastPlayedAt) || 0;
				if (!cur.name && meta.name) cur.name = meta.name;
				if (!cur.subtitle && meta.subtitle) cur.subtitle = meta.subtitle;
				if (!cur.image && meta.image) cur.image = meta.image;
			}
			map.set(canon, cur);
		};

		// Qualification gate on Web recently-played (albums REQUIRE direct album context AND 4+ unique tracks)
		// Skip adding server score when already locally qualified (zero double-counting after cross-device ingestion!)
		for (const [canon, st] of rpAlbStats.entries()) {
			const dayCount = st.days.size;
			if (st.tracks.size >= 4 && (dayCount >= 2 || st.plays >= 5 || st.ms >= 20 * 60 * 1000)) {
				markDirectAlbum(canon);
				if (!isLocallyQualified("album", canon)) {
					const sc = (st.ms / 3600000) * 18 + st.plays * 1.4 + (dayCount >= 2 ? dayCount * 10 : 0);
					addServerScore(albScores, canon, sc, { activeDays: dayCount, totalMs: st.ms, lastPlayedAt: st.lastPlayedAt, name: st.name, subtitle: st.subtitle, image: st.image });
				}
			}
		}
		if (directAlbumDirty) writeDirectAlbumEvidence(directAlbumMap, now);
		for (const [canon, st] of rpPlStats.entries()) {
			const dayCount = st.days.size;
			if (dayCount >= 2 || st.plays >= 5 || st.ms >= 20 * 60 * 1000) {
				if (!isLocallyQualified("playlist", canon)) {
					const sc = (st.ms / 3600000) * 18 + st.plays * 1.4 + (dayCount >= 2 ? dayCount * 10 : 0);
					addServerScore(plScores, canon, sc, { activeDays: dayCount, totalMs: st.ms, lastPlayedAt: st.lastPlayedAt, subtitle: "Playlist" });
				}
			}
		}

		// Fold PlayHistoryAPI album stats ONLY with 4+ unique tracks, directAlbumEvidence, and when Web recently-played returned 0 items
		const qualifiedPlayHistAlbs = new Set();
		for (const [canon, st] of nativePlayHistAlbs.entries()) {
			if (st.tracks.size >= 4 && (st.plays >= 5 || st.ms >= 20 * 60 * 1000) && directAlbumEvidence.has(canon)) {
				qualifiedPlayHistAlbs.add(canon);
				if (sources.webRecent === 0) {
					const sc = (st.ms / 3600000) * 18 + st.plays * 1.4;
					addServerScore(albScores, canon, sc, { totalMs: st.ms, lastPlayedAt: st.lastPlayedAt, name: st.name, subtitle: st.subtitle, image: st.image });
				}
			}
		}

		// Helper to tally top track items (track-only endpoints require 4+ unique tracks AND directAlbumEvidence)
		const tallyTopTrackItems = (items, isShortTerm, rankMult, countMult) => {
			const grp = new Map();
			for (let i = 0; i < items.length; i++) {
				const t = items[i];
				if (!t?.albUri || !t.albUri.startsWith("spotify:album:")) continue;
				const rankW = 0.5 + 1.5 * ((items.length - i) / Math.max(1, items.length));
				const g = grp.get(t.albUri) || { count: 0, tracks: new Set(), rankSum: 0, bestRank: 999, name: "", subtitle: "", image: "" };
				g.count++;
				if (t.uri) g.tracks.add(t.uri);
				g.rankSum += rankW;
				if (i + 1 < g.bestRank) g.bestRank = i + 1;
				if (!g.name && t.albName) g.name = t.albName;
				if (!g.subtitle && t.artist) g.subtitle = t.artist;
				if (!g.image && t.image) g.image = t.image;
				grp.set(t.albUri, g);
			}
			for (const [canon, g] of grp.entries()) {
				if (g.tracks.size >= 4 && directAlbumEvidence.has(canon)) {
					topConfirmedAlbums.add(canon);
					addServerScore(albScores, canon, g.rankSum * rankMult + g.count * countMult, { name: g.name, subtitle: g.subtitle || "Album", image: g.image });
				}
			}
		};

		// Parse native GraphQL userTopContent (SHORT_TERM & MID_TERM)
		const parseGqlTopTracks = (raw) => {
			const list = raw?.data?.me?.profile?.topTracks?.items;
			if (!Array.isArray(list)) return [];
			const out = [];
			for (const it of list) {
				const d = it?.data;
				if (!d || d.__typename !== "Track" || !d.albumOfTrack?.uri) continue;
				const artist = Array.isArray(d.artists?.items) ? d.artists.items.map((a) => a?.profile?.name).filter(Boolean).join(", ") : "";
				const image = pickBestImage(d.albumOfTrack?.coverArt?.sources, 300);
				out.push({
					uri: d.uri || "",
					name: d.name || "Track",
					artist,
					image,
					durationMs: Number(d.duration?.totalMilliseconds) || 0,
					albUri: normPinUri(d.albumOfTrack?.uri || ""),
					albName: d.albumOfTrack?.name || "",
				});
			}
			return out;
		};
		const parseWebTopTracks = (raw) => {
			const list = raw?.items;
			if (!Array.isArray(list)) return [];
			const out = [];
			for (const t of list) {
				if (!t?.uri) continue;
				const artist = Array.isArray(t.artists) ? t.artists.map((a) => a?.name).filter(Boolean).join(", ") : "";
				const image = pickBestImage(t.album?.images, 300);
				out.push({
					uri: t.uri,
					name: t.name || "Track",
					artist,
					image,
					durationMs: Number(t.duration_ms) || 0,
					albUri: normPinUri(t.album?.uri || ""),
					albName: t.album?.name || "",
				});
			}
			return out;
		};

		const gqlShortItems = parseGqlTopTracks(valOf(topShortGqlRes));
		const gqlMidItems = parseGqlTopTracks(valOf(topMidGqlRes));
		const webShortItems = parseWebTopTracks(valOf(webTopShortRes));
		const webMidItems = parseWebTopTracks(valOf(webTopMidRes));

		if (gqlShortItems.length) {
			sources.userTopShort = gqlShortItems.length;
			tallyTopTrackItems(gqlShortItems, true, 3.4, 2.6);
		} else if (webShortItems.length) {
			sources.webTopShort = webShortItems.length;
			tallyTopTrackItems(webShortItems, true, 3.2, 2.5);
		}
		if (gqlMidItems.length) {
			sources.userTopMid = gqlMidItems.length;
			tallyTopTrackItems(gqlMidItems, false, 1.6, 1.3);
		} else if (webMidItems.length) {
			sources.webTopMid = webMidItems.length;
			tallyTopTrackItems(webMidItems, false, 1.5, 1.2);
		}

		const topTrackSource = webShortItems.length ? webShortItems : gqlShortItems;
		if (topTrackSource.length) {
			lclState.topTracks = topTrackSource.slice(0, 12).map((t) => ({
				uri: t.uri,
				name: t.name,
				artist: t.artist,
				image: t.image,
				durationMs: t.durationMs,
			})).filter((t) => t.uri);
		}

		// Build confirmed sets for anti-current-play & known-under-4-tracks guards
		const confirmedAlbums = new Set(topConfirmedAlbums);
		for (const [canon, st] of rpAlbStats.entries()) {
			if (st.tracks.size >= 4 && (st.days.size >= 2 || st.plays >= 5 || st.ms >= 20 * 60 * 1000)) confirmedAlbums.add(canon);
		}
		for (const canon of qualifiedPlayHistAlbs) confirmedAlbums.add(canon);
		for (const [rawUri, loc] of Object.entries(localStats.albums || {})) {
			const canon = normPinUri(rawUri);
			if (canon && scoreLocalHabitEntry(loc, now, "album").qualified) confirmedAlbums.add(canon);
		}
		const confirmedPlaylists = new Set();
		for (const [canon, st] of rpPlStats.entries()) {
			if (st.days.size >= 2 || st.plays >= 5 || st.ms >= 20 * 60 * 1000) confirmedPlaylists.add(canon);
		}
		for (const [rawUri, loc] of Object.entries(localStats.playlists || {})) {
			const canon = normPinUri(rawUri);
			if (canon && scoreLocalHabitEntry(loc, now, "playlist").qualified) confirmedPlaylists.add(canon);
		}

		// Score Home Shorts (Spotify ML active rotation of both albums & playlists)
		for (let i = 0; i < homeShorts.length; i++) {
			const ent = homeShorts[i];
			if (ent.type === "album") {
				if (curPlayAlbUri && ent.uri === curPlayAlbUri && !confirmedAlbums.has(ent.uri)) continue;
				const localTrackCnt = localAlbumTrackCount(ent.uri);
				if (localTrackCnt > 0 && localTrackCnt < 4 && !confirmedAlbums.has(ent.uri)) continue;
				addServerScore(albScores, ent.uri, Math.max(3, 14 - i * 1.6), { name: ent.name, subtitle: ent.subtitle, image: ent.image });
			} else if (ent.type === "playlist") {
				if (curPlayPlUri && ent.uri === curPlayPlUri && !confirmedPlaylists.has(ent.uri)) continue;
				addServerScore(plScores, ent.uri, Math.max(4, 18 - i * 2.0), { name: ent.name, subtitle: ent.subtitle, image: ent.image });
			}
		}
		// Score Home Habit Shelves (Jump back in / Heavy rotation / On repeat)
		for (let i = 0; i < homeHabitShelves.length; i++) {
			const ent = homeHabitShelves[i];
			if (ent.type === "album") {
				if (curPlayAlbUri && ent.uri === curPlayAlbUri && !confirmedAlbums.has(ent.uri)) continue;
				const localTrackCnt = localAlbumTrackCount(ent.uri);
				if (localTrackCnt > 0 && localTrackCnt < 4 && !confirmedAlbums.has(ent.uri)) continue;
				addServerScore(albScores, ent.uri, Math.max(2, 10 - i * 1.0), { name: ent.name, subtitle: ent.subtitle, image: ent.image });
			} else if (ent.type === "playlist") {
				if (curPlayPlUri && ent.uri === curPlayPlUri && !confirmedPlaylists.has(ent.uri)) continue;
				addServerScore(plScores, ent.uri, Math.max(2.5, 13 - i * 1.3), { name: ent.name, subtitle: ent.subtitle, image: ent.image });
			}
		}
		// HomeRecentlyPlayedSectionData: tie-breaker boost (+2.0) ONLY for already-scored or locally-qualified items
		for (const ent of homeRecentShelf) {
			if (ent.type === "album") {
				const existing = albScores.get(ent.uri);
				if ((existing && existing.score > 0) || isLocallyQualified("album", ent.uri)) {
					addServerScore(albScores, ent.uri, 2.0, { name: ent.name, subtitle: ent.subtitle, image: ent.image });
				}
			} else if (ent.type === "playlist") {
				const existing = plScores.get(ent.uri);
				if ((existing && existing.score > 0) || isLocallyQualified("playlist", ent.uri)) {
					addServerScore(plScores, ent.uri, 2.0, { name: ent.name, subtitle: ent.subtitle, image: ent.image });
				}
			}
		}

		const missingPls = [];
		for (const [plUri, entry] of plScores.entries()) {
			if (!entry.name && !lclState.playlists.some((p) => normPinUri(p?.uri) === plUri) && !lclState.qpMetaCache.has(plUri)) {
				missingPls.push(plUri);
				if (missingPls.length >= 6) break;
			}
		}
		if (missingPls.length) {
			await Promise.all(missingPls.map((u) => hydrateQuickPlayPlaylistMeta(u).catch(() => null)));
		}
		const prevSrv = lclState.serverListenScores || { albums: new Map(), playlists: new Map() };
		lclState.serverListenScores = {
			albums: albScores.size > 0 ? albScores : prevSrv.albums,
			playlists: plScores.size > 0 ? plScores : prevSrv.playlists,
		};
		lclState.quickPlayDiagnostics = {
			...(lclState.quickPlayDiagnostics || { topAlbums: [], topPlaylists: [] }),
			refreshedAt: Date.now(),
			sources,
		};
	}

	async function loadLclUser() {
		try {
			const u = await Spicetify.Platform?.UserAPI?.getUser?.();
			if (u) {
				lclState.userProfile = {
					name: u.displayName || u.username || "",
					avatar: u.images?.[0]?.url || "",
				};
				return lclState.userProfile;
			}
		} catch {}
		return null;
	}

	function toMsSmart(v) {
		const n = Number(v);
		if (!Number.isFinite(n) || n < 0) return 0;
		return n > 0 && n < 1200 ? Math.round(n * 1000) : Math.round(n);
	}

	function parseSpicyLyricsPayload(raw) {
		const body = raw?.Body || raw?.body || raw;
		const content = body?.Content || body?.content || body?.Lines || body?.lines;
		if (!Array.isArray(content) || !content.length) return null;
		const type = String(body?.Type || body?.type || "Line");
		const out = [];
		for (const item of content) {
			if (!item) continue;
			const lead = item.Lead || item.lead || item;
			const sylRaw = lead?.Syllables || lead?.syllables || item?.syllables;
			let words = [];
			if (Array.isArray(sylRaw) && sylRaw.length) {
				words = sylRaw.map((s) => ({
					text: String(s?.Text ?? s?.text ?? s?.word ?? ""),
					startMs: toMsSmart(s?.StartTime ?? s?.startTimeMs ?? s?.start ?? item?.startTimeMs ?? item?.StartTime ?? 0),
					endMs: toMsSmart(s?.EndTime ?? s?.endTimeMs ?? s?.end ?? item?.endTimeMs ?? item?.EndTime ?? 0),
					part: Boolean(s?.IsPartOfWord || s?.isPartOfWord),
				})).filter((w) => w.text.length > 0);
			}
			let text = "";
			if (words.length) {
				text = words.map((w, idx) => (idx > 0 && !words[idx - 1].part && !/^\s/.test(w.text) ? " " : "") + w.text).join("").trim();
			} else {
				text = String(lead?.Text ?? lead?.text ?? item?.text ?? item?.words ?? "").trim();
			}
			if (!text || text === "♪") continue;
			const startMs = words.length ? words[0].startMs : toMsSmart(lead?.StartTime ?? item?.StartTime ?? item?.startTimeMs ?? 0);
			const endMs = words.length ? words[words.length - 1].endMs : toMsSmart(lead?.EndTime ?? item?.EndTime ?? item?.endTimeMs ?? 0);
			out.push({ ms: startMs, endMs: endMs > startMs ? endMs : startMs + 3200, text, words });
		}
		return out.length ? { lines: out, source: "SpicyLyrics", type } : null;
	}

	function readSpicyLyricsLocalCache(trackId) {
		try {
			if (typeof localStorage === "undefined") return null;
			for (let i = 0; i < localStorage.length; i++) {
				const k = localStorage.key(i) || "";
				if (!/spicy[-_]?lyrics/i.test(k)) continue;
				const val = localStorage.getItem(k);
				if (!val || !val.includes(trackId)) continue;
				try {
					const parsedJson = JSON.parse(val);
					const cand = parsedJson?.id === trackId || parsedJson?.Body?.id === trackId
						? parsedJson
						: (parsedJson?.[trackId] || parsedJson?.data?.[trackId] || null);
					if (cand) {
						const res = parseSpicyLyricsPayload(cand);
						if (res) return res;
					}
				} catch {}
			}
		} catch {}
		return null;
	}

	function isSpicyLyricsInstalled() {
		try {
			if (document.getElementById("SpicyLyricsPage")) return true;
			if (document.getElementById("SpicyLyricsNPVCard")) return true;
			if (document.getElementById("SpicyLyricsPageSvg")) return true;
			if (document.body?.classList?.contains("SpicyLyrics_NPVCardEnabled")) return true;
			if (document.body?.classList?.contains("SpicyLyrics_RemoveSpotifyLyricsButton")) return true;
			if (window._spicy_lyrics_metadata || window.SpicyLyrics) return true;
			if (document.querySelector?.('[data-testid="spicy-lyrics-button"], style[data-spicy-lyrics], link[href*="spicy-lyrics"]')) return true;
		} catch {}
		return false;
	}

	function parseLrcText(lrc) {
		if (typeof lrc !== "string" || !lrc.trim()) return null;
		const lines = [];
		for (const rawLine of lrc.split(/\r?\n/)) {
			const match = /^\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\](.*)$/.exec(rawLine.trim());
			if (!match) continue;
			const min = Number(match[1]) || 0;
			const sec = Number(match[2]) || 0;
			const frac = match[3] ? Number(match[3].padEnd(3, "0")) : 0;
			const text = String(match[4] || "").trim();
			if (!text || text === "♪") continue;
			lines.push({ ms: min * 60000 + sec * 1000 + frac, endMs: 0, text, words: [] });
		}
		for (let i = 0; i < lines.length; i++) {
			lines[i].endMs = i + 1 < lines.length ? lines[i + 1].ms : lines[i].ms + 4000;
		}
		return lines.length ? { lines, source: "LRCLIB", type: "Line" } : null;
	}

	function firstValidLyrics(promises) {
		return new Promise((resolve) => {
			let remaining = promises.length;
			let done = false;
			if (!remaining) { resolve(null); return; }
			const finish = (val) => {
				if (done) return;
				done = true;
				resolve(val);
			};
			for (const p of promises) {
				Promise.resolve(p).then((val) => {
					if (val && Array.isArray(val.lines) && val.lines.length) finish(val);
					else if (--remaining === 0) finish(null);
				}).catch(() => {
					if (--remaining === 0) finish(null);
				});
			}
		});
	}

	async function fetchSyncedLyrics(trackId, trackMeta = null) {
		if (!trackId) return null;
		if (lclState.lyricsCache.has(trackId)) return lclState.lyricsCache.get(trackId);
		const cacheSet = (val) => {
			if (lclState.lyricsCache.size >= 40) lclState.lyricsCache.delete(lclState.lyricsCache.keys().next().value);
			lclState.lyricsCache.set(trackId, val);
			return val;
		};
		// 1. Synchronous SpicyLyrics local cache (0ms)
		const cachedSpicy = readSpicyLyricsLocalCache(trackId);
		if (cachedSpicy) return cacheSet(cachedSpicy);

		// 2. Race all providers IN PARALLEL (Spotify native, SpicyLyrics API, LRCLIB)
		//    instead of blocking up to 4s on SpicyLyrics API sequentially!
		const racers = [];
		if (Spicetify.CosmosAsync?.get) {
			racers.push(
				Spicetify.CosmosAsync.get(
					`https://spclient.wg.spotify.com/color-lyrics/v2/track/${encodeURIComponent(trackId)}?format=json&vocalRemoval=false&market=from_token`,
				).then((data) => {
					const lines = data?.lyrics?.lines;
					const isSynced = data?.lyrics?.syncType === "LINE_SYNCED" && Array.isArray(lines) && lines.length > 0;
					if (!isSynced) return null;
					const parsed = lines
						.map((l, idx, arr) => {
							const ms = Number(l.startTimeMs) || 0;
							const nextMs = idx + 1 < arr.length ? (Number(arr[idx + 1]?.startTimeMs) || ms + 3200) : ms + 3600;
							return { ms, endMs: nextMs > ms ? nextMs : ms + 3200, text: String(l.words || "").trim(), words: [] };
						})
						.filter((l) => l.text.length > 0 && l.text !== "♪");
					return parsed.length ? { lines: parsed, source: "Spotify Synced", type: "Line" } : null;
				}).catch(() => null),
			);
		}
		if (typeof fetch === "function") {
			racers.push((async () => {
				let t = 0;
				try {
					const ctrl = typeof AbortController === "function" ? new AbortController() : null;
					if (ctrl) t = setTimeout(() => { try { ctrl.abort(); } catch {} }, 1400);
					const resp = await fetch(
						`https://api.spicylyrics.org/v1/lyrics/${encodeURIComponent(trackId)}`,
						ctrl ? { signal: ctrl.signal } : undefined,
					);
					if (resp && resp.ok) {
						const json = await resp.json();
						return parseSpicyLyricsPayload(json);
					}
				} catch {} finally { if (t) clearTimeout(t); }
				return null;
			})());
			if (trackMeta?.title) {
				racers.push((async () => {
					let t = 0;
					try {
						const ctrl = typeof AbortController === "function" ? new AbortController() : null;
						if (ctrl) t = setTimeout(() => { try { ctrl.abort(); } catch {} }, 1600);
						const q = `https://lrclib.net/api/get?track_name=${encodeURIComponent(trackMeta.title)}&artist_name=${encodeURIComponent(trackMeta.artists || "")}`;
						const resp = await fetch(q, ctrl ? { signal: ctrl.signal } : undefined);
						if (resp && resp.ok) {
							const json = await resp.json();
							return parseLrcText(json?.syncedLyrics);
						}
					} catch {} finally { if (t) clearTimeout(t); }
					return null;
				})());
			}
		}
		const winner = await firstValidLyrics(racers);
		return cacheSet(winner);
	}

	function findActiveLyricIndex(lines, ms) {
		if (!lines || !lines.length) return -1;
		let lo = 0, hi = lines.length - 1, ans = -1;
		while (lo <= hi) {
			const mid = (lo + hi) >> 1;
			if (lines[mid].ms <= ms + 120) { ans = mid; lo = mid + 1; }
			else hi = mid - 1;
		}
		return ans;
	}

	function launcherDebugReport() {
		return {
			version: "soft-studio-os",
			initError: lclState.initError || null,
			prefs: { ...readLauncherPrefs() },
			view: lclState.view,
			portal: lclState.portal,
			states: {
				theaterOpen: lclState.theaterOpen,
				npTab: lclState.npTab,
				sideTab: lclState.sideTab,
				stageIdle: lclState.stageIdle,
				spicyLyrics: { ...lclState.activeLyricsMeta, installed: isSpicyLyricsInstalled() },
				nav: { history: lclState.viewHistory.length, forward: lclState.viewForward.length, lastSource: lclState.lastNavSource, browserHistoryId: lclState.browserHistoryId },
				quickPlay: lclState.quickPlayDiagnostics,
				spotlightOpen: lclState.spotlightOpen,
				quickOpen: lclState.quickOpen,
			},
			mounted: {
				osShell: !!document.getElementById("lcl-os-shell"),
				hudTop: !!document.getElementById("lcl-hud-top"),
				bottomDock: !!document.getElementById("lcl-bottom-dock"),
				futurePill: !!document.getElementById("lcl-future-pill"),
				nowPlayingSheet: !!document.getElementById("lcl-theater-stage"),
				sidePanel: !!document.getElementById("lcl-side-panel"),
				artistView: !!document.getElementById("lcl-artist-view"),
				libraryView: !!document.getElementById("lcl-library-view"),
				spotlight: !!document.getElementById("lcl-spotlight"),
			},
			counts: {
				playlists: lclState.playlists.length,
				albums: lclState.albums.length,
				pinned: lclState.pinned.length,
				recent: lclState.recentTracks.length,
				top: lclState.topTracks.length,
				lyricsCache: lclState.lyricsCache.size,
			},
		};
	}

	function initGlassCanvasLauncher() {
		try {
			for (const id of [
				"lcl-os-shell", "lcl-drawer-scrim", "lcl-lib-drawer", "lcl-queue-drawer",
				"lcl-lyrics-ribbon", "lcl-theater-stage", "lcl-spotlight", "lcl-playlist-picker", "lcl-quick-popover", "lcl-apps-popover",
			]) {
				document.getElementById(id)?.remove();
			}

			// ---------------- Sovereign Shell ----------------
			const osShell = document.createElement("div");
			osShell.id = "lcl-os-shell";
			osShell.className = "lcl-os-shell";

			const stageScrim = document.createElement("div");
			stageScrim.className = "lcl-stage-scrim";
			stageScrim.setAttribute("aria-hidden", "true");

			// ---------------- 1. Design A Top Pill Bar (NO Sidebar!) ----------------
			const hudTop = document.createElement("header");
			hudTop.id = "lcl-hud-top";
			hudTop.className = "lcl-hud-top";

			const hudLeft = document.createElement("div");
			hudLeft.className = "lcl-hud-left";
			const backBtn = document.createElement("button");
			backBtn.type = "button";
			backBtn.className = "lcl-icon-pill";
			backBtn.hidden = true;
			backBtn.title = "Back";
			backBtn.setAttribute("aria-label", "Back");
			backBtn.innerHTML = LCL_ICONS.back;
			backBtn.addEventListener("click", () => {
				safe(navigateBack);
			});

			const navPill = document.createElement("nav");
			navPill.id = "lcl-top-dock";
			navPill.className = "lcl-top-nav-pill";
			navPill.setAttribute("aria-label", "Primary navigation");
			const mkNav = (id, label, fn) => {
				const b = document.createElement("button");
				b.type = "button";
				b.className = "lcl-nav-tab";
				b.dataset.lclTab = id;
				b.textContent = label;
				b.addEventListener("click", (e) => {
					e.stopPropagation();
					if (lclState.theaterOpen) toggleTheater(false);
					setPortal(false);
					safe(fn);
				});
				return b;
			};
			const dockListen = mkNav("home", "Home", () => openView("home"));
			const dockBrowse = mkNav("explore", "Browse", () => openView("explore"));
			const dockLibrary = mkNav("library", "Library", () => openView("library", { filter: "all" }));
			navPill.append(dockListen, dockBrowse, dockLibrary);
			hudLeft.append(backBtn, navPill);

			const hudRight = document.createElement("div");
			hudRight.className = "lcl-hud-right";

			const topSearch = document.createElement("div");
			topSearch.className = "lcl-top-search";
			const topSearchIcon = document.createElement("span");
			topSearchIcon.className = "lcl-search-icon";
			topSearchIcon.innerHTML = LCL_ICONS.search;
			const topSearchInput = document.createElement("input");
			topSearchInput.type = "text";
			topSearchInput.className = "lcl-clean-input lcl-top-search-input";
			topSearchInput.placeholder = "Search music, artists…";
			topSearchInput.setAttribute("aria-label", "Search music and artists");
			const topSearchKbd = document.createElement("kbd");
			topSearchKbd.className = "lcl-search-kbd";
			topSearchKbd.textContent = "Ctrl K";
			topSearchKbd.title = "Open Spotlight Palette (Ctrl+K)";
			topSearchKbd.addEventListener("click", (e) => {
				e.preventDefault();
				e.stopPropagation();
				safe(openSpotlight);
			});
			const topSearchClear = document.createElement("button");
			topSearchClear.type = "button";
			topSearchClear.className = "lcl-clear-btn";
			topSearchClear.hidden = true;
			topSearchClear.setAttribute("aria-label", "Clear search");
			topSearchClear.innerHTML = LCL_ICONS.close;
			topSearch.append(topSearchIcon, topSearchInput, topSearchKbd, topSearchClear);

			const quickPill = document.createElement("button");
			quickPill.id = "lcl-quick-pill";
			quickPill.type = "button";
			quickPill.className = "lcl-profile-btn";
			quickPill.title = "Profile, Controls & GlassCanvas Settings";
			quickPill.setAttribute("aria-label", "Controls & Settings");
			const profileImg = document.createElement("img");
			profileImg.className = "lcl-profile-img";
			profileImg.alt = "";
			profileImg.hidden = true;
			const profileFallback = document.createElement("span");
			profileFallback.className = "lcl-profile-fallback";
			profileFallback.innerHTML = LCL_ICONS.sliders;
			const profileDot = document.createElement("span");
			profileDot.className = "lcl-profile-dot";
			profileDot.setAttribute("aria-hidden", "true");
			quickPill.append(profileImg, profileFallback, profileDot);
			quickPill.addEventListener("click", (e) => {
				e.stopPropagation();
				setQuickOpen(!lclState.quickOpen);
			});

			hudRight.append(topSearch, quickPill);
			hudTop.append(hudLeft, hudRight);

			// ---------------- Control Center Popover (Origin-Aware) ----------------
			const quickPop = document.createElement("div");
			quickPop.id = "lcl-quick-popover";
			quickPop.className = "lcl-popover";
			quickPop.dataset.open = "0";
			quickPop.setAttribute("role", "dialog");
			quickPop.setAttribute("aria-label", "Control Center");

			function buildQuickPopover() {
				quickPop.textContent = "";
				const addGroup = (label, opts, getCur, onPick) => {
					const g = document.createElement("div");
					g.className = "lcl-qp-group";
					const h = document.createElement("div");
					h.className = "lcl-qp-label";
					h.textContent = label;
					const row = document.createElement("div");
					row.className = "lcl-qp-row";
					const cur = getCur();
					for (const [id, name] of opts) {
						const b = document.createElement("button");
						b.type = "button";
						b.className = `lcl-qp-chip${id === cur ? " is-active" : ""}`;
						b.textContent = name;
						b.addEventListener("click", (e) => {
							e.stopPropagation();
							safe(() => onPick(id));
							buildQuickPopover();
						});
						row.appendChild(b);
					}
					g.append(h, row);
					quickPop.appendChild(g);
				};
				addGroup("Performance", PERF_MODES, () => perfProfile(), (id) => setPerfProfile(id));
				addGroup("Backdrop", BG_MODES, () => backgroundMode(), (id) => setBackgroundMode(id));
				addGroup("Glass", PANEL_MODES, () => panelsMode(), (id) => setPanelsMode(id));
				addGroup("Appearance", APPEARANCE_MODES, () => appearanceMode(), (id) => setAppearanceMode(id));

				const navGroup = document.createElement("div");
				navGroup.className = "lcl-qp-group";
				const navLabel = document.createElement("div");
				navLabel.className = "lcl-qp-label";
				navLabel.textContent = "More";
				const navRow = document.createElement("div");
				navRow.className = "lcl-qp-row";

				const mkChip = (txt, fn) => {
					const b = document.createElement("button");
					b.type = "button";
					b.className = "lcl-qp-chip";
					b.textContent = txt;
					b.addEventListener("click", (e) => { e.stopPropagation(); setQuickOpen(false); safe(fn); });
					return b;
				};
				navRow.appendChild(mkChip("Command Palette (Ctrl+K)", () => openSpotlight()));
				const apps = [
					["Marketplace", "marketplace"],
					["Visualizer", "visualizer"],
					["Listening Stats", "listening-stats"],
				];
				for (const [label, slug] of apps) {
					navRow.appendChild(mkChip(label, () => {
						setPortal(true);
						Spicetify.Platform?.History?.push?.(`/${slug}`);
					}));
				}
				navRow.appendChild(mkChip(lclState.portal ? "Return to Soft Studio" : "Native Spotify", () => setPortal(!lclState.portal)));
				navGroup.append(navLabel, navRow);
				quickPop.appendChild(navGroup);

				const foot = document.createElement("div");
				foot.className = "lcl-qp-foot";
				const allSetBtn = document.createElement("button");
				allSetBtn.type = "button";
				allSetBtn.className = "lcl-btn-primary lcl-qp-settings-btn";
				allSetBtn.textContent = "All Settings…";
				allSetBtn.addEventListener("click", (e) => {
					e.stopPropagation();
					setQuickOpen(false);
					openSettings();
				});
				foot.appendChild(allSetBtn);
				quickPop.appendChild(foot);
			}

			function setQuickOpen(open) {
				lclState.quickOpen = !!open;
				if (lclState.quickOpen) buildQuickPopover();
				quickPop.dataset.open = lclState.quickOpen ? "1" : "0";
				quickPill.classList.toggle("is-active", lclState.quickOpen);
			}

			document.addEventListener("click", (e) => {
				if (lclState.quickOpen && !quickPop.contains(e.target) && !quickPill.contains(e.target)) setQuickOpen(false);
			});

			// ---------------- 2. Scrollable Open-Air Stage ----------------
			const osStage = document.createElement("main");
			osStage.id = "lcl-os-stage";
			osStage.className = "lcl-os-stage";

			// Shared Card & Row Builders
			function makeCoverCard({ title, subtitle, image, active, circular, trackUri, contextUri, onOpen, onPlay }) {
				const card = document.createElement("div");
				card.className = `lcl-cover-card${active ? " is-active" : ""}${circular ? " is-artist-card" : ""}`;
				if (trackUri) card.dataset.trackUri = trackUri;
				card.setAttribute("role", "button");
				card.tabIndex = 0;
				const box = document.createElement("div");
				box.className = `lcl-cover-box${circular ? " is-artist" : ""}`;
				const appendArtistFallback = () => {
					const fb = document.createElement("span");
					fb.className = "lcl-artist-fallback";
					fb.textContent = artistInitials(title);
					box.insertBefore(fb, box.firstChild || null);
				};
				if (circular && !image) {
					appendArtistFallback();
				} else {
					const img = document.createElement("img");
					img.className = "lcl-cover-img";
					img.alt = "";
					img.loading = "lazy";
					img.decoding = "async";
					if (image) img.src = image;
					if (circular) {
						img.addEventListener("error", () => {
							img.remove();
							if (!box.querySelector(".lcl-artist-fallback")) appendArtistFallback();
						}, { once: true });
					}
					box.appendChild(img);
				}
				const fab = document.createElement("button");
				fab.type = "button";
				fab.className = "lcl-cover-play";
				fab.setAttribute("aria-label", `Play ${title}`);
				fab.innerHTML = LCL_ICONS.play;
				if (contextUri) {
					fab.dataset.playContextUri = contextUri;
					fab.dataset.playContextName = title || "";
					const isActiveCtx = Boolean(isCollectionContextActive(contextUri) && safePlayer(() => Spicetify.Player?.isPlaying?.(), false));
					fab.classList.toggle("is-playing", isActiveCtx);
					fab.innerHTML = isActiveCtx ? LCL_ICONS.pause : LCL_ICONS.play;
					fab.setAttribute("aria-label", (isActiveCtx ? "Pause" : "Play") + (title ? " " + title : ""));
				}
				fab.addEventListener("click", (e) => {
					e.stopPropagation();
					if (contextUri) {
						toggleOrPlayCollection(contextUri);
						return;
					}
					if (trackUri) { clearTrackHighlights(); syncActiveTrackIndicators(trackUri); }
					safe(onPlay);
				});
				box.appendChild(fab);

				const t = document.createElement("div");
				t.className = "lcl-cover-title";
				t.textContent = title;
				const s = document.createElement("div");
				s.className = "lcl-cover-sub";
				s.textContent = subtitle || "";
				card.append(box, t, s);
				card.addEventListener("click", () => { if (trackUri) { clearTrackHighlights(); syncActiveTrackIndicators(trackUri); } safe(onOpen); });
				card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); safe(onOpen); } });
				return card;
			}

			function makeJumpTile({ title, subtitle, image, onOpen, onPlay }) {
				const tile = document.createElement("div");
				tile.className = "lcl-jump-tile";
				tile.setAttribute("role", "button");
				tile.tabIndex = 0;
				const imgWrap = document.createElement("div");
				imgWrap.className = "lcl-jump-img-wrap";
				const img = document.createElement("img");
				img.className = "lcl-jump-img";
				img.alt = "";
				img.loading = "lazy";
				img.decoding = "async";
				if (image) img.src = image;
				imgWrap.appendChild(img);
				const meta = document.createElement("div");
				meta.className = "lcl-jump-meta";
				const t = document.createElement("div");
				t.className = "lcl-jump-title";
				t.textContent = title;
				const s = document.createElement("div");
				s.className = "lcl-jump-sub";
				s.textContent = subtitle || "";
				meta.append(t, s);
				const play = document.createElement("button");
				play.type = "button";
				play.className = "lcl-jump-play";
				play.setAttribute("aria-label", `Play ${title}`);
				play.innerHTML = LCL_ICONS.play;
				play.addEventListener("click", (e) => { e.stopPropagation(); safe(onPlay); });
				tile.append(imgWrap, meta, play);
				tile.addEventListener("click", () => safe(onOpen));
				tile.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); safe(onOpen); } });
				return tile;
			}

			function formatFullNumber(n) {
				const v = Number(n);
				if (!Number.isFinite(v) || v <= 0) return "";
				try { return Math.round(v).toLocaleString("en-US"); } catch { return String(Math.round(v)); }
			}

			function formatCompactNumber(n) {
				const v = Number(n);
				if (!Number.isFinite(v) || v <= 0) return "";
				if (v >= 1e9) return (v / 1e9).toFixed(2).replace(/\.?0+$/, "") + "B";
				if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
				if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
				return String(Math.round(v));
			}

			function extractAlbumIdFromUri(uri) {
				const s = String(uri || "");
				return s.startsWith("spotify:album:") ? s.split(":")[2] || "" : "";
			}

			function isMotionCoverAllowed() {
				if (document.hidden || lclState.portal) return false;
				try {
					if (typeof readLauncherPrefs === "function" && readLauncherPrefs().animatedCovers === false) return false;
				} catch {}
				try {
					if (typeof activeEngineConfig === "function" && activeEngineConfig().motionArtworkEnabled === false) return false;
				} catch {}
				try {
					if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return false;
				} catch {}
				if (safe(() => perfProfile?.()) === "max-saver") return false;
				return true;
			}

			function getCachedMotionCoverSync(albumId) {
				if (!albumId || typeof motionUpcCache === "undefined" || !motionUpcCache.has(albumId)) return undefined;
				const upc = motionUpcCache.get(albumId);
				if (!upc || (typeof isMotionMissed === "function" && isMotionMissed(upc))) return null;
				if (typeof motionSignedUrls !== "undefined" && motionSignedUrls.has(upc)) {
					return { url: motionSignedUrls.get(upc), upc, reused: true };
				}
				return undefined;
			}

			async function resolveMotionCoverUrl(albumId, forceFresh = false) {
				if (!albumId || typeof fetchAlbumUpc !== "function" || typeof fetchMotionArtworkUrl !== "function") return null;
				if (!forceFresh) {
					const syncHit = getCachedMotionCoverSync(albumId);
					if (syncHit !== undefined) return syncHit;
				}
				if (!forceFresh && lclState.motionCoverPending.has(albumId)) {
					return lclState.motionCoverPending.get(albumId);
				}
				const task = (async () => {
					const ctrl = typeof AbortController === "function" ? new AbortController() : null;
					const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch {} }, 4500) : 0;
					try {
						const upcRes = await fetchAlbumUpc(albumId, ctrl?.signal);
						const upc = upcRes?.upc;
						if (!upc || (typeof isMotionMissed === "function" && isMotionMissed(upc))) return null;
						const signed = await fetchMotionArtworkUrl(upc, ctrl?.signal, forceFresh);
						if (!signed?.url) return null;
						return { url: signed.url, upc, reused: Boolean(signed.reused) };
					} catch {
						return null;
					} finally {
						if (timer) clearTimeout(timer);
					}
				})();
				if (!forceFresh) lclState.motionCoverPending.set(albumId, task);
				try {
					return await task;
				} finally {
					if (!forceFresh) lclState.motionCoverPending.delete(albumId);
				}
			}

			function createMotionCoverVideo() {
				const vid = document.createElement("video");
				vid.className = "lcl-motion-cover";
				vid.muted = true;
				vid.loop = true;
				vid.playsInline = true;
				vid.autoplay = true;
				vid.preload = "auto";
				vid.disableRemotePlayback = true;
				vid.tabIndex = -1;
				vid.setAttribute("aria-hidden", "true");
				vid.dataset.albumId = "";
				vid.dataset.motionUrl = "";
				vid.dataset.reqSeq = "0";
				return vid;
			}

			function pauseMotionCoverVideo(vid, unload = false) {
				if (!vid) return;
				try { vid.pause?.(); } catch {}
				if (unload) {
					vid.classList.remove("is-ready");
					vid.dataset.albumId = "";
					vid.dataset.motionUrl = "";
					try { vid.removeAttribute?.("src"); } catch {}
					try { vid.load?.(); } catch {}
				}
			}

			async function activateMotionCoverSlot(vid, albumId) {
				if (!vid || !albumId) {
					pauseMotionCoverVideo(vid, true);
					return;
				}
				if (vid.dataset.albumId === albumId && vid.dataset.motionUrl) {
					if (vid.readyState >= 2) vid.classList.add("is-ready");
					try { vid.play?.()?.catch?.(() => {}); } catch {}
					return;
				}
				const seq = String((Number(vid.dataset.reqSeq) || 0) + 1);
				vid.dataset.reqSeq = seq;
				vid.classList.remove("is-ready");
				try { vid.pause?.(); } catch {}
				const attachAndPlay = (url, upc, reused, retried) => {
					if (vid.dataset.reqSeq !== seq || !vid.isConnected) return;
					vid.dataset.albumId = albumId;
					vid.dataset.motionUrl = url;
					const onReady = () => {
						if (vid.dataset.reqSeq !== seq) return;
						vid.classList.add("is-ready");
					};
					vid.addEventListener("loadeddata", onReady, { once: true });
					vid.addEventListener("playing", onReady, { once: true });
					vid.addEventListener("error", async () => {
						if (vid.dataset.reqSeq !== seq) return;
						if (typeof forgetMotionUrl === "function") safe(() => forgetMotionUrl(upc, url));
						if (!retried && reused) {
							const fresh = await resolveMotionCoverUrl(albumId, true);
							if (fresh?.url && vid.dataset.reqSeq === seq && vid.isConnected) {
								attachAndPlay(fresh.url, fresh.upc, false, true);
								return;
							}
						}
						if (typeof markMotionMissed === "function" && vid.error?.code && vid.error.code !== 2) {
							safe(() => markMotionMissed(upc));
						}
						pauseMotionCoverVideo(vid, true);
					}, { once: true });
					vid.src = url;
					try { vid.play?.()?.catch?.(() => {}); } catch {}
				};
				const syncHit = getCachedMotionCoverSync(albumId);
				if (syncHit !== undefined) {
					if (syncHit?.url) attachAndPlay(syncHit.url, syncHit.upc, true, false);
					else pauseMotionCoverVideo(vid, true);
					return;
				}
				const res = await resolveMotionCoverUrl(albumId, false);
				if (vid.dataset.reqSeq !== seq || !vid.isConnected) return;
				if (!res?.url) {
					pauseMotionCoverVideo(vid, true);
					return;
				}
				attachAndPlay(res.url, res.upc, res.reused, false);
			}

			function syncActiveMotionCovers() {
				const detailVid = detailView.querySelector?.(".lcl-motion-cover") || null;
				if (!isMotionCoverAllowed()) {
					pauseMotionCoverVideo(heroMotionVid, false);
					pauseMotionCoverVideo(thMotionVid, false);
					pauseMotionCoverVideo(detailVid, false);
					return;
				}
				const curAlbumId = extractAlbumIdFromUri(lclTrackInfo().albumUri);
				const detailAlbId = (lclState.view === "detail" && lclState.detailPayload?.type === "album")
					? extractAlbumIdFromUri(lclState.detailPayload?.uri)
					: "";
				if (lclState.theaterOpen) {
					pauseMotionCoverVideo(heroMotionVid, false);
					pauseMotionCoverVideo(detailVid, false);
					safe(() => activateMotionCoverSlot(thMotionVid, curAlbumId));
				} else if (detailAlbId && detailVid) {
					pauseMotionCoverVideo(heroMotionVid, false);
					pauseMotionCoverVideo(thMotionVid, false);
					safe(() => activateMotionCoverSlot(detailVid, detailAlbId));
				} else if (lclState.view === "home") {
					pauseMotionCoverVideo(thMotionVid, false);
					pauseMotionCoverVideo(detailVid, false);
					safe(() => activateMotionCoverSlot(heroMotionVid, curAlbumId));
				} else {
					pauseMotionCoverVideo(heroMotionVid, false);
					pauseMotionCoverVideo(thMotionVid, false);
					pauseMotionCoverVideo(detailVid, false);
				}
			}

			let idleCacheTrimTimer = 0;
			const triggerFocusCloudSync = (awayMs = 0) => {
				const now = Date.now();
				if (now - (lclState.lastCloudSyncAt || 0) < 60000 && awayMs < 30000) return;
				lclState.lastCloudSyncAt = now;
				lclState.lastRecentFetchAt = now;
				if (awayMs > 5 * 60 * 1000 && lclState.homeGqlCache) lclState.homeGqlCache.fetchedAt = 0;
				safe(() => {
					const skipPins = Date.now() < (lclState.ignoreNativePinUntil || 0);
					Promise.all([loadLclPlaylists(true), loadLclAlbums(true)]).then(async () => {
						if (!skipPins) await loadLclPinned(true);
						await loadLclRecentAndTop();
						safe(renderHomeRecentlyPlayed);
						safe(requestHomeShelvesRender);
						safe(requestLibraryRender);
						if (lclState.view === "detail" && lclState.detailPayload?.uri) {
							safe(() => syncDetailCollectionButtons(lclState.detailPayload.uri));
						}
					}).catch(() => {});
				});
			};
			document.addEventListener?.("visibilitychange", () => {
				safe(syncActiveMotionCovers);
				if (document.hidden) {
					lclState.lastHiddenAt = Date.now();
					safe(() => recordCurrentCollectionProgress(true));
					if (idleCacheTrimTimer) clearTimeout(idleCacheTrimTimer);
					idleCacheTrimTimer = setTimeout(() => {
						idleCacheTrimTimer = 0;
						if (!document.hidden) return;
						lclState.playlistTrackCache.clear();
						lclState.genreCache.clear();
						lclState.spotlightCache.clear();
					}, 60000);
				} else {
					if (idleCacheTrimTimer) {
						clearTimeout(idleCacheTrimTimer);
						idleCacheTrimTimer = 0;
					}
					const awayMs = lclState.lastHiddenAt ? Math.max(0, Date.now() - lclState.lastHiddenAt) : 0;
					lclState.lastHiddenAt = 0;
					if (awayMs >= 30000 || Date.now() - (lclState.lastRecentFetchAt || 0) > 10 * 60 * 1000) {
						triggerFocusCloudSync(awayMs);
					}
				}
			});
			window.addEventListener?.("focus", () => {
				if (document.hidden) return;
				triggerFocusCloudSync(0);
			});
			window.addEventListener?.("beforeunload", () => safe(() => recordCurrentCollectionProgress(true)));

			const COLLECTION_RESUME_KEY = "lcl-collection-resume-v1";
			const COLLECTION_RESUME_MAX = 60;
			const collectionResumeMap = new Map();
			let collectionResumeLoaded = false;
			let collectionResumeSaveTimer = 0;

			function loadCollectionResumeMap() {
				if (collectionResumeLoaded) return;
				collectionResumeLoaded = true;
				try {
					const raw = typeof localStorage !== "undefined" ? localStorage.getItem(COLLECTION_RESUME_KEY) : null;
					if (!raw) return;
					const parsed = JSON.parse(raw);
					if (parsed && typeof parsed === "object") {
						for (const [k, v] of Object.entries(parsed)) {
							if (k && v && typeof v === "object" && typeof v.trackUri === "string" && v.trackUri) {
								collectionResumeMap.set(k, v);
							}
						}
					}
				} catch {}
			}

			function flushCollectionResumeMap() {
				if (collectionResumeSaveTimer) {
					clearTimeout(collectionResumeSaveTimer);
					collectionResumeSaveTimer = 0;
				}
				try {
					if (typeof localStorage === "undefined") return;
					const obj = {};
					for (const [k, v] of collectionResumeMap.entries()) obj[k] = v;
					localStorage.setItem(COLLECTION_RESUME_KEY, JSON.stringify(obj));
				} catch {}
			}

			function saveCollectionResumeMap(forceFlush = false) {
				if (forceFlush) {
					flushCollectionResumeMap();
					return;
				}
				if (collectionResumeSaveTimer) return;
				collectionResumeSaveTimer = setTimeout(flushCollectionResumeMap, 800);
			}

			function canonicalCollectionUri(uri) {
				const raw = String(uri || "").trim().split("?")[0];
				if (!raw) return "";
				return raw.replace(/^spotify:user:[^:]+:(playlist|collection):/i, "spotify:$1:");
			}

			function isSameCollectionUri(a, b) {
				const ca = canonicalCollectionUri(a);
				const cb = canonicalCollectionUri(b);
				if (!ca || !cb) return false;
				if (ca === cb) return true;
				try {
					if (typeof Spicetify.URI?.isSameIdentity === "function") {
						return Boolean(Spicetify.URI.isSameIdentity(a, b));
					}
				} catch {}
				return false;
			}

			function getActivePlaybackContextUri() {
				const raw = safePlayer(() => {
					const d = Spicetify.Player?.data;
					const st = Spicetify.Platform?.PlayerAPI?.getState?.() || Spicetify.Platform?.PlayerAPI?._state;
					const orig = Spicetify.Player?.origin?._state;
					return (
						d?.context_uri ||
						d?.context?.uri ||
						st?.context?.uri ||
						st?.contextUri ||
						orig?.context?.uri ||
						d?.index?.pageURI ||
						st?.index?.pageURI ||
						d?.item?.metadata?.context_uri ||
						st?.item?.metadata?.context_uri ||
						""
					);
				}, "") || "";
				return canonicalCollectionUri(raw);
			}

			function isCollectionContextActive(collectionUri) {
				return Boolean(collectionUri && isSameCollectionUri(getActivePlaybackContextUri(), collectionUri));
			}

			function recordCurrentCollectionProgress(forceFlush = false) {
				loadCollectionResumeMap();
				const ctx = getActivePlaybackContextUri();
				if (!ctx || (!ctx.startsWith("spotify:album:") && !ctx.startsWith("spotify:playlist:"))) return;
				const item = safePlayer(() => currentItem() || Spicetify.Player?.data?.item, null);
				if (!item?.uri) return;
				if (item.type === "ad" || item.metadata?.is_advertisement === "true") return;
				if (item.provider === "queue") return;
				const pos = Math.max(0, Math.round(Number(safePlayer(() => Spicetify.Player?.getProgress?.(), 0)) || 0));
				const dur = Math.max(0, Math.round(Number(safePlayer(() => Spicetify.Player?.getDuration?.(), 0)) || 0));
				const entry = {
					trackUri: String(item.uri),
					trackUid: String(item.uid || ""),
					positionMs: pos,
					durationMs: dur,
					updatedAt: Date.now(),
				};
				collectionResumeMap.delete(ctx);
				collectionResumeMap.set(ctx, entry);
				while (collectionResumeMap.size > COLLECTION_RESUME_MAX) {
					collectionResumeMap.delete(collectionResumeMap.keys().next().value);
				}
				saveCollectionResumeMap(forceFlush);
			}

			function getCollectionResume(uri) {
				loadCollectionResumeMap();
				const key = canonicalCollectionUri(uri);
				if (!key) return null;
				return collectionResumeMap.get(key) || null;
			}

			async function toggleOrPlayCollection(uri) {
				if (!uri) return;
				safe(() => recordCurrentCollectionProgress(true));
				if (isCollectionContextActive(uri)) {
					const wasPlaying = Boolean(safePlayer(() => Spicetify.Player?.isPlaying?.(), false));
					if (wasPlaying && typeof Spicetify.Player?.pause === "function") {
						safe(() => Spicetify.Player.pause());
					} else if (!wasPlaying && typeof Spicetify.Player?.play === "function") {
						safe(() => Spicetify.Player.play());
					} else {
						safe(() => Spicetify.Player?.togglePlay?.());
					}
					syncCollectionPlayButtons(!wasPlaying, uri);
					return;
				}
				clearTrackHighlights();
				const saved = getCollectionResume(uri);
				if (saved?.trackUri) {
					const seekMs = (saved.positionMs >= 1500 && (!saved.durationMs || saved.positionMs < saved.durationMs - 4000)) ? Math.round(saved.positionMs) : 0;
					const skipTo = saved.trackUid ? { uri: saved.trackUri, uid: saved.trackUid } : { uri: saved.trackUri };
					const playOpts = seekMs > 0 ? { skipTo, seekTo: seekMs } : { skipTo };
					let played = false;
					try {
						if (Spicetify.Player?.playUri) {
							await Spicetify.Player.playUri(uri, {}, playOpts);
							played = true;
						}
					} catch {}
					if (!played) {
						safe(() => Spicetify.Player?.playUri?.(uri));
					} else if (seekMs >= 2000 && typeof Spicetify.Player?.seek === "function") {
						setTimeout(() => {
							const curNow = safePlayer(() => currentItem()?.uri, "");
							const progNow = Number(safePlayer(() => Spicetify.Player?.getProgress?.(), 0)) || 0;
							if (curNow === saved.trackUri && Math.abs(progNow - seekMs) > 2500) {
								safe(() => Spicetify.Player.seek(seekMs));
							}
						}, 400);
					}
				} else {
					safe(() => Spicetify.Player?.playUri?.(uri));
				}
				syncCollectionPlayButtons(true, uri);
			}

			function syncCollectionPlayButtons(forcePlaying = null, forceContextUri = null) {
				const ctxUri = forceContextUri !== null ? canonicalCollectionUri(forceContextUri) : getActivePlaybackContextUri();
				const playing = forcePlaying !== null ? Boolean(forcePlaying) : Boolean(safePlayer(() => Spicetify.Player?.isPlaying?.(), false));
				const detailBtn = detailView.querySelector(".lcl-detail-play-btn");
				if (detailBtn) {
					const uri = canonicalCollectionUri(detailBtn.dataset.contextUri || "");
					const showPause = Boolean(uri && playing && ctxUri === uri);
					detailBtn.classList.toggle("is-playing", showPause);
					detailBtn.setAttribute("aria-label", showPause ? "Pause" : "Play");
					detailBtn.innerHTML = showPause ? `${LCL_ICONS.pause}<span>Pause</span>` : `${LCL_ICONS.play}<span>Play</span>`;
				}
				const cardBtns = osShell.querySelectorAll("[data-play-context-uri]");
				for (const btn of cardBtns) {
					const uri = canonicalCollectionUri(btn.dataset.playContextUri || "");
					const showPause = Boolean(uri && playing && ctxUri === uri);
					btn.classList.toggle("is-playing", showPause);
					btn.innerHTML = showPause ? LCL_ICONS.pause : LCL_ICONS.play;
					const nm = btn.dataset.playContextName || "";
					btn.setAttribute("aria-label", (showPause ? "Pause" : "Play") + (nm ? " " + nm : ""));
				}
			}

			async function addTrackToQueue(uri, title = "Track", meta = null) {
				if (!uri) return false;
				if (!lclState.queueHydrated) {
					lclState.liveQueue = lclQueueNext(30);
					lclState.queueHydrated = true;
				}
				const optEntry = {
					uri,
					uid: "",
					provider: "queue",
					title: title || "Track",
					artist: meta?.artist || (Array.isArray(meta?.artists) ? meta.artists.map((a) => a?.name).filter(Boolean).join(", ") : ""),
					artists: Array.isArray(meta?.artists) ? meta.artists : [],
					art: meta?.art || "",
					durationMs: Number(meta?.durationMs) || 0,
					_optimistic: true,
				};
				let insertAt = 0;
				while (insertAt < lclState.liveQueue.length && lclState.liveQueue[insertAt]?.provider === "queue") insertAt++;
				lclState.liveQueue.splice(insertAt, 0, optEntry);
				renderHomeUpNext();
				if ((lclState.theaterOpen && lclState.npTab === "queue") || lclState.sideTab === "queue") renderNpQueue();
				let ok = false;
				if (typeof Spicetify.addToQueue === "function") {
					try { await Spicetify.addToQueue([{ uri }]); ok = true; } catch {}
				}
				if (!ok && typeof Spicetify.Platform?.PlayerAPI?.addToQueue === "function") {
					try { await Spicetify.Platform.PlayerAPI.addToQueue([{ uri }]); ok = true; } catch {}
				}
				if (!ok && Spicetify.CosmosAsync?.post) {
					try {
						await Spicetify.CosmosAsync.post(`https://api.spotify.com/v1/me/player/queue?uri=${encodeURIComponent(uri)}`);
						ok = true;
					} catch {}
				}
				if (ok) {
					safe(() => Spicetify.showNotification?.(`Added "${title}" to queue`));
					safe(refreshLclQueue);
					setTimeout(() => safe(refreshLclQueue), 150);
				} else {
					const ri = lclState.liveQueue.indexOf(optEntry);
					if (ri !== -1) lclState.liveQueue.splice(ri, 1);
					renderHomeUpNext();
					if ((lclState.theaterOpen && lclState.npTab === "queue") || lclState.sideTab === "queue") renderNpQueue();
					safe(() => Spicetify.showNotification?.("Could not add track to queue"));
				}
				return ok;
			}

			async function removeTrackFromQueue(entry) {
				if (!entry?.uri) return false;
				if (!lclState.queueHydrated) {
					lclState.liveQueue = lclQueueNext(30);
					lclState.queueHydrated = true;
				}
				// Optimistic immediate removal from liveQueue so UI updates at 0ms
				if (Array.isArray(lclState.liveQueue) && lclState.liveQueue.length) {
					const idx = lclState.liveQueue.findIndex((q) => (entry.uid && q.uid ? q.uid === entry.uid : q.uri === entry.uri));
					if (idx !== -1) {
						lclState.liveQueue.splice(idx, 1);
						renderHomeUpNext();
						if ((lclState.theaterOpen && lclState.npTab === "queue") || lclState.sideTab === "queue") renderNpQueue();
					}
				}
				const item = entry.uid ? { uri: entry.uri, uid: entry.uid } : { uri: entry.uri };
				let ok = false;
				if (typeof Spicetify.removeFromQueue === "function") {
					try { await Spicetify.removeFromQueue([item]); ok = true; } catch {}
				}
				if (!ok && typeof Spicetify.Platform?.PlayerAPI?.removeFromQueue === "function") {
					try { await Spicetify.Platform.PlayerAPI.removeFromQueue([item]); ok = true; } catch {}
				}
				if (ok) {
					safe(() => Spicetify.showNotification?.(`Removed "${entry.title || "Track"}" from queue`));
				}
				safe(refreshLclQueue);
				setTimeout(() => safe(refreshLclQueue), 150);
				return ok;
			}

			function clearTrackHighlights() {
				const nodes = osShell.querySelectorAll(".lcl-track-row.is-highlighted");
				for (const el of nodes) {
					el.classList.remove("is-highlighted");
					if (el.dataset) delete el.dataset.highlighted;
				}
				if (lclState.detailPayload && lclState.detailPayload.highlightTrackUri) {
					lclState.detailPayload.highlightTrackUri = "";
				}
			}

			function syncActiveTrackIndicators(overrideUri = null) {
				const curUri = overrideUri !== null ? String(overrideUri || "") : (safePlayer(() => currentItem()?.uri, "") || "");
				const nodes = osShell.querySelectorAll("[data-track-uri]");
				for (const el of nodes) {
					const active = Boolean(curUri && el.dataset.trackUri === curUri);
					el.classList.toggle("is-active", active);
					if (el.classList.contains("lcl-track-row")) {
						const idxEl = el.querySelector(".lcl-tr-idx");
						if (idxEl) {
							const hasViz = Boolean(idxEl.querySelector(".lcl-viz"));
							if (active && !hasViz) {
								idxEl.textContent = "";
								idxEl.appendChild(createMiniVizEl("", 3));
							} else if (!active && hasViz) {
								idxEl.textContent = el.dataset.trackIdx || "•";
							}
						}
					}
				}
			}

			function playOrRestartTrack(uri, contextUri, uid) {
				if (!uri) return;
				const curUri = safePlayer(() => currentItem()?.uri, "");
				if (curUri === uri && (!contextUri || isCollectionContextActive(contextUri))) {
					safe(() => Spicetify.Player?.seek?.(0));
					if (!safePlayer(() => Spicetify.Player?.isPlaying?.(), false)) {
						if (typeof Spicetify.Player?.play === "function") safe(() => Spicetify.Player.play());
						else if (typeof Spicetify.Platform?.PlayerAPI?.resume === "function") safe(() => Spicetify.Platform.PlayerAPI.resume());
						else safe(() => Spicetify.Player?.togglePlay?.());
					}
					return;
				}
				syncActiveTrackIndicators(uri);
				if (contextUri && Spicetify.Player?.playUri) {
					const skipTo = uid ? { uri, uid } : { uri };
					safe(() => Spicetify.Player.playUri(contextUri, {}, { skipTo }));
				} else {
					safe(() => Spicetify.Player?.playUri?.(uri));
				}
			}

			function makeTrackRow({ idx, uri, uid, title, artist, artists, albumUri, albumName, image, durationMs, contextUri, metaNote, playcount, highlighted }) {
				const isActive = Boolean(uri && safePlayer(() => currentItem()?.uri, "") === uri);
				const hasPlays = Number(playcount) > 0;
				const row = document.createElement("div");
				row.setAttribute("role", "button");
				row.tabIndex = 0;
				row.className = `lcl-track-row${isActive ? " is-active" : ""}${highlighted ? " is-highlighted" : ""}${hasPlays ? " has-plays" : ""}`;
				row.dataset.trackUri = uri || "";
				row.dataset.trackIdx = String(idx || "•");
				if (highlighted) row.dataset.highlighted = "1";
				const num = document.createElement("span");
				num.className = "lcl-tr-idx";
				if (isActive) num.appendChild(createMiniVizEl("", 3));
				else num.textContent = String(idx || "•");
				const thumb = document.createElement("img");
				thumb.className = "lcl-tr-img";
				thumb.alt = "";
				thumb.loading = "lazy";
				thumb.decoding = "async";
				if (image) thumb.src = image;
				const info = document.createElement("div");
				info.className = "lcl-tr-info";
				const tn = document.createElement("div");
				tn.className = "lcl-tr-title";
				tn.textContent = title || "Track";
				const ar = document.createElement("div");
				ar.className = "lcl-tr-artist";
				renderArtistLinks(ar, (Array.isArray(artists) && artists.length) ? artists : artist, {
					stopProp: true,
					albumLink: albumName ? { trackUri: uri || "", albumUri: albumUri || "", albumName, art: image || "", artist: artist || "" } : null,
					suffixText: !albumName ? (metaNote || "") : "",
				});
				info.append(tn, ar);
				const actsWrap = document.createElement("div");
				actsWrap.className = "lcl-tr-acts";
				const queueBtn = document.createElement("button");
				queueBtn.type = "button";
				queueBtn.className = "lcl-tr-act lcl-tr-queue";
				queueBtn.title = "Add to queue";
				queueBtn.setAttribute("aria-label", `Add ${title || "track"} to queue`);
				queueBtn.innerHTML = LCL_ICONS.queueAdd;
				queueBtn.addEventListener("click", async (e) => {
					e.stopPropagation();
					if (!row.classList.contains("is-highlighted")) clearTrackHighlights();
					if (!uri) return;
					const ok = await addTrackToQueue(uri, title || "Track", { artist, artists, art: image, durationMs });
					if (ok) {
						queueBtn.innerHTML = LCL_ICONS.check;
						queueBtn.classList.add("is-queued-flash");
						setTimeout(() => {
							queueBtn.innerHTML = LCL_ICONS.queueAdd;
							queueBtn.classList.remove("is-queued-flash");
						}, 1400);
					}
				});
				const addBtn = document.createElement("button");
				addBtn.type = "button";
				addBtn.className = "lcl-tr-act lcl-tr-add";
				addBtn.title = "Add to playlist";
				addBtn.setAttribute("aria-label", `Add ${title || "track"} to playlist`);
				addBtn.innerHTML = LCL_ICONS.plus;
				addBtn.addEventListener("click", (e) => {
					e.stopPropagation();
					if (!row.classList.contains("is-highlighted")) clearTrackHighlights();
					if (uri) openPlaylistPicker({ uri, title: title || "Track", artists: artist || "", art: image || "" });
				});
				actsWrap.append(queueBtn, addBtn);
				const dur = document.createElement("span");
				dur.className = "lcl-tr-dur";
				dur.textContent = durationMs ? formatMs(durationMs) : "";
				if (hasPlays) {
					const plays = document.createElement("span");
					plays.className = "lcl-tr-plays";
					plays.textContent = formatFullNumber(playcount);
					row.append(num, thumb, info, plays, actsWrap, dur);
				} else {
					row.append(num, thumb, info, actsWrap, dur);
				}
				const playThis = () => {
					clearTrackHighlights();
					safe(() => recordCurrentCollectionProgress(true));
					playOrRestartTrack(uri, contextUri, uid);
				};
				row.addEventListener("pointerdown", () => {
					if (!row.classList.contains("is-highlighted")) clearTrackHighlights();
				});
				row.addEventListener("click", playThis);
				row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); playThis(); } });
				return row;
			}

			// ---------------- VIEW 1: HOME (Design B — Soft Studio Atmospheric Canvas) ----------------
			function setRangeFill(el, pct) {
				if (!el?.style?.setProperty) return;
				const p = Math.max(0, Math.min(100, Number(pct) || 0));
				el.style.setProperty("--lcl-fill", p.toFixed(2) + "%");
			}

			const homeView = document.createElement("div");
			homeView.id = "lcl-home-view";
			homeView.className = "lcl-view lcl-home-view";

			// Centered Open-Air Hero Player
			const heroStage = document.createElement("section");
			heroStage.className = "lcl-hero-stage";
			const heroArtBtn = document.createElement("button");
			heroArtBtn.type = "button";
			heroArtBtn.className = "lcl-hero-art-btn";
			heroArtBtn.title = "Open Full-Screen Stage & Synced Lyrics";
			heroArtBtn.setAttribute("aria-label", "Open Full-Screen Stage and Lyrics");
			const heroArt = document.createElement("img");
			heroArt.className = "lcl-hero-art";
			heroArt.alt = "";
			const heroMotionVid = createMotionCoverVideo();
			heroArtBtn.append(heroArt, heroMotionVid);
			heroArtBtn.addEventListener("click", () => { lclState.npTab = null; toggleTheater(true); });

			const heroTitle = document.createElement("h1");
			heroTitle.className = "lcl-hero-title lcl-song-link";
			heroTitle.title = "Open album";
			heroTitle.textContent = "Not Playing";
			heroTitle.addEventListener("click", (e) => {
				e.stopPropagation();
				const info = lclTrackInfo();
				if (info.uri || info.albumUri) safe(() => openAlbumForTrack({ trackUri: info.uri, albumUri: info.albumUri, albumName: info.album, art: info.art, artist: info.artists, closeTheaterFirst: false }));
			});
			const heroArtist = document.createElement("div");
			heroArtist.className = "lcl-hero-artist";
			heroArtist.textContent = "Pick something to listen to";

			const heroProgRow = document.createElement("div");
			heroProgRow.className = "lcl-hero-prog-row";
			const heroCur = document.createElement("span");
			heroCur.className = "lcl-mono-time";
			heroCur.textContent = "0:00";
			const heroScrub = document.createElement("input");
			heroScrub.type = "range";
			heroScrub.className = "lcl-range lcl-hero-scrub";
			heroScrub.min = "0";
			heroScrub.max = "1000";
			heroScrub.value = "0";
			heroScrub.setAttribute("aria-label", "Seek track");
			heroScrub.addEventListener("pointerdown", () => { lclState.scrubbingHero = true; });
			heroScrub.addEventListener("input", () => setRangeFill(heroScrub, Number(heroScrub.value) / 10));
			heroScrub.addEventListener("pointerup", () => {
				lclState.scrubbingHero = false;
				const d = safePlayer(() => Spicetify.Player.getDuration(), 0);
				if (d > 0) safe(() => Spicetify.Player.seek((Number(heroScrub.value) / 1000) * d));
			});
			heroScrub.addEventListener("change", () => {
				const d = safePlayer(() => Spicetify.Player.getDuration(), 0);
				if (d > 0) safe(() => Spicetify.Player.seek((Number(heroScrub.value) / 1000) * d));
			});
			const heroDur = document.createElement("span");
			heroDur.className = "lcl-mono-time";
			heroDur.textContent = "0:00";
			heroProgRow.append(heroCur, heroScrub, heroDur);

			const heroControls = document.createElement("div");
			heroControls.className = "lcl-hero-controls";
			const heroTransport = document.createElement("div");
			heroTransport.className = "lcl-hero-transport";
			const heroShuf = document.createElement("button"); heroShuf.type = "button"; heroShuf.className = "lcl-hero-icon-btn lcl-shuffle-btn"; heroShuf.title = "Shuffle"; heroShuf.innerHTML = LCL_ICONS.shuffle;
			heroShuf.addEventListener("click", () => toggleLclShuffle());
			const heroPrev = document.createElement("button"); heroPrev.type = "button"; heroPrev.className = "lcl-hero-icon-btn"; heroPrev.title = "Previous"; heroPrev.innerHTML = LCL_ICONS.prev;
			heroPrev.addEventListener("click", () => safe(() => Spicetify.Player?.back?.()));
			const heroPlay = document.createElement("button"); heroPlay.type = "button"; heroPlay.className = "lcl-hero-play-btn"; heroPlay.title = "Play / Pause";
			heroPlay.addEventListener("click", () => safe(() => Spicetify.Player?.togglePlay?.()));
			const heroNext = document.createElement("button"); heroNext.type = "button"; heroNext.className = "lcl-hero-icon-btn"; heroNext.title = "Next"; heroNext.innerHTML = LCL_ICONS.next;
			heroNext.addEventListener("click", () => safe(() => Spicetify.Player?.next?.()));
			const heroRep = document.createElement("button"); heroRep.type = "button"; heroRep.className = "lcl-hero-icon-btn lcl-repeat-btn"; heroRep.title = "Repeat"; heroRep.innerHTML = LCL_ICONS.repeat;
			heroRep.addEventListener("click", () => { safe(() => Spicetify.Player?.toggleRepeat?.()); setTimeout(() => safe(syncAllPlayback), 100); });
			heroTransport.append(heroShuf, heroPrev, heroPlay, heroNext, heroRep);

			const heroSideUtils = document.createElement("div");
			heroSideUtils.className = "lcl-hero-utils";
			const heroAddBtn = document.createElement("button");
			heroAddBtn.type = "button";
			heroAddBtn.className = "lcl-hero-icon-btn lcl-add-btn";
			heroAddBtn.title = "Add to playlist";
			heroAddBtn.setAttribute("aria-label", "Add to playlist");
			heroAddBtn.innerHTML = LCL_ICONS.plus;
			heroAddBtn.addEventListener("click", () => openPlaylistPicker());
			const heroLyricsBtn = document.createElement("button");
			heroLyricsBtn.type = "button";
			heroLyricsBtn.className = "lcl-hero-icon-btn";
			heroLyricsBtn.title = "Synced Lyrics";
			heroLyricsBtn.setAttribute("aria-label", "Synced Lyrics");
			heroLyricsBtn.innerHTML = LCL_ICONS.lyrics;
			heroLyricsBtn.addEventListener("click", () => setSidePanel("lyrics"));
			const heroVolIcon = document.createElement("span");
			heroVolIcon.className = "lcl-vol-icon";
			heroVolIcon.innerHTML = LCL_ICONS.vol;
			const heroVol = document.createElement("input");
			heroVol.type = "range";
			heroVol.className = "lcl-range lcl-hero-vol";
			heroVol.min = "0";
			heroVol.max = "100";
			heroVol.value = String(Math.round(safePlayer(() => Spicetify.Player.getVolume(), 0.8) * 100));
			setRangeFill(heroVol, Number(heroVol.value));
			heroVol.setAttribute("aria-label", "Volume");
			heroVol.addEventListener("input", () => {
				setRangeFill(heroVol, Number(heroVol.value));
				safe(() => Spicetify.Player?.setVolume?.(Number(heroVol.value) / 100));
			});
			heroSideUtils.append(heroAddBtn, heroLyricsBtn, heroVolIcon, heroVol);

			heroControls.append(heroTransport, heroSideUtils);
			heroStage.append(heroArtBtn, heroTitle, heroArtist, heroProgRow, heroControls);

			// Wide Soft Card: Up Next Hourly-Style Horizontal Strip
			const upNextCard = document.createElement("section");
			upNextCard.className = "lcl-soft-card lcl-upnext-card";
			const upNextHead = document.createElement("div");
			upNextHead.className = "lcl-soft-head";
			upNextHead.innerHTML = '<h2 class="lcl-soft-title">Up Next</h2>';
			const upNextMore = document.createElement("button");
			upNextMore.type = "button";
			upNextMore.className = "lcl-link-btn";
			upNextMore.textContent = "Queue";
			upNextMore.addEventListener("click", () => setSidePanel("queue"));
			upNextHead.appendChild(upNextMore);
			const homeUpNextStrip = document.createElement("div");
			homeUpNextStrip.id = "lcl-home-upnext";
			homeUpNextStrip.className = "lcl-upnext-strip";
			upNextCard.append(upNextHead, homeUpNextStrip);

			// Two-Column Soft Modules: Quick Play (2x2) + Playlists (Stacked List)
			const homeDuo = document.createElement("div");
			homeDuo.className = "lcl-home-duo";

			const qpCard = document.createElement("section");
			qpCard.className = "lcl-soft-card lcl-qp-card";
			const qpHead = document.createElement("div");
			qpHead.className = "lcl-soft-head";
			qpHead.innerHTML = '<h2 class="lcl-soft-title">Quick Play</h2>';
			const jumpGrid = document.createElement("div");
			jumpGrid.className = "lcl-qp-grid-2x2";
			qpCard.append(qpHead, jumpGrid);

			const plListCard = document.createElement("section");
			plListCard.className = "lcl-soft-card lcl-pl-list-card";
			const plHead = document.createElement("div");
			plHead.className = "lcl-soft-head";
			plHead.innerHTML = '<h2 class="lcl-soft-title">Playlists</h2>';
			const plSeeAll = document.createElement("button");
			plSeeAll.type = "button";
			plSeeAll.className = "lcl-link-btn";
			plSeeAll.textContent = "See all";
			plSeeAll.addEventListener("click", () => openView("library", { filter: "playlists" }));
			plHead.appendChild(plSeeAll);
			const homePlList = document.createElement("div");
			homePlList.className = "lcl-pl-list";
			plListCard.append(plHead, homePlList);

			homeDuo.append(qpCard, plListCard);

			// Below-the-Fold Calm Continuation Shelves
			const albShelf = document.createElement("section");
			albShelf.className = "lcl-section";
			const albHead = document.createElement("div");
			albHead.className = "lcl-section-head";
			albHead.innerHTML = '<h2 class="lcl-section-title">Saved Albums</h2>';
			const albSeeAll = document.createElement("button");
			albSeeAll.type = "button";
			albSeeAll.className = "lcl-link-btn";
			albSeeAll.textContent = "See all";
			albSeeAll.addEventListener("click", () => openView("library", { filter: "albums" }));
			albHead.appendChild(albSeeAll);
			const albRow = document.createElement("div");
			albRow.className = "lcl-cover-grid";
			albShelf.append(albHead, albRow);

			const recShelf = document.createElement("section");
			recShelf.className = "lcl-section";
			const recHead = document.createElement("div");
			recHead.className = "lcl-section-head";
			recHead.innerHTML = '<h2 class="lcl-section-title">Recently Played</h2>';
			const recRow = document.createElement("div");
			recRow.className = "lcl-cover-grid";
			recShelf.append(recHead, recRow);

			const pinnedCard = document.createElement("section");
			pinnedCard.id = "lcl-home-pinned";
			pinnedCard.className = "lcl-soft-card lcl-pinned-card";
			pinnedCard.hidden = true;
			const pinnedHead = document.createElement("div");
			pinnedHead.className = "lcl-soft-head";
			pinnedHead.innerHTML = '<h2 class="lcl-soft-title lcl-pinned-heading"><span class="lcl-pin-icon">' + LCL_ICONS.pin + '</span>Pinned</h2>';
			const pinnedSeeAll = document.createElement("button");
			pinnedSeeAll.type = "button";
			pinnedSeeAll.className = "lcl-link-btn";
			pinnedSeeAll.textContent = "See all";
			pinnedSeeAll.addEventListener("click", () => openView("library", { filter: "pinned" }));
			pinnedHead.appendChild(pinnedSeeAll);
			const pinnedGrid = document.createElement("div");
			pinnedGrid.className = "lcl-pinned-grid";
			pinnedCard.append(pinnedHead, pinnedGrid);

			homeView.append(heroStage, upNextCard, pinnedCard, homeDuo, albShelf, recShelf);

			function renderHomeUpNext() {
				homeUpNextStrip.textContent = "";
				const info = lclTrackInfo();
				const qItems = lclQueueNext(6);
				const slots = [];
				for (let i = 0; i < qItems.length && slots.length < 6; i++) {
					const q = qItems[i];
					const label = q.provider === "queue" ? "Queued" : (q.durationMs > 0 ? formatMs(q.durationMs) : pad2(i + 1));
					slots.push({ ...q, label, isNow: false, isRecentFallback: false });
				}
				for (const tr of lclState.recentTracks) {
					if (slots.length >= 6) break;
					if (info.uri && tr.uri === info.uri) continue;
					if (slots.some((s) => s.uri && s.uri === tr.uri)) continue;
					slots.push({ label: "Recent", title: tr.name, art: tr.image, uri: tr.uri, isNow: false, isRecentFallback: true });
				}
				if (!slots.length) {
					const em = document.createElement("div");
					em.className = "lcl-upnext-empty";
					em.textContent = "Play any track to fill your Up Next strip.";
					homeUpNextStrip.appendChild(em);
					return;
				}
				for (const s of slots) {
					const cell = document.createElement("div");
					cell.setAttribute("role", "button");
					cell.tabIndex = 0;
					cell.className = `lcl-upnext-slot${s.isNow ? " is-now" : ""}${s.provider === "queue" ? " is-queued" : ""}`;
					const lbl = document.createElement("span");
					lbl.className = "lcl-upnext-label";
					lbl.textContent = s.label;
					const img = document.createElement("img");
					img.className = "lcl-upnext-img";
					img.alt = "";
					if (s.art) img.src = s.art;
					const nm = document.createElement("span");
					nm.className = "lcl-upnext-name";
					nm.textContent = s.title || "Track";
					cell.append(lbl, img, nm);
					if (!s.isNow && !s.isRecentFallback && s.uri) {
						const rm = document.createElement("button");
						rm.type = "button";
						rm.className = "lcl-upnext-remove";
						rm.title = "Remove from queue";
						rm.setAttribute("aria-label", `Remove ${s.title || "track"} from queue`);
						rm.innerHTML = LCL_ICONS.queueRemove;
						rm.addEventListener("click", (e) => {
							e.stopPropagation();
							safe(() => removeTrackFromQueue(s));
						});
						cell.appendChild(rm);
					}
					cell.addEventListener("click", () => { safe(() => playQueueEntry(s)); });
					cell.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); safe(() => playQueueEntry(s)); } });
					homeUpNextStrip.appendChild(cell);
				}
			}

			function pad2(n) { return String(n).padStart(2, "0"); }

			function requestHomeShelvesRender() {
				if (lclState.view === "home") {
					lclState.homeDirty = false;
					renderHomeShelves();
				} else {
					lclState.homeDirty = true;
				}
			}

			async function refreshHomeAuto(force = false) {
				if (lclState.homeRefreshInFlight) return;
				const now = Date.now();
				if (!force && now - (lclState.lastHomeAutoRefreshAt || 0) < 3000) return;
				lclState.homeRefreshInFlight = true;
				lclState.lastHomeAutoRefreshAt = now;
				lclState.lastRecentFetchAt = now;
				safe(() => flushActiveListenSession(() => safe(requestHomeShelvesRender)));
				try {
					await loadLclRecentAndTop();
					safe(renderHomeRecentlyPlayed);
					if (lclState.view === "home") {
						lclState.homeDirty = false;
						safe(renderHomeShelves);
					} else {
						lclState.homeDirty = true;
					}
				} finally {
					lclState.homeRefreshInFlight = false;
				}
			}

			async function refreshLibraryAuto(force = false) {
				if (lclState.libRefreshInFlight) return;
				const now = Date.now();
				if (!force && now - (lclState.lastLibAutoRefreshAt || 0) < 3000) return;
				lclState.libRefreshInFlight = true;
				lclState.lastLibAutoRefreshAt = now;
				try {
					const skipPinRefresh = Date.now() < (lclState.ignoreNativePinUntil || 0);
					await Promise.all([
						loadLclPlaylists(true),
						loadLclAlbums(true),
					]);
					if (!skipPinRefresh) await loadLclPinned(true);
					lclState.homeDirty = true;
					safe(requestLibraryRender);
					if (!lclState.libIndex || lclState.libIndexDirty) scheduleAutoReindex(Boolean(lclState.libIndex));
				} finally {
					lclState.libRefreshInFlight = false;
				}
			}

			function requestLibraryRender() {
				if (lclState.view === "library") {
					lclState.libraryDirty = false;
					renderFullLibraryView();
				} else {
					lclState.libraryDirty = true;
				}
			}

			function renderHomePinned() {
				// Pinned Albums & Playlists (integrated directly from Spotify, drag-to-reorder synced with Library)
				pinnedGrid.textContent = "";
				const pinItems = lclState.pinned.slice(0, 8);
				for (const it of pinItems) {
					const tile = document.createElement("div");
					tile.className = pinItems.length > 1 ? "lcl-pin-tile is-pin-draggable" : "lcl-pin-tile";
					tile.dataset.pinDragUri = canonicalCollectionUri(it.uri || "");
					tile.setAttribute("role", "button");
					tile.tabIndex = 0;
					tile.dataset.contextUri = it.uri || "";
					const box = document.createElement("div");
					box.className = "lcl-pin-tile-box";
					const img = document.createElement("img");
					img.className = "lcl-pin-tile-img";
					img.alt = "";
					img.loading = "lazy";
					img.decoding = "async";
					if (it.image) img.src = it.image;
					const pb = document.createElement("button");
					pb.type = "button";
					pb.className = "lcl-pin-tile-play";
					pb.dataset.playContextUri = it.uri || "";
					pb.dataset.playContextName = it.name || "";
					pb.setAttribute("aria-label", "Play " + it.name);
					pb.innerHTML = LCL_ICONS.play;
					pb.addEventListener("click", (e) => { e.stopPropagation(); toggleOrPlayCollection(it.uri); });
					box.append(img, pb);
					const meta = document.createElement("div");
					meta.className = "lcl-pin-tile-meta";
					const t = document.createElement("div");
					t.className = "lcl-pin-tile-title";
					t.textContent = it.name;
					const sub = document.createElement("div");
					sub.className = "lcl-pin-tile-sub";
					sub.textContent = it.type === "album"
						? (it.subtitle && it.subtitle !== "Album" ? "Album · " + it.subtitle : "Album")
						: "Playlist";
					meta.append(t, sub);
					tile.append(box, meta);
					const openPinned = () => {
						if (Date.now() < (lclState.suppressPinClickUntil || 0)) return;
						openView("detail", { type: it.type, uri: it.uri, name: it.name, image: it.image, subtitle: it.subtitle || (it.type === "album" ? "Album" : "Playlist") });
					};
					tile.addEventListener("click", openPinned);
					tile.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPinned(); } });
					pinnedGrid.appendChild(tile);
				}
				pinnedCard.hidden = pinItems.length === 0;
				attachPinnedDragReorder(pinnedGrid, ".lcl-pin-tile.is-pin-draggable", "tile");
				syncCollectionPlayButtons();
			}

			function renderHomeRecentlyPlayed() {
				recRow.textContent = "";
				const curUri = currentItem()?.uri || "";
				for (const tr of lclState.recentTracks.slice(0, 10)) {
					recRow.appendChild(makeCoverCard({
						title: tr.name,
						subtitle: tr.artist,
						image: tr.image,
						trackUri: tr.uri,
						active: Boolean(curUri && tr.uri === curUri),
						onOpen: () => playOrRestartTrack(tr.uri),
						onPlay: () => playOrRestartTrack(tr.uri),
					}));
				}
				recShelf.hidden = lclState.recentTracks.length === 0;
			}

			function renderHomeShelves() {
				lclState.homeDirty = false;
				// Update top-right circular Profile avatar if loaded
				if (lclState.userProfile?.image) {
					profileImg.src = lclState.userProfile.image;
					profileImg.hidden = false;
					profileFallback.hidden = true;
				}

				renderHomeUpNext();
				renderHomePinned();

				// Quick Play: Habit-based Top 3 Albums (row 1) + Top 3 Playlists (row 2)
				// Excludes one-off / currently-playing noise; rewards sustained hours & multi-day streaks
				function computeQuickPlayItems() {
					const localStats = readListenStats();
					const srvAlbs = lclState.serverListenScores?.albums || new Map();
					const srvPls = lclState.serverListenScores?.playlists || new Map();
					const now = Date.now();
					const curItem = safePlayer(() => Spicetify.Player?.data?.item, null);
					const curCtx = safePlayer(() => Spicetify.Player?.data?.context, null);
					const curCtxCanon = normPinUri(curCtx?.uri || "");
					const curPlayAlbUri = normPinUri(curItem?.album?.uri || (curCtxCanon.startsWith("spotify:album:") ? curCtxCanon : ""));
					const curPlayPlUri = curCtxCanon.startsWith("spotify:playlist:") ? curCtxCanon : "";

					const buildRanked = (type, libList, localBucket, serverMap) => {
						const prefix = type === "album" ? "spotify:album:" : "spotify:playlist:";
						const curPlayUri = type === "album" ? curPlayAlbUri : curPlayPlUri;
						const merged = new Map();
						const ensure = (canon, libIdx) => {
							if (!merged.has(canon)) {
								merged.set(canon, { uri: canon, type, name: "", subtitle: type === "album" ? "Album" : "Playlist", image: "", totalScore: 0, activeDays: 0, totalMs: 0, lastPlayedAt: 0, libIdx: 1e9, isUnbackedCurrent: false });
							}
							const rec = merged.get(canon);
							if (typeof libIdx === "number" && libIdx < rec.libIdx) rec.libIdx = libIdx;
							return rec;
						};
						for (let i = 0; i < libList.length; i++) {
							const it = libList[i];
							const canon = normPinUri(it?.uri || "");
							if (!canon || canon === "spotify:collection:tracks" || !canon.startsWith(prefix)) continue;
							if (type === "playlist" && isBlockedQuickPlayPlaylist(canon, it.name)) continue;
							const rec = ensure(canon, i);
							if (it.name) rec.name = it.name;
							if (it.subtitle) rec.subtitle = it.subtitle;
							if (it.image) rec.image = it.image;
						}
						for (const [rawUri, loc] of Object.entries(localBucket || {})) {
							const canon = normPinUri(rawUri);
							if (!canon || canon === "spotify:collection:tracks" || !canon.startsWith(prefix) || !loc) continue;
							if (type === "playlist" && isBlockedQuickPlayPlaylist(canon, loc.name)) continue;
							const ev = scoreLocalHabitEntry(loc, now, type);
							if (!ev.qualified) continue;
							const rec = ensure(canon);
							rec.totalScore += ev.score;
							rec.activeDays = Math.max(rec.activeDays, ev.activeDays);
							rec.totalMs += ev.totalMs;
							if (ev.lastPlayedAt > rec.lastPlayedAt) rec.lastPlayedAt = ev.lastPlayedAt;
							if (!rec.name && loc.name) rec.name = loc.name;
							if ((!rec.subtitle || rec.subtitle === "Album") && loc.subtitle) rec.subtitle = loc.subtitle;
							if (!rec.image && loc.image) rec.image = loc.image;
						}
						if (serverMap && typeof serverMap.entries === "function") {
							for (const [rawUri, srv] of serverMap.entries()) {
								const canon = normPinUri(rawUri);
								if (!canon || canon === "spotify:collection:tracks" || !canon.startsWith(prefix) || !srv) continue;
								if (type === "playlist" && isBlockedQuickPlayPlaylist(canon, srv.name)) continue;
								if (!((Number(srv.score) || 0) > 0)) continue;
								const rec = ensure(canon);
								rec.totalScore += Number(srv.score) || 0;
								rec.activeDays = Math.max(rec.activeDays, Number(srv.activeDays) || 0);
								rec.totalMs += Number(srv.totalMs) || 0;
								const ts = Number(srv.lastPlayedAt) || 0;
								if (ts > rec.lastPlayedAt) rec.lastPlayedAt = ts;
								if (!rec.name && srv.name) rec.name = srv.name;
								if ((!rec.subtitle || rec.subtitle === "Album") && srv.subtitle) rec.subtitle = srv.subtitle;
								if (!rec.image && srv.image) rec.image = srv.image;
							}
						}
						if (type === "playlist") {
							for (const rec of merged.values()) {
								if (!rec.name) {
									const cm = lclState.qpMetaCache.get(rec.uri);
									if (cm?.name) rec.name = cm.name;
									if (!rec.image && cm?.image) rec.image = cm.image;
								}
							}
						}
						for (const rec of merged.values()) {
							rec.isUnbackedCurrent = Boolean(curPlayUri && rec.totalScore <= 0 && rec.uri === curPlayUri);
						}
						return Array.from(merged.values())
							.filter((r) => Boolean(r.uri && r.name && (r.totalScore > 0 || r.libIdx < 1e9)))
							.sort((a, b) => {
								if (Math.abs(b.totalScore - a.totalScore) > 0.001) return b.totalScore - a.totalScore;
								if (b.activeDays !== a.activeDays) return b.activeDays - a.activeDays;
								if (b.totalMs !== a.totalMs) return b.totalMs - a.totalMs;
								if (a.isUnbackedCurrent !== b.isUnbackedCurrent) return a.isUnbackedCurrent ? 1 : -1;
								if (a.libIdx !== b.libIdx) return a.libIdx - b.libIdx;
								return String(a.uri).localeCompare(String(b.uri));
							});
					};

					const rankedAlbums = buildRanked("album", lclState.albums, localStats.albums, srvAlbs);
					const rankedPlaylists = buildRanked("playlist", lclState.playlists, localStats.playlists, srvPls);
					const topAlbs = rankedAlbums.slice(0, 3);
					const topPls = rankedPlaylists.slice(0, 3);
					lclState.quickPlayDiagnostics = {
						...(lclState.quickPlayDiagnostics || { refreshedAt: 0, sources: {} }),
						topAlbums: topAlbs.map((r) => ({ uri: r.uri, name: r.name, score: Math.round(r.totalScore * 10) / 10, activeDays: r.activeDays })),
						topPlaylists: topPls.map((r) => ({ uri: r.uri, name: r.name, score: Math.round(r.totalScore * 10) / 10, activeDays: r.activeDays })),
					};
					const out = [...topAlbs, ...topPls];
					if (out.length < 6) {
						const used = new Set(out.map((x) => x.uri));
						for (const extra of [...rankedAlbums.slice(3), ...rankedPlaylists.slice(3)]) {
							if (used.has(extra.uri)) continue;
							used.add(extra.uri);
							out.push(extra);
							if (out.length >= 6) break;
						}
					}
					return out;
				}
				const renderHomeQuickPlay = () => {
					jumpGrid.textContent = "";
					const qpItems = computeQuickPlayItems();
					for (const it of qpItems) {
						const tile = document.createElement("div");
						tile.className = "lcl-qp-tile";
						tile.dataset.qpUri = canonicalCollectionUri(it.uri || "");
						tile.dataset.qpType = it.type || "";
						tile.setAttribute("role", "button");
						tile.tabIndex = 0;
						const box = document.createElement("div");
						box.className = "lcl-qp-tile-box";
						const img = document.createElement("img");
						img.className = "lcl-qp-tile-img";
						img.alt = "";
						img.loading = "lazy";
						img.decoding = "async";
						if (it.image) img.src = it.image;
						const pb = document.createElement("button");
						pb.type = "button";
						pb.className = "lcl-qp-tile-play";
						pb.dataset.playContextUri = it.uri || "";
						pb.dataset.playContextName = it.name || "";
						pb.setAttribute("aria-label", `Play ${it.name}`);
						pb.innerHTML = LCL_ICONS.play;
						pb.addEventListener("click", (e) => { e.stopPropagation(); toggleOrPlayCollection(it.uri); });
						box.append(img, pb);
						const t = document.createElement("div");
						t.className = "lcl-qp-tile-title";
						t.textContent = it.name;
						const sub = document.createElement("div");
						sub.className = "lcl-qp-tile-sub";
						sub.textContent = it.subtitle || (it.type === "album" ? "Album" : "Playlist");
						tile.append(box, t, sub);
						tile.addEventListener("click", () => openView("detail", { type: it.type, uri: it.uri, name: it.name, image: it.image, subtitle: it.subtitle || (it.type === "album" ? "Album" : "Playlist") }));
						tile.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openView("detail", { type: it.type, uri: it.uri, name: it.name, image: it.image, subtitle: it.subtitle || (it.type === "album" ? "Album" : "Playlist") }); } });
						jumpGrid.appendChild(tile);
					}
					qpCard.hidden = qpItems.length === 0;
				};
				renderHomeQuickPlay();

				// Playlists: Clean stacked list rows balanced against Quick Play (excludes Pinned & zero Liked Songs)
				homePlList.textContent = "";
				const pinnedPlSet = new Set(lclState.pinned.map((x) => canonicalCollectionUri(x?.uri)).filter(Boolean));
				const homeUnpinnedPlaylists = lclState.playlists.filter((pl) => !pinnedPlSet.has(canonicalCollectionUri(pl?.uri)));
				for (const pl of homeUnpinnedPlaylists.slice(0, 7)) {
					const row = document.createElement("button");
					row.type = "button";
					row.className = "lcl-pl-list-row";
					row.dataset.playlistUri = canonicalCollectionUri(pl.uri || "");
					const img = document.createElement("img");
					img.className = "lcl-pl-list-img";
					img.alt = "";
					img.loading = "lazy";
					img.decoding = "async";
					if (pl.image) img.src = pl.image;
					const meta = document.createElement("div");
					meta.className = "lcl-pl-list-meta";
					const nm = document.createElement("div");
					nm.className = "lcl-pl-list-name";
					nm.textContent = pl.name;
					const sub = document.createElement("div");
					sub.className = "lcl-pl-list-sub";
					sub.textContent = "Playlist";
					meta.append(nm, sub);
					const chev = document.createElement("span");
					chev.className = "lcl-pl-list-chev";
					chev.innerHTML = LCL_ICONS.chevronRight;
					row.append(img, meta, chev);
					row.addEventListener("click", () => openView("detail", { type: "playlist", uri: pl.uri, name: pl.name, image: pl.image, subtitle: "Playlist" }));
					homePlList.appendChild(row);
				}
				plListCard.hidden = homeUnpinnedPlaylists.length === 0;

				// Saved Albums
				albRow.textContent = "";
				for (const al of lclState.albums.slice(0, 10)) {
					albRow.appendChild(makeCoverCard({
						title: al.name,
						subtitle: al.subtitle || "Album",
						image: al.image,
						contextUri: al.uri,
						onOpen: () => openView("detail", { type: "album", uri: al.uri, name: al.name, image: al.image, subtitle: al.subtitle }),
						onPlay: () => Spicetify.Player?.playUri?.(al.uri),
					}));
				}
				albShelf.hidden = lclState.albums.length === 0;

				// Recently Played
				renderHomeRecentlyPlayed();
				syncCollectionPlayButtons();
			}

			// ---------------- VIEW 2: UNIFIED LIBRARY (ALL Playlists & Albums) ----------------
			const libraryView = document.createElement("div");
			libraryView.id = "lcl-library-view";
			libraryView.className = "lcl-view lcl-library-view";
			libraryView.hidden = true;

			const libHead = document.createElement("div");
			libHead.className = "lcl-page-head-row";
			const libTitleWrap = document.createElement("div");
			const libTitle = document.createElement("h1");
			libTitle.className = "lcl-page-title";
			libTitle.textContent = "Library";
			const libStats = document.createElement("div");
			libStats.className = "lcl-page-sub";
			libTitleWrap.append(libTitle, libStats);

			const libHeadActions = document.createElement("div");
			libHeadActions.className = "lcl-inline-actions";
			const libSortBtn = document.createElement("button");
			libSortBtn.type = "button";
			libSortBtn.className = "lcl-tonal-btn";
			libSortBtn.textContent = "A–Z";
			libSortBtn.title = "Sort alphabetically";
			libSortBtn.addEventListener("click", () => {
				lclState.libViewSort = lclState.libViewSort === "az" ? "default" : "az";
				renderFullLibraryView();
			});
			libHeadActions.append(libSortBtn);
			libHead.append(libTitleWrap, libHeadActions);

			const libControls = document.createElement("div");
			libControls.className = "lcl-controls-row";
			const libSearchBar = document.createElement("div");
			libSearchBar.className = "lcl-search-pill";
			const libSearchIcon = document.createElement("span");
			libSearchIcon.className = "lcl-search-icon";
			libSearchIcon.innerHTML = LCL_ICONS.search;
			const libViewInput = document.createElement("input");
			libViewInput.type = "text";
			libViewInput.className = "lcl-clean-input lcl-lib-view-input";
			libViewInput.placeholder = "Filter playlists & albums…";
			const libClear = document.createElement("button");
			libClear.type = "button";
			libClear.className = "lcl-clear-btn";
			libClear.hidden = true;
			libClear.setAttribute("aria-label", "Clear filter");
			libClear.innerHTML = LCL_ICONS.close;
			libClear.addEventListener("click", () => {
				libViewInput.value = "";
				lclState.libViewQuery = "";
				libClear.hidden = true;
				renderFullLibraryView();
				libViewInput.focus();
			});
			libViewInput.addEventListener("input", () => {
				lclState.libViewQuery = libViewInput.value.trim().toLowerCase();
				libClear.hidden = !lclState.libViewQuery;
				renderFullLibraryView();
			});
			libSearchBar.append(libSearchIcon, libViewInput, libClear);

			const libSeg = document.createElement("div");
			libSeg.className = "lcl-seg";
			const libTabIds = ["all", "pinned", "playlists", "albums"];
			const libTabBtns = libTabIds.map((id) => {
				const b = document.createElement("button");
				b.type = "button";
				b.className = `lcl-seg-btn${id === "all" ? " is-active" : ""}`;
				b.addEventListener("click", () => {
					lclState.libViewFilter = id;
					renderFullLibraryView();
				});
				libSeg.appendChild(b);
				return b;
			});
			libControls.append(libSearchBar, libSeg);

			const libContent = document.createElement("div");
			libContent.className = "lcl-stack-lg";
			libraryView.append(libHead, libControls, libContent);

			function renderFullLibraryView() {
				const pCount = lclState.playlists.length;
				const aCount = lclState.albums.length;
				const pinCount = lclState.pinned.length;
				if (lclState.libViewFilter === "pinned" && pinCount === 0) lclState.libViewFilter = "all";
				const pinPrefix = pinCount > 0 ? pinCount + " Pinned · " : "";
				libStats.textContent = pinPrefix + pCount + " Playlist" + (pCount === 1 ? "" : "s") + " · " + aCount + " Saved Album" + (aCount === 1 ? "" : "s");
				libSortBtn.classList.toggle("is-active", lclState.libViewSort === "az");
				libSortBtn.textContent = lclState.libViewSort === "az" ? "Sorted A–Z" : "Sort A–Z";
				const counts = [pCount + aCount, pinCount, pCount, aCount];
				const labels = ["All", "Pinned", "Playlists", "Albums"];
				libTabBtns.forEach((b, i) => {
					b.hidden = libTabIds[i] === "pinned" && pinCount === 0;
					b.textContent = labels[i] + " (" + counts[i] + ")";
					b.classList.toggle("is-active", libTabIds[i] === lclState.libViewFilter);
				});

				const q = lclState.libViewQuery;
				const sortFn = (arr) => lclState.libViewSort === "az"
					? [...arr].sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")))
					: arr;
				const pls = sortFn(lclState.playlists.filter((p) => !q || String(p.name || "").toLowerCase().includes(q)));
				const als = sortFn(lclState.albums.filter((a) => !q || String(a.name || "").toLowerCase().includes(q) || String(a.subtitle || "").toLowerCase().includes(q)));

				libContent.textContent = "";
				const addSec = (title, cards) => {
					if (!cards.length) return;
					const sec = document.createElement("section");
					sec.className = "lcl-section";
					const h = document.createElement("div");
					h.className = "lcl-section-head";
					const t = document.createElement("h2");
					t.className = "lcl-section-title";
					t.textContent = title;
					const cnt = document.createElement("span");
					cnt.className = "lcl-count-label";
					cnt.textContent = String(cards.length);
					h.append(t, cnt);
					const grid = document.createElement("div");
					grid.className = "lcl-cover-grid";
					for (const c of cards) grid.appendChild(c);
					sec.append(h, grid);
					libContent.appendChild(sec);
				};

				const pinFiltered = lclState.pinned.filter((it) => {
					if (lclState.libViewFilter === "playlists" && it.type !== "playlist") return false;
					if (lclState.libViewFilter === "albums" && it.type !== "album") return false;
					if (!q) return true;
					return String(it.name || "").toLowerCase().includes(q) || String(it.subtitle || "").toLowerCase().includes(q);
				});
				const attachCardPinBtn = (card, type, item) => {
					const box = card.querySelector?.(".lcl-cover-box");
					if (!box || !item?.uri) return card;
					const isPin = isCollectionPinnedLocal(item.uri);
					const btn = document.createElement("button");
					btn.type = "button";
					btn.className = isPin ? "lcl-card-pin-btn lcl-pin-badge is-pinned" : "lcl-card-pin-btn";
					btn.dataset.pinUri = canonicalCollectionUri(item.uri);
					btn.title = isPin ? "Unpin" : "Pin to top";
					btn.setAttribute("aria-label", (isPin ? "Unpin " : "Pin ") + (item.name || ""));
					btn.setAttribute("aria-pressed", String(isPin));
					btn.innerHTML = LCL_ICONS.pin;
					btn.addEventListener("click", (e) => {
						e.stopPropagation();
						safe(() => toggleCollectionPin(type, item.uri, item));
					});
					box.appendChild(btn);
					return card;
				};
				const pinCards = pinFiltered.map((it) => {
					const card = attachCardPinBtn(makeCoverCard({
						title: it.name,
						subtitle: it.type === "album" ? (it.subtitle && it.subtitle !== "Album" ? "Album · " + it.subtitle : "Album") : "Playlist",
						image: it.image,
						contextUri: it.uri,
						onOpen: () => {
							if (Date.now() < (lclState.suppressPinClickUntil || 0)) return;
							openView("detail", { type: it.type, uri: it.uri, name: it.name, image: it.image, subtitle: it.subtitle || (it.type === "album" ? "Album" : "Playlist") });
						},
						onPlay: () => Spicetify.Player?.playUri?.(it.uri),
					}), it.type, it);
					card.dataset.pinDragUri = canonicalCollectionUri(it.uri);
					if (pinFiltered.length > 1) card.classList.add("is-pin-draggable");
					return card;
				});
				const pinnedCanonSet = new Set(lclState.pinned.map((it) => canonicalCollectionUri(it?.uri)).filter(Boolean));
				const plCards = (lclState.libViewFilter === "all" || lclState.libViewFilter === "playlists")
					? pls.filter((pl) => !pinnedCanonSet.has(canonicalCollectionUri(pl.uri))).map((pl) => attachCardPinBtn(makeCoverCard({
						title: pl.name,
						subtitle: "Playlist",
						image: pl.image,
						contextUri: pl.uri,
						onOpen: () => openView("detail", { type: "playlist", uri: pl.uri, name: pl.name, image: pl.image, subtitle: "Playlist" }),
						onPlay: () => Spicetify.Player?.playUri?.(pl.uri),
					}), "playlist", pl))
					: [];
				const alCards = (lclState.libViewFilter === "all" || lclState.libViewFilter === "albums")
					? als.filter((al) => !pinnedCanonSet.has(canonicalCollectionUri(al.uri))).map((al) => attachCardPinBtn(makeCoverCard({
						title: al.name,
						subtitle: al.subtitle || "Album",
						image: al.image,
						contextUri: al.uri,
						onOpen: () => openView("detail", { type: "album", uri: al.uri, name: al.name, image: al.image, subtitle: al.subtitle }),
						onPlay: () => Spicetify.Player?.playUri?.(al.uri),
					}), "album", al))
					: [];

				addSec("Pinned", pinCards);
				if (pinCards.length > 1) {
					const pinSecGrid = libContent.querySelector?.(".lcl-section .lcl-cover-grid");
					if (pinSecGrid) attachPinnedDragReorder(pinSecGrid, ".lcl-cover-card.is-pin-draggable", "card");
				}
				if (lclState.libViewFilter !== "pinned") {
					addSec("Playlists", plCards);
					addSec("Saved Albums", alCards);
				}
				if (!pinCards.length && !plCards.length && !alCards.length) {
					const em = document.createElement("div");
					em.className = "lcl-empty-state";
					em.textContent = q ? "Nothing in your library matches that filter." : "No items in your library yet.";
					libContent.appendChild(em);
				}
				syncCollectionPlayButtons();
			}

			// ---------------- VIEW 3: SEARCH (Spotify ⇄ Library + Native Genre Hubs) ----------------
			const SEARCH_DESKTOP_DEF = {
				name: "searchDesktop",
				operation: "query",
				sha256Hash: "dd4baf2c2759133c5422531bda654eadd8363589991778e0496abb8b9d9a40bc",
				value: null,
			};
			const BROWSE_ALL_DEF = {
				name: "browseAll",
				operation: "query",
				sha256Hash: "dbd8b55e09a58afc52eab438bc228ba28fd72ac2f2148c6c26354980e4579001",
				value: null,
			};
			const BROWSE_PAGE_DEF = {
				name: "browsePage",
				operation: "query",
				sha256Hash: "6725ed9af4252225fb94a93debf333e019889f1e2ee732642a3285d0f342ed2d",
				value: null,
			};
			const FALLBACK_GENRES = [
				{ name: "Hip-Hop", slug: "hip-hop", uri: "spotify:page:0JQ5DAqbMKFQ00XGBls6ym", color: "#bc5900" },
				{ name: "Pop", slug: "pop", uri: "spotify:page:0JQ5DAqbMKFEC4WFtoNRpw", color: "#148a08" },
				{ name: "Electronic", slug: "electronic", uri: "spotify:page:0JQ5DAqbMKFHOzuVTgTizF", color: "#d84000" },
				{ name: "R&B", slug: "r-n-b", uri: "spotify:page:0JQ5DAqbMKFEZPnFQSFB1T", color: "#dc148c" },
				{ name: "Indie", slug: "indie", uri: "spotify:page:0JQ5DAqbMKFCWjUTdzaG0e", color: "#e91429" },
				{ name: "Rock", slug: "rock", uri: "spotify:page:0JQ5DAqbMKFDXXSkbSbEXW", color: "#e1118c" },
				{ name: "Chill", slug: "chill", uri: "spotify:page:0JQ5DAqbMKFFzDl7qN9Apr", color: "#477d95" },
				{ name: "Jazz", slug: "jazz", uri: "spotify:page:0JQ5DAqbMKFAJ5xb0fwo9m", color: "#477d95" },
				{ name: "Synthwave", slug: "synthwave", uri: "", color: "#0284c7" },
				{ name: "Lo-Fi", slug: "lo-fi", uri: "", color: "#0d9488" },
				{ name: "Ambient", slug: "ambient", uri: "", color: "#0f766e" },
				{ name: "Focus", slug: "focus", uri: "spotify:page:0JQ5DAqbMKFCbimwdOYlsl", color: "#334155" },
			];

			const exploreView = document.createElement("div");
			exploreView.id = "lcl-explore-view";
			exploreView.className = "lcl-view lcl-explore-view";
			exploreView.hidden = true;

			const expHead = document.createElement("div");
			expHead.className = "lcl-page-head-row";
			const expTitleWrap = document.createElement("div");
			const expTitle = document.createElement("h1");
			expTitle.className = "lcl-page-title";
			expTitle.textContent = "Browse";
			expTitleWrap.appendChild(expTitle);

			const expScopeWrap = document.createElement("div");
			expScopeWrap.className = "lcl-inline-actions";
			const scopeSwitch = document.createElement("div");
			scopeSwitch.id = "lcl-exp-scope";
			scopeSwitch.className = "lcl-seg";
			scopeSwitch.setAttribute("role", "tablist");
			const scopeSpotifyBtn = document.createElement("button");
			scopeSpotifyBtn.type = "button";
			scopeSpotifyBtn.className = "lcl-seg-btn is-active";
			scopeSpotifyBtn.textContent = "Spotify";
			const scopeLibraryBtn = document.createElement("button");
			scopeLibraryBtn.type = "button";
			scopeLibraryBtn.className = "lcl-seg-btn";
			scopeLibraryBtn.textContent = "Library";
			scopeSwitch.append(scopeSpotifyBtn, scopeLibraryBtn);

			const expReindexBtn = document.createElement("button");
			expReindexBtn.type = "button";
			expReindexBtn.className = "lcl-tonal-icon-btn";
			expReindexBtn.hidden = true;
			expReindexBtn.title = "Re-index library";
			expReindexBtn.innerHTML = LCL_ICONS.refresh;
			expScopeWrap.append(scopeSwitch, expReindexBtn);
			expHead.append(expTitleWrap, expScopeWrap);

			const expControls = document.createElement("div");
			expControls.className = "lcl-controls-row";
			const expBar = document.createElement("div");
			expBar.className = "lcl-search-pill";
			const expIcon = document.createElement("span");
			expIcon.className = "lcl-search-icon";
			expIcon.innerHTML = LCL_ICONS.search;
			const expInput = document.createElement("input");
			expInput.type = "text";
			expInput.className = "lcl-clean-input lcl-exp-input";
			expInput.placeholder = "Songs, artists, albums, playlists…";
			const expClear = document.createElement("button");
			expClear.type = "button";
			expClear.className = "lcl-clear-btn";
			expClear.hidden = true;
			expClear.setAttribute("aria-label", "Clear search");
			expClear.innerHTML = LCL_ICONS.close;
			expClear.addEventListener("click", () => {
				expInput.value = "";
				expClear.hidden = true;
				lclState.exploreQuery = "";
				expInput.focus();
				runExploreSearch("");
			});
			expBar.append(expIcon, expInput, expClear);

			const expCats = document.createElement("div");
			expCats.className = "lcl-cat-row";
			const expCatBtns = [["all", "All"], ["tracks", "Tracks"], ["playlists", "Playlists"], ["albums", "Albums"], ["artists", "Artists"]].map(([id, label]) => {
				const b = document.createElement("button");
				b.type = "button";
				b.className = `lcl-pill-chip${id === "all" ? " is-active" : ""}`;
				b.dataset.cat = id;
				b.textContent = label;
				b.addEventListener("click", () => {
					lclState.exploreCat = id;
					expCatBtns.forEach((x) => x.classList.toggle("is-active", x.dataset.cat === id));
					runExploreSearch(expInput.value);
				});
				expCats.appendChild(b);
				return b;
			});
			expControls.append(expBar, expCats);

			const expStats = document.createElement("div");
			expStats.className = "lcl-page-sub";
			expStats.hidden = true;

			const expResults = document.createElement("div");
			expResults.className = "lcl-stack-lg";
			exploreView.append(expHead, expControls, expStats, expResults);

			function syncExploreScopeUI() {
				const isLib = lclState.exploreScope === "library";
				scopeSpotifyBtn.classList.toggle("is-active", !isLib);
				scopeLibraryBtn.classList.toggle("is-active", isLib);
				expReindexBtn.hidden = true;
				expStats.hidden = !isLib;
				expInput.placeholder = isLib
					? "Search every song, artist, album, year in your library…"
					: "Songs, artists, albums, playlists…";
				syncBackButton();
			}

			scopeSpotifyBtn.addEventListener("click", () => {
				if (lclState.exploreScope === "spotify") return;
				lclState.exploreScope = "spotify";
				syncExploreScopeUI();
				runExploreSearch(expInput.value);
			});
			function scheduleAutoReindex(force = false) {
				if (lclState.libAutoReindexTimer) clearTimeout(lclState.libAutoReindexTimer);
				lclState.libAutoReindexTimer = setTimeout(async () => {
					lclState.libAutoReindexTimer = 0;
					try {
						await buildLibraryIndex(force);
						updateLibStatsLine();
						if (lclState.view === "explore" && lclState.exploreScope === "library") {
							runExploreSearch(expInput.value);
						}
					} catch {}
				}, 350);
			}

			scopeLibraryBtn.addEventListener("click", async () => {
				if (lclState.exploreScope === "library") return;
				lclState.exploreScope = "library";
				lclState.exploreGenre = null;
				syncExploreScopeUI();
				if (!lclState.libIndex) {
					expStats.textContent = "Indexing your library…";
					await buildLibraryIndex(false);
				} else if (lclState.libIndexDirty || Date.now() - lclState.libIndexBuiltAt > 60000) {
					scheduleAutoReindex(true);
				}
				updateLibStatsLine();
				runExploreSearch(expInput.value);
			});
			expReindexBtn.addEventListener("click", async () => {
				expStats.textContent = "Re-indexing your library…";
				await buildLibraryIndex(true);
				updateLibStatsLine();
				runExploreSearch(expInput.value);
			});

			function updateLibStatsLine() {
				const idx = lclState.libIndex;
				if (!idx) { expStats.textContent = lclState.libIndexing ? "Indexing your library…" : ""; return; }
				expStats.textContent = `${idx.playlists.length} playlists · ${idx.tracks.length} tracks · ${idx.albums.length} albums · ${idx.artists.length} artists indexed`;
			}

			async function loadLclFollowedArtists() {
				const out = [];
				const seen = new Set();
				const pushA = (name, uri, image, genres) => {
					if (!uri || !name || seen.has(uri)) return;
					seen.add(uri);
					out.push({
						uri,
						name,
						image: Array.isArray(image) ? pickBestImage(image, 300) : (artworkUrl(image || "") || image || ""),
						genres: Array.isArray(genres) ? genres : [],
						type: "artist",
					});
				};
				try {
					const libApi = Spicetify.Platform?.LibraryAPI;
					const artistFilterId = libApi?.getContentsPrimaryFilterId?.("artist");
					if (artistFilterId !== null && artistFilterId !== undefined && libApi?.getContents) {
						const res = await libApi.getContents({ offset: 0, limit: 200, filters: [String(artistFilterId)] });
						for (const a of res?.items || []) pushA(a?.name, a?.uri, a?.images, a?.genres);
					}
				} catch {}
				try {
					const res = await Spicetify.Platform?.LibraryAPI?.getArtists?.({ limit: 50 });
					for (const a of res?.items || []) pushA(a?.name, a?.uri, a?.images, a?.genres);
				} catch {}
				if (Spicetify.CosmosAsync?.get) {
					try {
						const res = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/me/following?type=artist&limit=50");
						for (const a of res?.artists?.items || []) pushA(a?.name, a?.uri, a?.images, a?.genres);
					} catch {}
				}
				lclState.artists = out;
				return out;
			}

			async function fetchPlaylistTracksForIndex(pl) {
				const uri = pl?.uri || "";
				if (!uri) return [];
				const out = [];
				try {
					const fetched = await fetchAllPlaylistItems(uri, { maxItems: 2500 });
					for (const t of fetched.items || []) {
						if (!t || !t.uri) continue;
						out.push({
							uri: t.uri,
							name: t.name || "Track",
							artist: (t.artists || []).filter(Boolean).map((a) => a.name).filter(Boolean).join(", "),
							artistItems: (t.artists || []).filter((a) => a && a.name),
							album: t.album?.name || "",
							year: String(t.album?.releaseDate || t.album?.release_date || t.album?.year || "").slice(0, 4),
							image: pickBestImage(t.album?.images, 160) || pl.image || "",
							durationMs: t.duration?.milliseconds || t.duration_ms || 0,
						});
					}
				} catch {}
				return out;
			}

			async function buildLibraryIndex(force = false) {
				if (lclState.libIndex && !force) return lclState.libIndex;
				if (lclState.libIndexPromise && !force) return lclState.libIndexPromise;
				lclState.libIndexing = true;
				lclState.libIndexPromise = (async () => {
					try {
						await Promise.all([loadLclPlaylists(force), loadLclAlbums(force), loadLclFollowedArtists(), loadLclRecentAndTop()]);
						const pls = lclState.playlists.slice(0, 30);
						const trackMap = new Map();
						const artistMap = new Map();
						const plRecords = [];

						for (const a of lclState.artists) {
							artistMap.set(a.name.toLowerCase(), {
								uri: a.uri,
								name: a.name,
								image: a.image,
								genres: a.genres || [],
								subtitle: a.genres?.length ? a.genres.slice(0, 2).join(", ") : "Followed Artist",
								search: [a.name, ...(a.genres || [])].join(" ").toLowerCase(),
							});
						}

						const upsertTrack = (tr, plName, plUri) => {
							if (!tr?.uri) return;
							let rec = trackMap.get(tr.uri);
							if (!rec) {
								rec = { ...tr, playlists: [], contextUri: plUri || "" };
								trackMap.set(tr.uri, rec);
							}
							if (plName && !rec.playlists.includes(plName)) rec.playlists.push(plName);
							if (!rec.contextUri && plUri) rec.contextUri = plUri;
							if (tr.artistItems) {
								for (const ai of tr.artistItems) {
									const key = String(ai.name || "").toLowerCase();
									if (!key || artistMap.has(key)) continue;
									artistMap.set(key, {
										uri: ai.uri || "",
										name: ai.name,
										image: "",
										genres: [],
										subtitle: "Artist in Library",
										search: key,
									});
								}
							}
						};

						for (let i = 0; i < pls.length; i += 4) {
							const batch = pls.slice(i, i + 4);
							const results = await Promise.all(batch.map((pl) => fetchPlaylistTracksForIndex(pl)));
							for (let j = 0; j < batch.length; j++) {
								const pl = batch[j];
								const tracks = results[j] || [];
								const words = [];
								for (const tr of tracks) {
									upsertTrack(tr, pl.name, pl.uri);
									words.push(tr.name, tr.artist, tr.album, tr.year);
								}
								plRecords.push({
									uri: pl.uri,
									name: pl.name,
									image: pl.image,
									tracks,
									type: "playlist",
									search: [pl.name, ...words].join(" ").toLowerCase(),
								});
							}
						}

						for (const rt of [...lclState.recentTracks, ...lclState.topTracks]) {
							upsertTrack({ ...rt, album: "", year: "" }, "Recent / Top", "");
						}

						const index = {
							tracks: [...trackMap.values()].map((t) => ({ ...t, search: [t.name, t.artist, t.album, t.year, ...t.playlists].join(" ").toLowerCase() })),
							playlists: plRecords,
							albums: lclState.albums.map((a) => ({ ...a, search: [a.name, a.subtitle, a.albumType || ""].join(" ").toLowerCase() })),
							artists: [...artistMap.values()],
						};
						lclState.libIndex = index;
						lclState.libIndexBuiltAt = Date.now();
						lclState.libIndexDirty = false;
						safe(syncAllPlayback);
						if (lclState.pickerOpen) safe(renderPlaylistPickerList);
						return index;
					} finally {
						lclState.libIndexing = false;
						lclState.libIndexPromise = null;
					}
				})();
				return lclState.libIndexPromise;
			}

			function scoreMatch(title, fullText, tokens) {
				const tl = String(title || "").toLowerCase();
				let score = 0;
				for (const tok of tokens) {
					if (!fullText.includes(tok)) return -1;
					if (tl === tok) score += 100;
					else if (tl.startsWith(tok)) score += 60;
					else if (tl.includes(tok)) score += 35;
					else score += 12;
				}
				return score;
			}

			async function lclSearchLibrary(q) {
				const idx = await buildLibraryIndex(false);
				const tokens = String(q || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
				if (!tokens.length) {
					return {
						topResult: null,
						tracks: idx.tracks.slice(0, 12),
						playlists: idx.playlists.slice(0, 12),
						albums: idx.albums.slice(0, 12),
						artists: idx.artists.slice(0, 12),
					};
				}
				const tracks = [];
				for (const t of idx.tracks) {
					const s = scoreMatch(t.name, t.search, tokens);
					if (s >= 0) tracks.push({ ...t, _score: s, metaNote: [t.album, t.playlists.length ? `In ${t.playlists.slice(0, 2).join(", ")}` : ""].filter(Boolean).join(" · ") });
				}
				tracks.sort((a, b) => b._score - a._score);

				const playlists = [];
				for (const pl of idx.playlists) {
					const s = scoreMatch(pl.name, pl.search, tokens);
					if (s >= 0) playlists.push({ ...pl, subtitle: pl.tracks.length ? `${pl.tracks.length} tracks` : "Playlist", _score: s });
				}
				playlists.sort((a, b) => b._score - a._score);

				const albums = idx.albums.map((a) => ({ ...a, _score: scoreMatch(a.name, a.search, tokens) })).filter((x) => x._score >= 0).sort((a, b) => b._score - a._score);
				const artists = idx.artists.map((a) => ({ ...a, _score: scoreMatch(a.name, a.search, tokens) })).filter((x) => x._score >= 0).sort((a, b) => b._score - a._score);
				return { topResult: null, tracks: tracks.slice(0, 30), playlists: playlists.slice(0, 24), albums: albums.slice(0, 24), artists: artists.slice(0, 24) };
			}

			async function lclSearchSpotify(q, limit = 10) {
				const query = String(q || "").trim();
				const out = { topResult: null, tracks: [], albums: [], playlists: [], artists: [] };
				if (!query) return out;
				if (Spicetify.GraphQL?.Request) {
					try {
						const def = Spicetify.GraphQL?.Definitions?.searchDesktop || SEARCH_DESKTOP_DEF;
						const g = await Spicetify.GraphQL.Request(def, {
							searchTerm: query,
							offset: 0,
							limit,
							numberOfTopResults: 5,
							includeAudiobooks: true,
							includeArtistHasConcertsField: false,
							includePreReleases: true,
							includeAlbumPreReleases: true,
							includeAuthors: false,
							includeEpisodeContentRatingsV2: false,
							isPrefix: null,
						});
						const s = g?.data?.searchV2;
						if (s) {
							const topRaw = s.topResultsV2?.itemsV2?.[0]?.item?.data;
							if (topRaw?.uri) {
								const tn = String(topRaw.__typename || "");
								if (tn === "Track") {
									out.topResult = { type: "track", uri: topRaw.uri, name: topRaw.name || "Track", subtitle: `Song · ${(topRaw.artists?.items || []).map((x) => x?.profile?.name).filter(Boolean).join(", ")}`, image: pickBestImage(topRaw.albumOfTrack?.coverArt?.sources, 300) };
								} else if (tn === "Artist") {
									out.topResult = { type: "artist", uri: topRaw.uri, name: topRaw.profile?.name || "Artist", subtitle: "Artist", image: pickBestImage(topRaw.visuals?.avatarImage?.sources, 300) };
								} else if (tn === "Album") {
									out.topResult = { type: "album", uri: topRaw.uri, name: topRaw.name || "Album", subtitle: `Album · ${(topRaw.artists?.items || []).map((x) => x?.profile?.name).filter(Boolean).join(", ")}`, image: pickBestImage(topRaw.coverArt?.sources, 300) };
								} else if (tn === "Playlist") {
									out.topResult = { type: "playlist", uri: topRaw.uri, name: topRaw.name || "Playlist", subtitle: `Playlist${topRaw.ownerV2?.data?.name ? " · " + topRaw.ownerV2.data.name : ""}`, image: pickBestImage(topRaw.images?.items?.[0]?.sources, 300) };
								}
							}
							for (const it of s.tracksV2?.items || []) {
								const d = it?.item?.data;
								if (!d?.uri) continue;
								out.tracks.push({ uri: d.uri, name: d.name || "Track", artist: (d.artists?.items || []).map((x) => x?.profile?.name).filter(Boolean).join(", "), artists: extractTrackArtists(d), album: d.albumOfTrack?.name || "", albumUri: d.albumOfTrack?.uri || "", image: pickBestImage(d.albumOfTrack?.coverArt?.sources, 160), durationMs: d.duration?.totalMilliseconds || 0 });
							}
							for (const it of s.artists?.items || []) {
								const d = it?.data;
								if (!d?.uri) continue;
								out.artists.push({ uri: d.uri, name: d.profile?.name || "Artist", subtitle: "Artist", image: pickBestImage(d.visuals?.avatarImage?.sources, 300), type: "artist" });
							}
							for (const it of s.albumsV2?.items || []) {
								const d = it?.data;
								if (!d?.uri) continue;
								const ar = (d.artists?.items || []).map((x) => x?.profile?.name).filter(Boolean).join(", ");
								const yr = d.date?.year ? String(d.date.year) : "";
								out.albums.push({ uri: d.uri, name: d.name || "Album", subtitle: [ar, yr].filter(Boolean).join(" · ") || "Album", image: pickBestImage(d.coverArt?.sources, 300), type: "album" });
							}
							for (const it of s.playlists?.items || []) {
								const d = it?.data;
								if (!d?.uri) continue;
								const owner = d.ownerV2?.data?.name || "";
								out.playlists.push({ uri: d.uri, name: d.name || "Playlist", subtitle: owner ? `By ${owner}` : "Playlist", image: pickBestImage(d.images?.items?.[0]?.sources, 300), type: "playlist" });
							}
						}
					} catch {}
				}
				if (!out.tracks.length && !out.albums.length && !out.playlists.length && !out.artists.length && Spicetify.CosmosAsync?.get) {
					try {
						const res = await Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track,album,playlist,artist&limit=${limit}`);
						for (const t of res?.tracks?.items || []) if (t?.uri) out.tracks.push({ uri: t.uri, name: t.name || "Track", artist: (t.artists || []).filter(Boolean).map((a) => a.name).join(", "), artists: extractTrackArtists(t), album: t.album?.name || "", albumUri: t.album?.uri || "", image: pickBestImage(t.album?.images, 160), durationMs: t.duration_ms || 0 });
						for (const a of res?.albums?.items || []) if (a?.uri) out.albums.push({ uri: a.uri, name: a.name || "Album", subtitle: (a.artists || []).filter(Boolean).map((x) => x.name).join(", ") || "Album", image: pickBestImage(a.images, 300), type: "album" });
						for (const p of res?.playlists?.items || []) if (p?.uri) out.playlists.push({ uri: p.uri, name: p.name || "Playlist", subtitle: p.owner?.display_name ? `By ${p.owner.display_name}` : "Playlist", image: pickBestImage(p.images, 300), type: "playlist" });
						for (const ar of res?.artists?.items || []) if (ar?.uri) out.artists.push({ uri: ar.uri, name: ar.name || "Artist", subtitle: "Artist", image: pickBestImage(ar.images, 300), type: "artist" });
					} catch {}
				}
				return out;
			}

			function normalizeGenreSlug(name) {
				return String(name || "").toLowerCase().replace(/&/g, "n").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
			}

			function genreMatchesFallback(liveTitle, fbName) {
				const a = String(liveTitle || "").toLowerCase().replace(/[^a-z0-9]/g, "");
				const b = String(fbName || "").toLowerCase().replace(/[^a-z0-9]/g, "");
				if (!a || !b) return false;
				if (a === b) return true;
				if (b === "electronic" && a.includes("dance") && a.includes("electronic")) return true;
				if (b === "rnb" && (a === "rb" || a === "rnb" || a === "randb")) return true;
				if (b === "hiphop" && a.includes("hiphop")) return true;
				return false;
			}

			async function loadLclGenres(force = false) {
				if (lclState.genresLoaded && !force && lclState.genres.length) return lclState.genres;
				const liveMap = new Map();
				const skipRe = /\b(podcasts?|audiobooks?|live events?|merch|made for you|new releases?|charts?|discover|music)\b/i;
				if (Spicetify.GraphQL?.Request) {
					try {
						const def = Spicetify.GraphQL?.Definitions?.browseAll || BROWSE_ALL_DEF;
						const g = await Spicetify.GraphQL.Request(def, {
							pagePagination: { offset: 0, limit: 10 },
							sectionPagination: { offset: 0, limit: 99 },
							browseEndUserIntegration: "INTEGRATION_DESKTOP",
						});
						for (const sec of g?.data?.browseStart?.sections?.items || []) {
							for (const item of sec?.sectionItems?.items || []) {
								const uri = item?.uri || "";
								const card = item?.content?.data?.data?.cardRepresentation || item?.content?.data?.cardRepresentation;
								const title = String(card?.title?.transformedLabel || "").trim();
								if (!uri || !title || skipRe.test(title)) continue;
								const key = title.toLowerCase();
								if (liveMap.has(key)) continue;
								liveMap.set(key, { name: title, slug: normalizeGenreSlug(title), uri, color: card?.backgroundColor?.hex || "", image: pickBestImage(card?.artwork?.sources, 300) });
							}
						}
					} catch {}
				}
				const merged = [];
				const used = new Set();
				for (const fb of FALLBACK_GENRES) {
					let matchKey = null;
					for (const [k, lv] of liveMap.entries()) { if (genreMatchesFallback(lv.name, fb.name)) { matchKey = k; break; } }
					if (matchKey) {
						const lv = liveMap.get(matchKey);
						used.add(matchKey);
						merged.push({ name: fb.name, slug: fb.slug || lv.slug, uri: lv.uri || fb.uri || "", color: lv.color || fb.color || "", image: lv.image || "" });
					} else {
						merged.push({ ...fb, image: "" });
					}
				}
				for (const [k, lv] of liveMap.entries()) if (!used.has(k)) merged.push(lv);
				lclState.genres = merged;
				lclState.genresLoaded = true;
				return merged;
			}

			function parseBrowseItem(item) {
				const d = item?.content?.data;
				if (!d) return null;
				const tn = String(d.__typename || "");
				if (tn === "Playlist" && d.uri) return { type: "playlist", uri: d.uri, name: d.name || "Playlist", subtitle: d.ownerV2?.data?.name ? `By ${d.ownerV2.data.name}` : "Playlist", image: pickBestImage(d.images?.items?.[0]?.sources, 300) };
				if (tn === "Album" && d.uri) return { type: "album", uri: d.uri, name: d.name || "Album", subtitle: (d.artists?.items || []).map((a) => a?.profile?.name).filter(Boolean).join(", ") || "Album", image: pickBestImage(d.coverArt?.sources, 300) };
				if (tn === "Artist" && d.uri) return { type: "artist", uri: d.uri, name: d.profile?.name || "Artist", subtitle: "Artist", image: pickBestImage(d.visuals?.avatarImage?.sources, 300) };
				if (tn === "Track" && d.uri) return { type: "track", uri: d.uri, name: d.name || "Track", artist: (d.artists?.items || []).map((a) => a?.profile?.name).filter(Boolean).join(", "), album: d.albumOfTrack?.name || "", image: pickBestImage(d.albumOfTrack?.coverArt?.sources, 160), durationMs: d.duration?.totalMilliseconds || 0 };
				if (tn === "BrowseSectionContainer" && item?.uri) {
					const card = d.data?.cardRepresentation || d.cardRepresentation;
					const name = String(card?.title?.transformedLabel || "").trim();
					if (!name) return null;
					return { type: "genre", uri: item.uri, name, slug: normalizeGenreSlug(name), color: card?.backgroundColor?.hex || "", image: pickBestImage(card?.artwork?.sources, 300) };
				}
				return null;
			}

			async function loadGenrePage(genre) {
				if (!genre) return { title: "", color: "", sections: [] };
				const cacheKey = genre.uri || `slug:${genre.slug || normalizeGenreSlug(genre.name)}`;
				if (lclState.genreCache.has(cacheKey)) return lclState.genreCache.get(cacheKey);
				const result = { title: genre.name, color: genre.color || "", sections: [] };
				if (genre.uri && Spicetify.GraphQL?.Request) {
					try {
						const def = Spicetify.GraphQL?.Definitions?.browsePage || BROWSE_PAGE_DEF;
						const g = await Spicetify.GraphQL.Request(def, {
							pagePagination: { offset: 0, limit: 10 },
							sectionPagination: { offset: 0, limit: 16 },
							uri: genre.uri,
							browseEndUserIntegration: "INTEGRATION_DESKTOP",
							includeEpisodeContentRatingsV2: false,
						});
						const br = g?.data?.browse;
						if (br?.header?.title?.transformedLabel) result.title = br.header.title.transformedLabel;
						if (br?.header?.color?.hex) result.color = br.header.color.hex;
						for (const sec of br?.sections?.items || []) {
							const items = (sec?.sectionItems?.items || []).map(parseBrowseItem).filter(Boolean);
							if (items.length) result.sections.push({ title: sec?.data?.title?.transformedLabel || genre.name, items });
						}
					} catch {}
				}
				if (!result.sections.length) {
					const slug = genre.slug || normalizeGenreSlug(genre.name);
					const gNorm = String(genre.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
					const gRes = await lclSearchSpotify(`genre:"${slug}"`, 16);
					let playlists = gRes.playlists || [];
					if (!playlists.length) {
						const plRes = await lclSearchSpotify(`${genre.name} playlist`, 12);
						playlists = plRes.playlists || [];
					}
					const rawTracks = gRes.tracks || [];
					const nonLiteral = rawTracks.filter((t) => {
						const tn = String(t.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
						return tn !== gNorm && !tn.startsWith(gNorm + "type");
					});
					const tracks = (nonLiteral.length ? nonLiteral : rawTracks).map((t) => ({ ...t, type: "track" }));
					if (playlists.length) result.sections.push({ title: `${genre.name} Playlists`, items: playlists.map((p) => ({ ...p, type: "playlist" })) });
					if (tracks.length) result.sections.push({ title: `${genre.name} Tracks`, items: tracks });
					if (gRes.artists?.length) result.sections.push({ title: `${genre.name} Artists`, items: gRes.artists.map((a) => ({ ...a, type: "artist" })) });
					if (gRes.albums?.length) result.sections.push({ title: `${genre.name} Albums`, items: gRes.albums.map((a) => ({ ...a, type: "album" })) });
				}
				if (result.sections.length) setCappedMap(lclState.genreCache, cacheKey, result, 20);
				return result;
			}

			function selectExploreGenre(genre, skipHistory = false) {
				const prevKey = lclState.exploreGenre?.uri || lclState.exploreGenre?.title || "";
				const nextKey = genre?.uri || genre?.title || "";
				if (!skipHistory && prevKey !== nextKey) {
					lclState.viewHistory.push(captureNavSnapshot());
					if (lclState.viewHistory.length > 40) lclState.viewHistory.shift();
					lclState.viewForward.length = 0;
					pushBrowserHistoryStep();
				}
				lclState.exploreGenre = genre || null;
				expInput.value = "";
				topSearchInput.value = "";
				topSearchClear.hidden = true;
				topSearchKbd.hidden = false;
				lclState.exploreQuery = "";
				expClear.hidden = true;
				syncBackButton();
				runExploreSearch("");
			}

			function makeGenreTile(g) {
				const tile = document.createElement("button");
				tile.type = "button";
				tile.className = "lcl-genre-tile";
				if (g.color) tile.style.setProperty("--lcl-genre-color", g.color);
				const name = document.createElement("span");
				name.className = "lcl-genre-tile-name";
				name.textContent = g.name;
				tile.appendChild(name);
				if (g.image) {
					const img = document.createElement("img");
					img.className = "lcl-genre-tile-img";
					img.src = g.image;
					img.alt = "";
					img.loading = "lazy";
					img.decoding = "async";
					tile.appendChild(img);
				}
				tile.addEventListener("click", () => selectExploreGenre(g));
				return tile;
			}

			function renderTopResultCard(top) {
				const card = document.createElement("div");
				card.className = "lcl-top-result";
				card.setAttribute("role", "button");
				card.tabIndex = 0;
				const makeTopFallback = () => {
					const fb = document.createElement("div");
					fb.className = `lcl-top-result-fallback${top.type === "artist" ? " is-artist" : ""}`;
					fb.textContent = artistInitials(top.name);
					return fb;
				};
				let visual;
				if (top.image) {
					const img = document.createElement("img");
					img.className = `lcl-top-result-img${top.type === "artist" ? " is-artist" : ""}`;
					img.alt = "";
					img.decoding = "async";
					img.src = top.image;
					if (top.type === "artist") img.addEventListener("error", () => img.replaceWith(makeTopFallback()), { once: true });
					visual = img;
				} else if (top.type === "artist") {
					visual = makeTopFallback();
				} else {
					const img = document.createElement("img");
					img.className = "lcl-top-result-img";
					img.alt = "";
					visual = img;
				}
				const meta = document.createElement("div");
				meta.className = "lcl-top-result-meta";
				const title = document.createElement("div");
				title.className = "lcl-top-result-title";
				title.textContent = top.name;
				const sub = document.createElement("div");
				sub.className = "lcl-top-result-sub";
				sub.textContent = top.subtitle || "";
				meta.append(title, sub);
				const playBtn = document.createElement("button");
				playBtn.type = "button";
				playBtn.className = "lcl-btn-primary";
				playBtn.textContent = "Play";
				playBtn.addEventListener("click", (e) => { e.stopPropagation(); if (top.type === "album" || top.type === "playlist") { toggleOrPlayCollection(top.uri); } else if (top.type === "track") { playOrRestartTrack(top.uri); } else { safe(() => Spicetify.Player?.playUri?.(top.uri)); } });
				if (top.type === "track" && top.uri) {
					card.dataset.trackUri = top.uri;
					if (safePlayer(() => currentItem()?.uri, "") === top.uri) card.classList.add("is-active");
				}
				if ((top.type === "album" || top.type === "playlist") && top.uri) {
					playBtn.dataset.playContextUri = top.uri;
					playBtn.dataset.playContextName = top.name || "";
					const isActiveTop = Boolean(isCollectionContextActive(top.uri) && safePlayer(() => Spicetify.Player?.isPlaying?.(), false));
					playBtn.classList.toggle("is-playing", isActiveTop);
					playBtn.innerHTML = isActiveTop ? LCL_ICONS.pause : LCL_ICONS.play;
					playBtn.setAttribute("aria-label", (isActiveTop ? "Pause" : "Play") + (top.name ? " " + top.name : ""));
				}
				card.append(visual, meta, playBtn);
				card.addEventListener("click", () => {
					if (top.type === "track") { playOrRestartTrack(top.uri); }
					else if (top.type === "artist") openView("artist", { uri: top.uri, name: top.name, image: top.image });
					else openView("detail", { type: top.type, uri: top.uri, name: top.name, image: top.image, subtitle: top.subtitle });
				});
				return card;
			}

			async function renderBrowseGenresGrid(seq) {
				expResults.textContent = "";
				const genres = await loadLclGenres();
				if (seq !== lclState.exploreSeq) return;
				const sec = document.createElement("section");
				sec.className = "lcl-section";
				sec.innerHTML = '<div class="lcl-section-head"><h2 class="lcl-section-title">Browse Genres</h2></div>';
				const grid = document.createElement("div");
				grid.className = "lcl-genre-grid";
				for (const g of genres.slice(0, 28)) grid.appendChild(makeGenreTile(g));
				sec.appendChild(grid);
				expResults.appendChild(sec);
			}

			async function renderExploreGenre(genre, seq) {
				expResults.textContent = "";
				const loading = document.createElement("div");
				loading.className = "lcl-empty-state";
				loading.textContent = `Loading ${genre.name}…`;
				expResults.appendChild(loading);
				try {
					const data = await loadGenrePage(genre);
					if (seq !== lclState.exploreSeq) return;
					expResults.textContent = "";

					const head = document.createElement("div");
					head.className = "lcl-genre-head";
					if (data.color || genre.color) head.style.setProperty("--lcl-genre-color", data.color || genre.color);
					const hTitle = document.createElement("h2");
					hTitle.className = "lcl-genre-head-title";
					hTitle.textContent = data.title || genre.name;
					const backGenres = document.createElement("button");
					backGenres.type = "button";
					backGenres.className = "lcl-tonal-btn";
					backGenres.textContent = "All Genres";
					backGenres.addEventListener("click", () => selectExploreGenre(null));
					head.append(hTitle, backGenres);
					expResults.appendChild(head);

					const cat = lclState.exploreCat;
					let total = 0;
					for (const section of data.sections) {
						const items = (section.items || []).filter((it) => cat === "all" || (cat === "tracks" ? it.type === "track" : cat === "playlists" ? it.type === "playlist" : cat === "albums" ? it.type === "album" : cat === "artists" ? it.type === "artist" : true));
						if (!items.length) continue;
						const sec = document.createElement("section");
						sec.className = "lcl-section";
						const sh = document.createElement("div");
						sh.className = "lcl-section-head";
						const st = document.createElement("h2");
						st.className = "lcl-section-title";
						st.textContent = section.title;
						sh.appendChild(st);
						sec.appendChild(sh);

						const subGenres = items.filter((i) => i.type === "genre");
						const cards = items.filter((i) => i.type === "playlist" || i.type === "album" || i.type === "artist");
						const tracks = items.filter((i) => i.type === "track");
						if (subGenres.length) {
							const gGrid = document.createElement("div");
							gGrid.className = "lcl-genre-grid";
							for (const sg of subGenres) gGrid.appendChild(makeGenreTile(sg));
							sec.appendChild(gGrid);
							total += subGenres.length;
						}
						if (cards.length) {
							const row = document.createElement("div");
							row.className = "lcl-cover-grid";
							for (const it of cards) {
								if (it.type === "artist") {
									row.appendChild(makeCoverCard({ title: it.name, subtitle: "Artist", image: it.image, circular: true, onOpen: () => openView("artist", { uri: it.uri, name: it.name, image: it.image }), onPlay: () => Spicetify.Player?.playUri?.(it.uri) }));
								} else {
									row.appendChild(makeCoverCard({ title: it.name, subtitle: it.subtitle || (it.type === "album" ? "Album" : "Playlist"), image: it.image, contextUri: it.uri, onOpen: () => openView("detail", { type: it.type, uri: it.uri, name: it.name, image: it.image, subtitle: it.subtitle }), onPlay: () => Spicetify.Player?.playUri?.(it.uri) }));
								}
							}
							sec.appendChild(row);
							total += cards.length;
						}
						if (tracks.length) {
							const list = document.createElement("div");
							list.className = "lcl-tracklist";
							tracks.forEach((t, i) => list.appendChild(makeTrackRow({ idx: i + 1, uri: t.uri, title: t.name, artist: t.artist, image: t.image, durationMs: t.durationMs || 0, metaNote: t.album || "" })));
							sec.appendChild(list);
							total += tracks.length;
						}
						expResults.appendChild(sec);
					}
					if (!total) {
						const em = document.createElement("div");
						em.className = "lcl-empty-state";
						em.textContent = `No ${cat} found in ${genre.name}. Switch filter back to All.`;
						expResults.appendChild(em);
					}
				} catch {
					if (seq !== lclState.exploreSeq) return;
					expResults.textContent = "";
					const err = document.createElement("div");
					err.className = "lcl-empty-state";
					err.textContent = `Unable to load ${genre.name} right now.`;
					expResults.appendChild(err);
				}
			}

			async function runExploreSearch(raw) {
				const q = String(raw || "").trim();
				lclState.exploreQuery = q;
				expClear.hidden = !q;
				const isLib = lclState.exploreScope === "library";
				const cat = lclState.exploreCat;
				const seq = ++lclState.exploreSeq;

				if (!q && !isLib) {
					if (lclState.exploreGenre) return renderExploreGenre(lclState.exploreGenre, seq);
					return renderBrowseGenresGrid(seq);
				}

				expResults.textContent = "";
				const loading = document.createElement("div");
				loading.className = "lcl-empty-state";
				loading.textContent = isLib ? (lclState.libIndex ? "Searching library…" : "Indexing library…") : `Searching “${q}”…`;
				expResults.appendChild(loading);

				try {
					const res = isLib ? await lclSearchLibrary(q) : await lclSearchSpotify(q, 10);
					if (seq !== lclState.exploreSeq) return;
					if (isLib) updateLibStatsLine();
					expResults.textContent = "";

					if (!isLib && cat === "all" && res.topResult) {
						const topSec = document.createElement("section");
						topSec.className = "lcl-section";
						topSec.appendChild(renderTopResultCard(res.topResult));
						expResults.appendChild(topSec);
					}

					const showTracks = (cat === "all" || cat === "tracks") && res.tracks.length;
					const showPlaylists = (cat === "all" || cat === "playlists") && res.playlists.length;
					const showAlbums = (cat === "all" || cat === "albums") && res.albums.length;
					const showArtists = (cat === "all" || cat === "artists") && res.artists.length;

					if (showTracks) {
						const sec = document.createElement("section");
						sec.className = "lcl-section";
						sec.innerHTML = '<div class="lcl-section-head"><h2 class="lcl-section-title">Tracks</h2></div>';
						const list = document.createElement("div");
						list.className = "lcl-tracklist";
						res.tracks.forEach((t, i) => list.appendChild(makeTrackRow({ idx: i + 1, uri: t.uri, title: t.name, artist: t.artist, artists: t.artists || t.artistItems, albumUri: t.albumUri || "", albumName: !isLib && t.album ? t.album : "", image: t.image, durationMs: t.durationMs || 0, contextUri: t.contextUri || "", metaNote: t.metaNote || "" })));
						sec.appendChild(list);
						expResults.appendChild(sec);
					}
					if (showPlaylists) {
						const sec = document.createElement("section");
						sec.className = "lcl-section";
						sec.innerHTML = '<div class="lcl-section-head"><h2 class="lcl-section-title">Playlists</h2></div>';
						const row = document.createElement("div");
						row.className = "lcl-cover-grid";
						for (const pl of res.playlists) row.appendChild(makeCoverCard({ title: pl.name, subtitle: pl.subtitle || "Playlist", image: pl.image, contextUri: pl.uri, onOpen: () => openView("detail", { type: "playlist", uri: pl.uri, name: pl.name, image: pl.image, subtitle: pl.subtitle || "Playlist" }), onPlay: () => Spicetify.Player?.playUri?.(pl.uri) }));
						sec.appendChild(row);
						expResults.appendChild(sec);
					}
					if (showAlbums) {
						const sec = document.createElement("section");
						sec.className = "lcl-section";
						sec.innerHTML = '<div class="lcl-section-head"><h2 class="lcl-section-title">Albums</h2></div>';
						const row = document.createElement("div");
						row.className = "lcl-cover-grid";
						for (const al of res.albums) row.appendChild(makeCoverCard({ title: al.name, subtitle: al.subtitle || "Album", image: al.image, contextUri: al.uri, onOpen: () => openView("detail", { type: "album", uri: al.uri, name: al.name, image: al.image, subtitle: al.subtitle || "Album" }), onPlay: () => Spicetify.Player?.playUri?.(al.uri) }));
						sec.appendChild(row);
						expResults.appendChild(sec);
					}
					if (showArtists) {
						const sec = document.createElement("section");
						sec.className = "lcl-section";
						sec.innerHTML = '<div class="lcl-section-head"><h2 class="lcl-section-title">Artists</h2></div>';
						const row = document.createElement("div");
						row.className = "lcl-cover-grid";
						for (const ar of res.artists) row.appendChild(makeCoverCard({ title: ar.name, subtitle: ar.subtitle || "Artist", image: ar.image, circular: true, onOpen: () => { if (ar.uri) openView("artist", { uri: ar.uri, name: ar.name, image: ar.image }); }, onPlay: () => { if (ar.uri) Spicetify.Player?.playUri?.(ar.uri); } }));
						sec.appendChild(row);
						expResults.appendChild(sec);
					}
					if (!showTracks && !showPlaylists && !showAlbums && !showArtists && !(res.topResult && !isLib && cat === "all")) {
						const none = document.createElement("div");
						none.className = "lcl-empty-state";
						none.textContent = isLib ? `No library matches for “${q}”. Try switching to Spotify.` : `No results found for “${q}”.`;
						expResults.appendChild(none);
					}
				} catch {
					if (seq !== lclState.exploreSeq) return;
					expResults.textContent = "";
					const err = document.createElement("div");
					err.className = "lcl-empty-state";
					err.textContent = "Search is unavailable right now.";
					expResults.appendChild(err);
				}
			}

			const syncSearchFromTop = () => {
				const v = topSearchInput.value;
				expInput.value = v;
				topSearchClear.hidden = !v.length;
				topSearchKbd.hidden = Boolean(v.length);
				expClear.hidden = !v.length;
				if (lclState.view !== "explore") openView("explore");
				if (v.trim().length > 0 && lclState.exploreGenre) {
					lclState.exploreGenre = null;
					syncBackButton();
				}
				clearTimeout(lclState.exploreTimer);
				lclState.exploreTimer = setTimeout(() => runExploreSearch(v), lclState.exploreScope === "library" ? 110 : 220);
			};
			topSearchInput.addEventListener("input", syncSearchFromTop);
			topSearchInput.addEventListener("focus", () => {
				if (lclState.view !== "explore") openView("explore");
			});
			topSearchInput.addEventListener("keydown", (e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					if (lclState.view !== "explore") openView("explore");
					clearTimeout(lclState.exploreTimer);
					runExploreSearch(topSearchInput.value);
				}
			});
			topSearchClear.addEventListener("click", () => {
				topSearchInput.value = "";
				expInput.value = "";
				topSearchClear.hidden = true;
				topSearchKbd.hidden = false;
				expClear.hidden = true;
				lclState.exploreQuery = "";
				runExploreSearch("");
				topSearchInput.focus();
			});

			expInput.addEventListener("input", () => {
				topSearchInput.value = expInput.value;
				topSearchClear.hidden = !expInput.value.length;
				topSearchKbd.hidden = Boolean(expInput.value.length);
				if (expInput.value.trim().length > 0 && lclState.exploreGenre) {
					lclState.exploreGenre = null;
					syncBackButton();
				}
				expClear.hidden = !expInput.value.length;
				clearTimeout(lclState.exploreTimer);
				lclState.exploreTimer = setTimeout(() => runExploreSearch(expInput.value), lclState.exploreScope === "library" ? 110 : 220);
			});
			expInput.addEventListener("keydown", (e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					clearTimeout(lclState.exploreTimer);
					runExploreSearch(expInput.value);
				}
			});

			// ---------------- VIEW 4: DETAIL (Open-Air Album / Playlist View) ----------------
			const detailView = document.createElement("div");
			detailView.className = "lcl-view lcl-detail-view";
			detailView.hidden = true;

			function parseContainsBool(res) {
				if (typeof res === "boolean") return res;
				if (Array.isArray(res) && typeof res[0] === "boolean") return res[0];
				if (res && Array.isArray(res.items) && typeof res.items[0] === "boolean") return res.items[0];
				return null;
			}

			async function tryApiContains(api, uri) {
				if (!api || typeof api.contains !== "function" || !uri) return null;
				const attempts = [
					() => api.contains(uri),
					() => api.contains([uri]),
					() => api.contains({ uris: [uri] }),
				];
				for (const fn of attempts) {
					try {
						const parsed = parseContainsBool(await fn());
						if (parsed !== null) return parsed;
					} catch {}
				}
				return null;
			}

			function isCollectionSavedLocal(type, uri) {
				const canon = canonicalCollectionUri(uri);
				if (!canon) return false;
				const arr = type === "album" ? lclState.albums : lclState.playlists;
				return arr.some((it) => canonicalCollectionUri(it?.uri) === canon);
			}

			async function fetchCollectionSavedState(type, uri) {
				const canon = canonicalCollectionUri(uri);
				if (!canon) return false;
				const id = canon.split(":")[2] || "";
				if (type === "album") {
					const libHit = await tryApiContains(Spicetify.Platform?.LibraryAPI, canon);
					if (libHit !== null) return libHit;
					if (id && Spicetify.CosmosAsync?.get) {
						try {
							const res = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/me/albums/contains?ids=" + encodeURIComponent(id));
							const parsed = parseContainsBool(res);
							if (parsed !== null) return parsed;
						} catch {}
					}
					return isCollectionSavedLocal("album", canon);
				}
				if (type === "playlist") {
					const rootHit = await tryApiContains(Spicetify.Platform?.RootlistAPI, canon);
					if (rootHit !== null) return rootHit;
					const libHit = await tryApiContains(Spicetify.Platform?.LibraryAPI, canon);
					if (libHit !== null) return libHit;
					if (typeof Spicetify.Platform?.PlaylistAPI?.getMetadata === "function") {
						try {
							const meta = await Spicetify.Platform.PlaylistAPI.getMetadata(canon);
							if (typeof meta?.inLibrary === "boolean") return meta.inLibrary;
							if (typeof meta?.isFollowing === "boolean") return meta.isFollowing;
						} catch {}
					}
					if (id && Spicetify.CosmosAsync?.get) {
						try {
							let username = Spicetify.Platform?.Session?.username || "";
							if (!username && typeof Spicetify.Platform?.UserAPI?.getUser === "function") {
								const u = await Spicetify.Platform.UserAPI.getUser().catch(() => null);
								username = u?.username || "";
							}
							if (username) {
								const res = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/playlists/" + encodeURIComponent(id) + "/followers/contains?ids=" + encodeURIComponent(username));
								const parsed = parseContainsBool(res);
								if (parsed !== null) return parsed;
							}
						} catch {}
					}
					return isCollectionSavedLocal("playlist", canon);
				}
				return false;
			}

			function applyCollectionSavedOptimistic(type, uri, saved, info) {
				const canon = canonicalCollectionUri(uri);
				if (!canon) return;
				if (type === "album") {
					const rest = lclState.albums.filter((it) => canonicalCollectionUri(it?.uri) !== canon);
					if (saved) {
						rest.unshift({
							name: info?.name || "Album",
							subtitle: info?.subtitle || "Album",
							uri: canon,
							image: info?.image || "",
							albumType: "album",
							type: "album",
						});
					}
					lclState.albums = rest;
				} else if (type === "playlist") {
					const rest = lclState.playlists.filter((it) => canonicalCollectionUri(it?.uri) !== canon);
					if (saved) {
						rest.unshift({
							name: info?.name || "Playlist",
							uri: canon,
							image: info?.image || "",
							type: "playlist",
						});
					}
					lclState.playlists = rest;
				}
				if (!saved) {
					lclState.pinned = lclState.pinned.filter((it) => canonicalCollectionUri(it?.uri) !== canon);
					const custom = readCustomPins();
					const nextAdded = custom.added.filter((x) => normPinUri(x?.uri) !== canon);
					if (nextAdded.length !== custom.added.length) {
						writeCustomPins({ added: nextAdded, removed: custom.removed });
					}
				}
				safe(renderHomePinned);
				safe(requestHomeShelvesRender);
				safe(requestLibraryRender);
				lclState.libIndexDirty = true;
				safe(() => scheduleAutoReindex(true));
			}

			function isCollectionPinnedLocal(uri) {
				const canon = canonicalCollectionUri(uri);
				if (!canon) return false;
				return lclState.pinned.some((p) => canonicalCollectionUri(p?.uri) === canon);
			}

			function syncDetailCollectionButtons(canon, opts) {
				const view = detailView;
				if (!view?.querySelector) return;
				if (opts && typeof opts.saved === "boolean") {
					const sb = view.querySelector(".lcl-detail-save-btn");
					if (sb && canonicalCollectionUri(sb.dataset.collectionUri || "") === canon) {
						const saved = opts.saved;
						const label = saved ? "Remove" : "Save";
						sb.classList.toggle("is-saved", saved);
						sb.classList.toggle("is-unsaved", !saved);
						sb.textContent = label;
						sb.setAttribute("aria-label", label);
						sb.setAttribute("aria-pressed", String(saved));
						sb.title = saved ? "Remove from library" : "Save to library";
					}
				}
			}

			function applyCollectionPinnedOptimistic(type, uri, pinned, info) {
				const canon = canonicalCollectionUri(uri);
				if (!canon) return;
				const rest = lclState.pinned.filter((it) => canonicalCollectionUri(it?.uri) !== canon);
				if (pinned) {
					const srcList = type === "album" ? lclState.albums : lclState.playlists;
					const existing = srcList.find((x) => canonicalCollectionUri(x?.uri) === canon) || null;
					rest.unshift({
						name: info?.name || existing?.name || (type === "album" ? "Album" : "Playlist"),
						subtitle: type === "album" ? (info?.subtitle || existing?.subtitle || "Album") : "Playlist",
						uri: canon,
						image: info?.image || existing?.image || "",
						type,
						pinned: true,
					});
				}
				lclState.pinned = rest;
				writePinnedOrder(lclState.pinned.map((x) => canonicalCollectionUri(x?.uri)).filter(Boolean));
				const arr = type === "album" ? lclState.albums : lclState.playlists;
				for (const item of arr) {
					if (canonicalCollectionUri(item?.uri) === canon) item.pinned = Boolean(pinned);
				}
				safe(renderHomePinned);
				safe(requestLibraryRender);
			}

			async function syncPinnedMoveToSpotify(movedUri, fullNextList) {
				const canonMoved = canonicalCollectionUri(movedUri);
				const libApi = Spicetify.Platform?.LibraryAPI;
				if (!canonMoved || typeof libApi?.pin !== "function") return false;
				const custom = readCustomPins();
				const customOnlySet = new Set((custom.added || []).map((x) => canonicalCollectionUri(x?.uri)).filter(Boolean));
				if (customOnlySet.has(canonMoved)) return false;
				const nativeOrder = (fullNextList || []).map((x) => canonicalCollectionUri(x?.uri)).filter((u) => u && !customOnlySet.has(u));
				const idx = nativeOrder.indexOf(canonMoved);
				if (idx === -1) return false;
				const posCandidates = [];
				if (idx === 0) {
					if (nativeOrder.length > 1) posCandidates.push({ before: { uri: nativeOrder[1] } });
					posCandidates.push({ before: "start" });
				} else {
					posCandidates.push({ after: { uri: nativeOrder[idx - 1] } });
					if (idx < nativeOrder.length - 1) posCandidates.push({ before: { uri: nativeOrder[idx + 1] } });
				}
				lclState.ignoreNativePinUntil = Date.now() + 1200;
				const buildMovePinPayload = () => (
					idx === 0
						? (nativeOrder.length > 1 ? { moveUri: canonMoved, beforeUri: nativeOrder[1] } : { moveUri: canonMoved, first: true })
						: { moveUri: canonMoved, afterUri: nativeOrder[idx - 1] }
				);
				const readNativePinIndex = async () => {
					if (typeof libApi?.getContents !== "function") return -2;
					try {
						const res = await libApi.getContents({ offset: 0, limit: 100, flattenTree: true });
						const rawList = Array.isArray(res?.pinned) && res.pinned.length ? res.pinned : (Array.isArray(res?.items) ? res.items.filter((x) => isSpotifyItemPinned(x)) : []);
						const uris = rawList.map((x) => canonicalCollectionUri(x?.uri)).filter((u) => u && u !== "spotify:collection:tracks");
						return uris.indexOf(canonMoved);
					} catch {
						return -2;
					}
				};
				const persistNativeSig = () => {
					const nextSig = nativeOrder.join("|");
					lclState.lastFetchedNativeSig = nextSig;
					writeLastNativePinSig(nextSig);
				};
				const callNativeMovePin = async () => {
					if (typeof libApi._your_library?.movePin !== "function") return false;
					try {
						const res = await libApi._your_library.movePin(buildMovePinPayload());
						if (res && res.status === 2) return false;
						persistNativeSig();
						return true;
					} catch {
						return false;
					}
				};
				let pinCallOk = false;
				for (const pos of posCandidates) {
					try {
						await libApi.pin(canonMoved, pos);
						pinCallOk = true;
						break;
					} catch {}
				}
				if (pinCallOk) {
					if (typeof libApi._your_library?.movePin === "function") {
						const actualIdx = await readNativePinIndex();
						if (actualIdx >= 0 && actualIdx !== idx) {
							const moved = await callNativeMovePin();
							if (moved) return true;
						}
					}
					persistNativeSig();
					return true;
				}
				return await callNativeMovePin();
			}

			function commitPinnedReorder(newSubsetUris, movedUri) {
				const ordered = [];
				const subsetSet = new Set();
				for (const u of newSubsetUris || []) {
					const c = canonicalCollectionUri(u);
					if (!c || subsetSet.has(c)) continue;
					subsetSet.add(c);
					ordered.push(c);
				}
				if (!ordered.length) return;
				const current = lclState.pinned.slice();
				const byUri = new Map();
				const slots = [];
				for (let i = 0; i < current.length; i++) {
					const c = canonicalCollectionUri(current[i]?.uri);
					if (subsetSet.has(c)) {
						slots.push(i);
						byUri.set(c, current[i]);
					}
				}
				const replacement = ordered.map((u) => byUri.get(u)).filter(Boolean);
				if (replacement.length !== slots.length) return;
				const next = current.slice();
				for (let k = 0; k < slots.length; k++) next[slots[k]] = replacement[k];
				const prevSig = current.map((x) => canonicalCollectionUri(x?.uri)).join("|");
				const nextSig = next.map((x) => canonicalCollectionUri(x?.uri)).join("|");
				lclState.pinned = next;
				writePinnedOrder(next.map((x) => canonicalCollectionUri(x?.uri)).filter(Boolean));
				safe(renderHomePinned);
				safe(requestLibraryRender);
				if (prevSig !== nextSig && movedUri) {
					syncPinnedMoveToSpotify(movedUri, next).catch(() => {});
				}
			}

			function attachPinnedDragReorder(gridEl, itemSelector, variant) {
				if (!gridEl?.querySelectorAll) return;
				const itemArr = Array.from(gridEl.querySelectorAll(itemSelector));
				if (itemArr.length < 2) return;
				const reducedMotion = () => {
					try { return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches); } catch { return false; }
				};

				for (let origIdx = 0; origIdx < itemArr.length; origIdx++) {
					const item = itemArr[origIdx];
					item.draggable = false;
					if (item.querySelectorAll) {
						for (const imgEl of item.querySelectorAll("img")) imgEl.draggable = false;
					}
					item.addEventListener("dragstart", (e) => { e.preventDefault?.(); });

					item.addEventListener("pointerdown", (downEv) => {
						if (downEv.button !== undefined && downEv.button !== 0) return;
						if (downEv.target?.closest?.("button")) return;
						const draggedUri = canonicalCollectionUri(item.dataset?.pinDragUri || "");
						if (!draggedUri) return;

						const startX = Number(downEv.clientX) || 0;
						const startY = Number(downEv.clientY) || 0;
						const origSlot = origIdx;
						const itemUris = itemArr.map((el) => canonicalCollectionUri(el.dataset?.pinDragUri || ""));
						const order = itemArr.map((_, i) => i);
						let curSlot = origSlot;
						let active = false;
						let slotRects = null;
						let gridRect = null;
						let startRect = null;
						let startScrollTop = 0;
						let placeholder = null;
						let settleTimer = 0;

						const cleanupListeners = () => {
							window.removeEventListener?.("pointermove", onMove);
							window.removeEventListener?.("pointerup", onUp);
							window.removeEventListener?.("pointercancel", onCancel);
							window.removeEventListener?.("keydown", onKeyDown);
						};

						const startDrag = (ev) => {
							active = true;
							startScrollTop = Number(osStage?.scrollTop) || 0;
							slotRects = itemArr.map((el) => el.getBoundingClientRect());
							gridRect = gridEl.getBoundingClientRect();
							startRect = slotRects[origSlot];

							placeholder = document.createElement("div");
							placeholder.className = "lcl-pin-drop-placeholder " + (variant === "tile" ? "is-tile" : "is-card");
							placeholder.dataset.dropSlot = String(origSlot);
							if (startRect.width > 0) placeholder.style.width = Math.round(startRect.width) + "px";
							if (startRect.height > 0) placeholder.style.height = Math.round(startRect.height) + "px";
							placeholder.style.transform = "translate3d(0, 0, 0)";
							gridEl.insertBefore(placeholder, item);

							for (let i = 0; i < itemArr.length; i++) {
								if (i === origSlot) continue;
								itemArr[i].style.willChange = "transform";
								itemArr[i].style.transition = reducedMotion() ? "none" : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)";
								itemArr[i].style.transform = "translate3d(0, 0, 0)";
							}

							const portalHost = document.getElementById("lcl-os-shell") || document.body;
							portalHost.appendChild(item);
							item.classList.add("is-dragging");
							item.style.position = "fixed";
							item.style.left = startRect.left + "px";
							item.style.top = startRect.top + "px";
							if (startRect.width > 0) item.style.width = startRect.width + "px";
							if (startRect.height > 0) item.style.height = startRect.height + "px";
							item.style.margin = "0";
							item.style.zIndex = "240";
							item.style.pointerEvents = "none";
							item.style.transition = "none";
							item.style.willChange = "transform";
							document.body.classList.add("lcl-dragging-pins");
							ev.preventDefault?.();
						};

						const hitTestStaticSlot = (cx, cy) => {
							for (let s = 0; s < slotRects.length; s++) {
								const r = slotRects[s];
								if (r.width > 0 && r.height > 0 && cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) {
									return s;
								}
							}
							if (gridRect.width > 0 && gridRect.height > 0 && (cx < gridRect.left - 72 || cx > gridRect.right + 72 || cy < gridRect.top - 72 || cy > gridRect.bottom + 72)) {
								return -1;
							}
							let bestSlot = -1;
							let bestDist = Infinity;
							for (let s = 0; s < slotRects.length; s++) {
								const r = slotRects[s];
								if (r.width <= 0 || r.height <= 0) continue;
								const d = Math.hypot(cx - (r.left + r.width / 2), cy - (r.top + r.height / 2));
								if (d < bestDist) {
									bestDist = d;
									bestSlot = s;
								}
							}
							return bestSlot;
						};

						const applySlotTransforms = () => {
							const phRect = slotRects[curSlot];
							const phOrig = slotRects[origSlot];
							placeholder.dataset.dropSlot = String(curSlot);
							placeholder.style.transition = reducedMotion() ? "none" : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)";
							placeholder.style.transform = "translate3d(" + (phRect.left - phOrig.left) + "px, " + (phRect.top - phOrig.top) + "px, 0)";

							for (let idx = 0; idx < itemArr.length; idx++) {
								if (idx === origSlot) continue;
								const slotPos = order.indexOf(idx);
								const dest = slotRects[slotPos];
								const base = slotRects[idx];
								const sx = dest.left - base.left;
								const sy = dest.top - base.top;
								itemArr[idx].style.transform = "translate3d(" + sx + "px, " + sy + "px, 0)";
							}
						};

						const onMove = (ev) => {
							const dx = (Number(ev.clientX) || 0) - startX;
							const dy = (Number(ev.clientY) || 0) - startY;
							if (!active) {
								if (Math.hypot(dx, dy) < 6) return;
								startDrag(ev);
							}
							ev.preventDefault?.();
							item.style.transform = "translate3d(" + dx + "px, " + dy + "px, 0) scale(1.03)";
							const scrollDy = (Number(osStage?.scrollTop) || 0) - startScrollTop;
							const cx = startRect.left + startRect.width / 2 + dx;
							const cy = startRect.top + startRect.height / 2 + dy + scrollDy;
							const targetSlot = hitTestStaticSlot(cx, cy);
							if (targetSlot !== -1 && targetSlot !== curSlot) {
								order.splice(curSlot, 1);
								order.splice(targetSlot, 0, origSlot);
								curSlot = targetSlot;
								applySlotTransforms();
							}
						};

						const resetVisuals = () => {
							if (settleTimer) { clearTimeout(settleTimer); settleTimer = 0; }
							document.body.classList.remove("lcl-dragging-pins");
							item.classList.remove("is-dragging", "is-settling");
							for (let i = 0; i < itemArr.length; i++) {
								if (i === origSlot) continue;
								itemArr[i].style.transition = "";
								itemArr[i].style.transform = "";
								itemArr[i].style.willChange = "";
							}
							item.remove?.();
							placeholder?.remove?.();
						};

						const onCancel = () => {
							cleanupListeners();
							if (!active) return;
							lclState.suppressPinClickUntil = Date.now() + 220;
							resetVisuals();
							safe(renderHomePinned);
							safe(requestLibraryRender);
						};

						const onKeyDown = (ev) => {
							if (ev.key === "Escape" && active) {
								ev.preventDefault?.();
								onCancel();
							}
						};

						const onUp = () => {
							cleanupListeners();
							if (!active) return;
							lclState.suppressPinClickUntil = Date.now() + 260;
							const finalOrder = order.map((idx) => itemUris[idx]).filter(Boolean);
							const dest = slotRects[curSlot];
							const scrollDy = (Number(osStage?.scrollTop) || 0) - startScrollTop;
							const finish = () => {
								resetVisuals();
								commitPinnedReorder(finalOrder, draggedUri);
							};
							if (reducedMotion() || dest.width <= 0) {
								finish();
							} else {
								item.classList.add("is-settling");
								item.style.transition = "transform 210ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 210ms ease-out";
								item.style.transform = "translate3d(" + (dest.left - startRect.left) + "px, " + (dest.top - scrollDy - startRect.top) + "px, 0) scale(1)";
								settleTimer = setTimeout(finish, 215);
							}
						};

						window.addEventListener?.("pointermove", onMove);
						window.addEventListener?.("pointerup", onUp);
						window.addEventListener?.("pointercancel", onCancel);
						window.addEventListener?.("keydown", onKeyDown);
					});
				}
			}

			function updateCustomPinOverride(type, canon, shouldPin, info, clearOnly) {
				const custom = readCustomPins();
				let added = custom.added.filter((x) => normPinUri(x?.uri) !== canon);
				let removed = custom.removed.filter((u) => normPinUri(u) !== canon);
				if (!clearOnly) {
					if (shouldPin) {
						added.unshift({
							type,
							uri: canon,
							name: info?.name || (type === "album" ? "Album" : "Playlist"),
							subtitle: type === "album" ? (info?.subtitle || "Album") : "Playlist",
							image: info?.image || "",
						});
					} else {
						removed.push(canon);
					}
				}
				writeCustomPins({ added, removed });
			}

			async function mutateCollectionPin(type, uri, shouldPin, info) {
				const canon = canonicalCollectionUri(uri);
				if (!canon) return { nativeSynced: false, limitHit: false };
				const methods = shouldPin
					? ["pin", "pinItem", "pinItems", "addPin"]
					: ["unpin", "unpinItem", "unpinItems", "removePin"];
				const apis = [Spicetify.Platform?.LibraryAPI, Spicetify.Platform?.RootlistAPI].filter(Boolean);
				let nativeSynced = false;
				let lastErr = null;
				const customOnlySet = new Set((readCustomPins().added || []).map((x) => canonicalCollectionUri(x?.uri)).filter(Boolean));
				const firstOtherNative = shouldPin
					? (lclState.pinned.map((x) => canonicalCollectionUri(x?.uri)).find((u) => u && u !== canon && !customOnlySet.has(u)) || "")
					: "";
				const pinPos = firstOtherNative ? { before: { uri: firstOtherNative } } : { before: "start" };
				lclState.ignoreNativePinUntil = Date.now() + 900;
				for (const api of apis) {
					for (const name of methods) {
						if (typeof api[name] !== "function") continue;
						const attempts = (shouldPin && name === "pin" && api === Spicetify.Platform?.LibraryAPI)
							? [
								() => api[name](canon, pinPos),
								() => api[name](canon),
								() => api[name]({ uri: canon }),
								() => api[name]({ uris: [canon] }),
								() => api[name]([canon]),
							]
							: [
								() => api[name](canon),
								() => api[name]({ uri: canon }),
								() => api[name]({ uris: [canon] }),
								() => api[name]([canon]),
							];
						for (const fn of attempts) {
							try {
								await fn();
								nativeSynced = true;
								break;
							} catch (e) {
								lastErr = e;
							}
						}
						if (nativeSynced) break;
					}
					if (nativeSynced) break;
				}
				if (nativeSynced) {
					updateCustomPinOverride(type, canon, shouldPin, info, true);
					const nextNativeUris = (lclState.pinned || [])
						.map((x) => canonicalCollectionUri(x?.uri))
						.filter((u) => u && !customOnlySet.has(u));
					const nextSig = nextNativeUris.join("|");
					lclState.lastFetchedNativeSig = nextSig;
					writeLastNativePinSig(nextSig);
					return { nativeSynced: true, limitHit: false };
				}
				updateCustomPinOverride(type, canon, shouldPin, info, false);
				const limitHit = /limit|max|four|4/i.test(String(lastErr?.message || lastErr || ""));
				return { nativeSynced: false, limitHit };
			}

			async function toggleCollectionPin(type, uri, info, forceState) {
				const canon = canonicalCollectionUri(uri);
				if (!canon || (type !== "album" && type !== "playlist")) return false;
				const nextPin = typeof forceState === "boolean" ? forceState : !isCollectionPinnedLocal(canon);
				if (nextPin && !isCollectionSavedLocal(type, canon)) {
					applyCollectionSavedOptimistic(type, canon, true, info);
					syncDetailCollectionButtons(canon, { saved: true });
					mutateCollectionLibrary(type, canon, true).catch(() => {});
				}
				applyCollectionPinnedOptimistic(type, canon, nextPin, info);
				const res = await mutateCollectionPin(type, canon, nextPin, info);
				if (res.nativeSynced) {
					setTimeout(() => {
						safe(() => {
							loadLclPinned(true).then(() => {
								safe(renderHomeShelves);
								if (lclState.view === "library") safe(renderFullLibraryView);
							}).catch(() => {});
						});
					}, 450);
				} else if (res.limitHit && nextPin) {
					safe(() => Spicetify.showNotification?.("Pinned in GlassCanvasLauncher (Spotify 4-pin limit reached)", false));
				}
				return nextPin;
			}

			async function mutateCollectionLibrary(type, uri, shouldSave) {
				const canon = canonicalCollectionUri(uri);
				if (!canon) throw new Error("Invalid collection URI");
				const id = canon.split(":")[2] || "";
				const libApi = Spicetify.Platform?.LibraryAPI;
				const rootApi = Spicetify.Platform?.RootlistAPI;
				let succeeded = false;
				let lastErr = null;

				if (type === "album") {
					if (shouldSave && typeof libApi?.add === "function") {
						try { await libApi.add({ uris: [canon] }); succeeded = true; } catch (e) { lastErr = e; }
					} else if (!shouldSave && typeof libApi?.remove === "function") {
						try { await libApi.remove({ uris: [canon] }); succeeded = true; } catch (e) { lastErr = e; }
					}
					if (!succeeded && id && Spicetify.CosmosAsync) {
						const url = "https://api.spotify.com/v1/me/albums?ids=" + encodeURIComponent(id);
						try {
							if (shouldSave && typeof Spicetify.CosmosAsync.put === "function") { await Spicetify.CosmosAsync.put(url); succeeded = true; }
							else if (!shouldSave && typeof Spicetify.CosmosAsync.del === "function") { await Spicetify.CosmosAsync.del(url); succeeded = true; }
						} catch (e) { lastErr = e; }
					}
				} else if (type === "playlist") {
					if (shouldSave && typeof libApi?.add === "function") {
						try {
							await libApi.add({ uris: [canon] });
							let verified = await tryApiContains(rootApi, canon);
							if (verified === null) verified = await tryApiContains(libApi, canon);
							if (verified !== !shouldSave) succeeded = true;
						} catch (e) { lastErr = e; }
					} else if (!shouldSave && typeof libApi?.remove === "function") {
						try {
							await libApi.remove({ uris: [canon] });
							let verified = await tryApiContains(rootApi, canon);
							if (verified === null) verified = await tryApiContains(libApi, canon);
							if (verified !== !shouldSave) succeeded = true;
						} catch (e) { lastErr = e; }
					}
					if (!succeeded && rootApi) {
						const rootAttempts = shouldSave
							? [
								() => rootApi.add?.([canon], { before: "start" }),
								() => rootApi.add?.({ uris: [canon] }),
								() => rootApi.add?.(canon),
							]
							: [
								() => rootApi.remove?.([{ uri: canon }]),
								() => rootApi.remove?.([canon]),
								() => rootApi.remove?.({ uris: [canon] }),
							];
						for (const fn of rootAttempts) {
							const hasFn = shouldSave ? typeof rootApi.add === "function" : typeof rootApi.remove === "function";
							if (!hasFn) break;
							try {
								await fn();
								succeeded = true;
								break;
							} catch (e) { lastErr = e; }
						}
					}
					if (!succeeded && id && Spicetify.CosmosAsync) {
						const url = "https://api.spotify.com/v1/playlists/" + encodeURIComponent(id) + "/followers";
						try {
							if (shouldSave && typeof Spicetify.CosmosAsync.put === "function") { await Spicetify.CosmosAsync.put(url, { public: false }); succeeded = true; }
							else if (!shouldSave && typeof Spicetify.CosmosAsync.del === "function") { await Spicetify.CosmosAsync.del(url); succeeded = true; }
						} catch (e) { lastErr = e; }
					}
				}

				if (!succeeded) throw (lastErr || new Error("No library mutation method succeeded"));
			}

			async function renderDetailView(payload) {
				pauseMotionCoverVideo(detailView.querySelector?.(".lcl-motion-cover"), true);
				detailView.textContent = "";
				const header = document.createElement("section");
				header.className = "lcl-detail-hero";
				const artBox = document.createElement("div");
				artBox.className = "lcl-detail-art-box";
				const art = document.createElement("img");
				art.className = "lcl-detail-art";
				art.alt = "";
				if (payload.image) art.src = payload.image;
				artBox.appendChild(art);
				if (payload.type === "album") artBox.appendChild(createMotionCoverVideo());
				const meta = document.createElement("div");
				meta.className = "lcl-detail-meta";
				const kind = document.createElement("span");
				kind.className = "lcl-detail-kind";
				kind.textContent = payload.type === "album" ? "Album" : "Playlist";
				const title = document.createElement("h1");
				title.className = "lcl-detail-title";
				title.textContent = payload.name || "Collection";
				const sub = document.createElement("p");
				sub.className = "lcl-page-sub";
				sub.textContent = payload.subtitle || "Loading…";
				const acts = document.createElement("div");
				acts.className = "lcl-detail-acts";
				const playBtn = document.createElement("button");
				playBtn.type = "button";
				playBtn.className = "lcl-btn-primary lcl-detail-play-btn";
				playBtn.dataset.contextUri = payload.uri || "";
				playBtn.innerHTML = `${LCL_ICONS.play}<span>Play</span>`;
				playBtn.addEventListener("click", () => {
					toggleOrPlayCollection(payload.uri);
				});
				const shufBtn = document.createElement("button");
				shufBtn.type = "button";
				shufBtn.className = "lcl-tonal-btn";
				shufBtn.textContent = "Shuffle";
				shufBtn.addEventListener("click", () => { safe(() => Spicetify.Player.setShuffle(true)); if (payload.uri) safe(() => Spicetify.Player.playUri(payload.uri)); });
				const natBtn = document.createElement("button");
				natBtn.type = "button";
				natBtn.className = "lcl-link-btn";
				natBtn.textContent = "Open in Spotify";
				natBtn.addEventListener("click", () => { setPortal(true); Spicetify.Platform?.History?.push?.(uriToPath(payload.uri)); });
				if (payload.uri && (payload.type === "album" || payload.type === "playlist")) {
					const saveCanon = canonicalCollectionUri(payload.uri);
					const saveType = payload.type;
					const saveBtn = document.createElement("button");
					saveBtn.type = "button";
					saveBtn.className = "lcl-detail-save-btn";
					saveBtn.dataset.collectionUri = saveCanon;
					saveBtn.dataset.collectionType = saveType;
					let detailSaved = isCollectionSavedLocal(saveType, saveCanon);
					let detailSaveBusy = false;
					let detailSaveUserToggled = false;
					const syncDetailSaveBtn = () => {
						const label = detailSaved ? "Remove" : "Save";
						saveBtn.classList.toggle("is-saved", detailSaved);
						saveBtn.classList.toggle("is-unsaved", !detailSaved);
						saveBtn.textContent = label;
						saveBtn.setAttribute("aria-label", label);
						saveBtn.setAttribute("aria-pressed", String(detailSaved));
						saveBtn.title = detailSaved ? "Remove from library" : "Save to library";
					};
					syncDetailSaveBtn();
					const getCurDetailInfo = () => ({
						name: title.textContent || payload.name || (saveType === "album" ? "Album" : "Playlist"),
						subtitle: (Array.isArray(albumArtists) && albumArtists.length)
							? albumArtists.map((a) => a.name).filter(Boolean).join(", ")
							: (payload.subtitle || (saveType === "album" ? "Album" : "Playlist")),
						image: art.src || payload.image || "",
					});
					saveBtn.addEventListener("click", async () => {
						if (detailSaveBusy) return;
						detailSaveBusy = true;
						detailSaveUserToggled = true;
						saveBtn.disabled = true;
						const prevSaved = detailSaved;
						const nextSaved = !prevSaved;
						const prevAlbums = lclState.albums.slice();
						const prevPlaylists = lclState.playlists.slice();
						const prevPinned = lclState.pinned.slice();
						const info = getCurDetailInfo();
						detailSaved = nextSaved;
						syncDetailSaveBtn();
						applyCollectionSavedOptimistic(saveType, saveCanon, nextSaved, info);
						try {
							await mutateCollectionLibrary(saveType, saveCanon, nextSaved);
							setTimeout(() => {
								safe(() => {
									const p = saveType === "album" ? loadLclAlbums(true) : loadLclPlaylists(true);
									p.then(() => loadLclPinned(true)).then(() => { safe(renderHomePinned); safe(requestHomeShelvesRender); safe(requestLibraryRender); }).catch(() => {});
								});
							}, 450);
						} catch {
							detailSaved = prevSaved;
							lclState.albums = prevAlbums;
							lclState.playlists = prevPlaylists;
							lclState.pinned = prevPinned;
							syncDetailSaveBtn();
							safe(renderHomePinned);
							safe(requestHomeShelvesRender);
							safe(requestLibraryRender);
							safe(() => Spicetify.showNotification?.("Couldn't update library", true));
						} finally {
							detailSaveBusy = false;
							saveBtn.disabled = false;
						}
					});
					acts.append(playBtn, shufBtn, saveBtn, natBtn);
					fetchCollectionSavedState(saveType, saveCanon).then((isSaved) => {
						if (lclState.detailPayload !== payload || detailSaveUserToggled) return;
						detailSaved = Boolean(isSaved);
						syncDetailSaveBtn();
					}).catch(() => {});
				} else {
					acts.append(playBtn, shufBtn, natBtn);
				}
				meta.append(kind, title, sub, acts);
				header.append(artBox, meta);

				const list = document.createElement("div");
				list.className = "lcl-tracklist";
				const loading = document.createElement("div");
				loading.className = "lcl-empty-state";
				loading.textContent = "Loading tracks…";
				list.appendChild(loading);
				detailView.append(header, list);
				syncCollectionPlayButtons();
				safe(syncActiveMotionCovers);

				const decodeLocalTrackUri = (rawUri) => {
					const raw = String(rawUri || "");
					if (!raw.startsWith("spotify:local:")) return { title: "", artist: "", durationMs: 0 };
					const parts = raw.split(":");
					const dec = (s) => {
						if (!s) return "";
						const norm = String(s).replace(/\+/g, " ");
						try { return decodeURIComponent(norm).trim(); } catch { return norm.trim(); }
					};
					const durSec = Number(parts[5]);
					return {
						artist: dec(parts[2]),
						title: dec(parts[4]),
						durationMs: Number.isFinite(durSec) && durSec > 0 ? Math.round(durSec * 1000) : 0,
					};
				};
				const trackIdToHex = (id) => {
					const raw = String(id || "").trim();
					if (!/^[0-9A-Za-z]{22}$/.test(raw)) return null;
					const fromUri = safe(() => Spicetify.URI?.idToHex?.(raw));
					if (fromUri && /^[0-9a-f]{32}$/i.test(fromUri)) return fromUri.toLowerCase();
					if (typeof base62ToHex === "function") {
						const h = safe(() => base62ToHex(raw));
						if (h && /^[0-9a-f]{32}$/i.test(h)) return h.toLowerCase();
					}
					try {
						const alpha = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
						let value = 0n;
						for (let i = 0; i < raw.length; i++) {
							const digit = alpha.indexOf(raw[i]);
							if (digit === -1) return null;
							value = value * 62n + BigInt(digit);
						}
						return value.toString(16).padStart(32, "0");
					} catch {
						return null;
					}
				};
				const fetchSpclientJson = async (url) => {
					if (typeof getSpotifyAccessToken === "function" && typeof fetch === "function") {
						try {
							const token = await getSpotifyAccessToken();
							if (token) {
								const headers = { Accept: "application/json", Authorization: "Bearer " + token };
								if (Spicetify.Platform?.version) headers["Spotify-App-Version"] = Spicetify.Platform.version;
								if (Spicetify.Platform?.PlatformData?.app_platform) headers["App-Platform"] = Spicetify.Platform.PlatformData.app_platform;
								const res = await fetch(url, { headers });
								if (res && res.ok) return await res.json();
							}
						} catch {}
					}
					if (Spicetify.CosmosAsync?.get) {
						try { return await Spicetify.CosmosAsync.get(url); } catch {}
					}
					return null;
				};
				const cleanTrackTitle = (v) => {
					const s = String(v || "").trim();
					if (!s || /^(unavailable(\s+track)?|unknown\s+track)$/i.test(s)) return "";
					return s;
				};
				const rawTrackName = (t) => {
					if (!t || typeof t !== "object") return "";
					const candidates = [
						t.name, t.title, t.metadata?.title, t.metadata?.name,
						t.track?.name, t.track?.title, t.item?.name, t.item?.title,
						t.itemV2?.data?.name, t.data?.name, t.originalTitle,
						t.localTrack?.name, t.linkedFrom?.name,
					];
					for (const c of candidates) {
						const cleaned = cleanTrackTitle(c);
						if (cleaned) return cleaned;
					}
					const localTitle = decodeLocalTrackUri(t.uri || t.track?.uri || t.item?.uri).title;
					return cleanTrackTitle(localTitle);
				};
				const isRawTrackUnavailable = (t) => {
					if (!t || typeof t !== "object") return true;
					if (t.__typename === "RestrictedContent" || t.__typename === "NotFound") return true;
					if (t.playability?.playable === false) return true;
					if (t.isPlayable === false || t.is_playable === false || t.playable === false) return true;
					if (t.isLocal === true && t.isLocallyPlayable === false && t.isPlayable !== true) return true;
					if (Boolean(t.restrictions?.reason)) return true;
					if (Array.isArray(t.available_markets) && t.available_markets.length === 0 && t.is_playable !== true && t.playable !== true) return true;
					if (!rawTrackName(t)) return true;
					return false;
				};
				let tracks = [];
				let unavailableTracks = [];
				let restPlaylistFetched = false;
				let restAlbumFetched = false;
				const ingestRawTrack = (raw, mapped) => {
					const name = rawTrackName(raw);
					const trackUri = mapped?.uri || raw?.uri || raw?.track?.uri || raw?.item?.uri || "";
					if (isRawTrackUnavailable(raw)) {
						const localMeta = decodeLocalTrackUri(trackUri);
						unavailableTracks.push({
							uri: trackUri,
							title: name || cleanTrackTitle(localMeta.title) || "",
							artist: mapped?.artist || localMeta.artist || "",
							durationMs: mapped?.durationMs || localMeta.durationMs || 0,
							rawIndex: typeof mapped?.rawIndex === "number" ? mapped.rawIndex : -1,
							discNumber: Number(mapped?.discNumber || raw?.discNumber || raw?.disc_number || 0) || 0,
							trackNumber: Number(mapped?.trackNumber || raw?.trackNumber || raw?.track_number || 0) || 0,
							gidHex: "",
						});
						return;
					}
					if (!mapped?.uri || !name) return;
					tracks.push({ ...mapped, title: name });
				};
				const applyResolvedMeta = (ut, resolvedTitle, resolvedArtist, resolvedDuration) => {
					const cleaned = cleanTrackTitle(resolvedTitle);
					if (!cleaned) return false;
					ut.title = cleaned;
					if (!ut.artist && resolvedArtist) ut.artist = String(resolvedArtist).trim();
					if (!ut.durationMs && Number(resolvedDuration) > 0) ut.durationMs = Number(resolvedDuration);
					if (ut.uri && lclState.trackMetaCache) {
						setCappedMap(lclState.trackMetaCache, ut.uri, {
							title: ut.title,
							artist: ut.artist || "",
							durationMs: ut.durationMs || 0,
						}, 500);
					}
					return true;
				};
				const runPool = async (items, limit, fn) => {
					let cursor = 0;
					const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
						while (cursor < items.length) {
							const idx = cursor++;
							await fn(items[idx], idx);
						}
					});
					await Promise.all(workers);
				};
				const resolveUnavailableTracks = async (uri, id) => {
					if (!unavailableTracks.some((ut) => !ut.title)) return;
					// Tier 0: LRU trackMetaCache (0 ms)
					if (lclState.trackMetaCache) {
						for (const ut of unavailableTracks) {
							if (ut.title || !ut.uri) continue;
							const cached = lclState.trackMetaCache.get(ut.uri);
							if (cached?.title) applyResolvedMeta(ut, cached.title, cached.artist, cached.durationMs);
						}
					}
					// Tier 1: Batched GraphQL decorateContextTracks (chunks of 50)
					if (unavailableTracks.some((ut) => !ut.title) && Spicetify.GraphQL?.Request) {
						const DEC_DEF = Spicetify.GraphQL?.Definitions?.decorateContextTracks || {
							name: "decorateContextTracks",
							operation: "query",
							sha256Hash: "383de00240775c39a6afe0b1055dc562b2a3930894201f9762f3fc32a74971c7",
							value: null,
						};
						const needUris = [];
						for (const ut of unavailableTracks) {
							if (!ut.title && String(ut.uri || "").startsWith("spotify:track:") && !needUris.includes(ut.uri)) {
								needUris.push(ut.uri);
							}
						}
						for (let i = 0; i < needUris.length; i += 50) {
							const chunk = needUris.slice(i, i + 50);
							try {
								const decRes = await Spicetify.GraphQL.Request(DEC_DEF, { uris: chunk });
								const list = decRes?.data?.tracks || decRes?.tracks || [];
								const byUri = new Map();
								for (const mt of list) {
									if (!mt?.uri) continue;
									const nm = cleanTrackTitle(mt.name);
									if (nm) byUri.set(mt.uri, mt);
								}
								for (const ut of unavailableTracks) {
									if (ut.title || !byUri.has(ut.uri)) continue;
									const mt = byUri.get(ut.uri);
									const artStr = Array.isArray(mt.artists?.items)
										? mt.artists.items.map((a) => a?.profile?.name || a?.name).filter(Boolean).join(", ")
										: (Array.isArray(mt.artists) ? mt.artists.map((a) => a?.name).filter(Boolean).join(", ") : "");
									applyResolvedMeta(ut, mt.name, artStr, mt.duration?.totalMilliseconds || mt.duration_ms || 0);
								}
							} catch {}
						}
					}
					// Tier 2: Fixed Web API v1/tracks?ids= (real commas, chunks of 50)
					if (unavailableTracks.some((ut) => !ut.title) && Spicetify.CosmosAsync?.get) {
						const missingIds = [];
						for (const ut of unavailableTracks) {
							if (!ut.title && String(ut.uri || "").startsWith("spotify:track:")) {
								const tid = String(ut.uri).split(":")[2];
								if (tid && !missingIds.includes(tid)) missingIds.push(tid);
							}
						}
						for (let i = 0; i < missingIds.length; i += 50) {
							const chunk = missingIds.slice(i, i + 50);
							try {
								const metaRes = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/tracks?ids=" + chunk.map(encodeURIComponent).join(","));
								const byUri = new Map();
								for (const mt of (metaRes?.tracks || [])) {
									if (mt?.uri && cleanTrackTitle(mt.name)) byUri.set(mt.uri, mt);
								}
								for (const ut of unavailableTracks) {
									if (ut.title || !byUri.has(ut.uri)) continue;
									const mt = byUri.get(ut.uri);
									const artStr = Array.isArray(mt.artists) ? mt.artists.map((a) => a?.name).filter(Boolean).join(", ") : "";
									applyResolvedMeta(ut, mt.name, artStr, mt.duration_ms || 0);
								}
							} catch {}
						}
					}
					// Tier 3: Album / Playlist catalog cross-check (recovers RestrictedContent even with no URI)
					if (unavailableTracks.some((ut) => !ut.title)) {
						if (payload.type === "album" && id) {
							if (!restAlbumFetched && Spicetify.CosmosAsync?.get) {
								restAlbumFetched = true;
								try {
									const alRes = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/albums/" + encodeURIComponent(id));
									const alItems = Array.isArray(alRes?.tracks?.items) ? alRes.tracks.items : [];
									const byUri = new Map();
									const byPos = new Map();
									for (let i = 0; i < alItems.length; i++) {
										const t = alItems[i];
										if (!t) continue;
										if (t.uri) byUri.set(t.uri, t);
										const dn = Number(t.disc_number || 1) || 1;
										const tn = Number(t.track_number || 0) || 0;
										if (tn > 0) byPos.set(dn + ":" + tn, t);
									}
									for (const ut of unavailableTracks) {
										if (ut.title) continue;
										let match = (ut.uri && byUri.get(ut.uri)) || null;
										if (!match && ut.trackNumber > 0) {
											match = byPos.get((ut.discNumber || 1) + ":" + ut.trackNumber) || null;
										}
										if (!match && ut.rawIndex >= 0 && ut.rawIndex < alItems.length) {
											match = alItems[ut.rawIndex] || null;
										}
										if (!match) continue;
										if (!ut.uri && match.uri) ut.uri = match.uri;
										const artStr = Array.isArray(match.artists) ? match.artists.map((a) => a?.name).filter(Boolean).join(", ") : "";
										applyResolvedMeta(ut, match.name, artStr, match.duration_ms || 0);
									}
								} catch {}
							}
							if (unavailableTracks.some((ut) => !ut.title)) {
								const albumGid = trackIdToHex(id);
								if (albumGid) {
									const alMeta = await fetchSpclientJson("https://spclient.wg.spotify.com/metadata/4/album/" + albumGid);
									const flat = [];
									let flatIdx = 0;
									for (const disc of (Array.isArray(alMeta?.disc) ? alMeta.disc : [])) {
										const discNum = Number(disc?.number || 1) || 1;
										const discTracks = Array.isArray(disc?.track) ? disc.track : [];
										for (let ti = 0; ti < discTracks.length; ti++) {
											const t = discTracks[ti];
											if (!t) continue;
											const trackNum = Number(t.number || (ti + 1)) || (ti + 1);
											const artStr = Array.isArray(t.artist) ? t.artist.map((a) => a?.name).filter(Boolean).join(", ") : "";
											const gid = typeof t.gid === "string" && /^[0-9a-f]{32}$/i.test(t.gid) ? t.gid.toLowerCase() : "";
											flat.push({ discNum, trackNum, idx: flatIdx++, gid, uri: t.uri || "", name: t.name || "", artist: artStr, duration: t.duration || 0 });
										}
									}
									if (flat.length) {
										const byUri = new Map();
										const byPos = new Map();
										for (const ft of flat) {
											if (ft.uri) byUri.set(ft.uri, ft);
											byPos.set(ft.discNum + ":" + ft.trackNum, ft);
										}
										for (const ut of unavailableTracks) {
											if (ut.title) continue;
											let match = (ut.uri && byUri.get(ut.uri)) || null;
											if (!match && ut.trackNumber > 0) {
												match = byPos.get((ut.discNumber || 1) + ":" + ut.trackNumber) || null;
											}
											if (!match && ut.rawIndex >= 0 && ut.rawIndex < flat.length) {
												match = flat[ut.rawIndex] || null;
											}
											if (!match) continue;
											if (!ut.gidHex && match.gid) ut.gidHex = match.gid;
											if (!ut.uri && match.uri) ut.uri = match.uri;
											applyResolvedMeta(ut, match.name, match.artist, match.duration);
										}
									}
								}
							}
						} else if (payload.type === "playlist" && id && !restPlaylistFetched && Spicetify.CosmosAsync?.get) {
							restPlaylistFetched = true;
							try {
								const pageOffsets = [];
								for (const ut of unavailableTracks) {
									if (ut.title) continue;
									const po = ut.rawIndex >= 0 ? Math.floor(ut.rawIndex / 100) * 100 : 0;
									if (!pageOffsets.includes(po)) pageOffsets.push(po);
									if (pageOffsets.length >= 5) break;
								}
								for (const pageOffset of pageOffsets) {
									const plRest = await Spicetify.CosmosAsync.get("https://api.spotify.com/v1/playlists/" + encodeURIComponent(id) + "/tracks?limit=100&offset=" + pageOffset);
									const plItems = Array.isArray(plRest?.items) ? plRest.items : [];
									const byUri = new Map();
									for (let i = 0; i < plItems.length; i++) {
										const t = plItems[i]?.track;
										if (t?.uri) byUri.set(t.uri, t);
									}
									for (const ut of unavailableTracks) {
										if (ut.title) continue;
										let match = (ut.uri && byUri.get(ut.uri)) || null;
										const localIdx = ut.rawIndex - pageOffset;
										if (!match && ut.rawIndex >= 0 && localIdx >= 0 && localIdx < plItems.length) {
											match = plItems[localIdx]?.track || null;
										}
										if (!match) continue;
										if (!ut.uri && match.uri) ut.uri = match.uri;
										const artStr = Array.isArray(match.artists) ? match.artists.map((a) => a?.name).filter(Boolean).join(", ") : "";
										applyResolvedMeta(ut, match.name, artStr, match.duration_ms || 0);
									}
								}
							} catch {}
						}
					}
					// Tier 4: Internal Spotify spclient metadata/4/track/<gid> (no market filter)
					const tier4Targets = unavailableTracks
						.filter((ut) => !ut.title && (ut.gidHex || String(ut.uri || "").startsWith("spotify:track:")))
						.slice(0, 30);
					if (tier4Targets.length) {
						await runPool(tier4Targets, 6, async (ut) => {
							if (ut.title) return;
							const gid = ut.gidHex || trackIdToHex(String(ut.uri).split(":")[2]);
							if (!gid) return;
							let meta = await fetchSpclientJson("https://spclient.wg.spotify.com/metadata/4/track/" + gid);
							if (!cleanTrackTitle(meta?.name)) {
								meta = await fetchSpclientJson("https://spclient.wg.spotify.com/metadata/4/track/" + gid + "?market=from_token");
							}
							if (!meta) return;
							const artStr = Array.isArray(meta.artist) ? meta.artist.map((a) => a?.name).filter(Boolean).join(", ") : "";
							applyResolvedMeta(ut, meta.name, artStr, meta.duration || 0);
						});
					}
					// Tier 5: Single-item GraphQL fallback (getTrackName / getTrack / getEpisodeName)
					const tier5Targets = unavailableTracks
						.filter((ut) => !ut.title && (String(ut.uri || "").startsWith("spotify:track:") || String(ut.uri || "").startsWith("spotify:episode:")))
						.slice(0, 20);
					if (tier5Targets.length && Spicetify.GraphQL?.Request) {
						const TRACK_NAME_DEF = Spicetify.GraphQL?.Definitions?.getTrackName || { name: "getTrackName", operation: "query", sha256Hash: "3dee761788854e8dd9239e13ce0d712da031fb8c2036f096a1c765062b410660", value: null };
						const GET_TRACK_DEF = Spicetify.GraphQL?.Definitions?.getTrack || { name: "getTrack", operation: "query", sha256Hash: "e7b1bf4e95cb3d733d48b442f93006e9712fd504e8b88d7a82e6e3bac9306a6b", value: null };
						const EPISODE_NAME_DEF = Spicetify.GraphQL?.Definitions?.getEpisodeName || { name: "getEpisodeName", operation: "query", sha256Hash: "508f9db2e7dc340c338950dc67a6045ee1406703646f23b760986fa689c239b1", value: null };
						await runPool(tier5Targets, 6, async (ut) => {
							if (ut.title) return;
							const u = String(ut.uri || "");
							try {
								if (u.startsWith("spotify:episode:")) {
									const epRes = await Spicetify.GraphQL.Request(EPISODE_NAME_DEF, { uri: u });
									const epName = epRes?.data?.episodeUnionV2?.name || epRes?.data?.episodeUnion?.name || "";
									applyResolvedMeta(ut, epName, "", 0);
								} else if (u.startsWith("spotify:track:")) {
									const tnRes = await Spicetify.GraphQL.Request(TRACK_NAME_DEF, { uri: u });
									const tu = tnRes?.data?.trackUnion;
									if (!applyResolvedMeta(ut, tu?.name || "", "", 0)) {
										const gtRes = await Spicetify.GraphQL.Request(GET_TRACK_DEF, { uri: u });
										const gtu = gtRes?.data?.trackUnion;
										const artStr = Array.isArray(gtu?.artists?.items) ? gtu.artists.items.map((a) => a?.profile?.name || a?.name).filter(Boolean).join(", ") : "";
										applyResolvedMeta(ut, gtu?.name || "", artStr, gtu?.duration?.totalMilliseconds || 0);
									}
								}
							} catch {}
						});
					}
				};
				let albumArtists = [];
				try {
					const uri = payload.uri || "";
					const entityId = uri.split(":")[2] || "";
					if (payload.type === "playlist" && uri.startsWith("spotify:playlist:")) {
						const plFetch = await fetchAllPlaylistItems(uri, { maxItems: 10000 });
						restPlaylistFetched = plFetch.source === "rest";
						const plItems = plFetch.items || [];
						for (let i = 0; i < plItems.length; i++) {
							const t = plItems[i];
							if (!t) continue;
							ingestRawTrack(t, {
								uri: t.uri || "",
								uid: t.uid || "",
								artist: t.artists?.map((a) => a.name).join(", ") || "",
								artists: extractTrackArtists(t),
								albumUri: t.album?.uri || "",
								albumName: t.album?.name || "",
								image: pickBestImage(t.album?.images, 160),
								durationMs: t.duration?.milliseconds || t.duration_ms || 0,
								rawIndex: i,
								discNumber: t.discNumber || t.disc_number || 0,
								trackNumber: t.trackNumber || t.track_number || 0,
							});
						}
					} else if (payload.type === "album" && uri.startsWith("spotify:album:")) {
						const GET_ALBUM_DEF = Spicetify.GraphQL?.Definitions?.getAlbum || { name: "getAlbum", operation: "query", sha256Hash: "0b6ce3511e1b02e4a40fa95440f992acbe85080eb308af9194322d708fc1914f", value: null };
						if (Spicetify.GraphQL?.Request) {
							try {
								let alOffset = 0;
								let gqlCover = "";
								while (alOffset < 1000) {
									const gql = await Spicetify.GraphQL.Request(GET_ALBUM_DEF, { uri, locale: "", offset: alOffset, limit: 100 });
									const al = gql?.data?.albumUnion;
									if (alOffset === 0) {
										if (al?.name && (!payload.name || payload.name === "Album")) title.textContent = al.name;
										albumArtists = extractTrackArtists(al);
										gqlCover = pickBestImage(al?.coverArt?.sources, 300);
										if (gqlCover && !art.src) art.src = gqlCover;
									}
									const gqlItems = al?.tracksV2?.items || al?.tracks?.items || [];
									if (!gqlItems.length) break;
									for (let i = 0; i < gqlItems.length; i++) {
										const item = gqlItems[i];
										const t = item?.track || item;
										if (!t) continue;
										const tArtists = extractTrackArtists(t);
										ingestRawTrack(t, {
											uri: t.uri || "",
											artist: tArtists.map((a) => a.name).join(", ") || albumArtists.map((a) => a.name).join(", "),
											artists: tArtists.length ? tArtists : albumArtists,
											image: payload.image || gqlCover || "",
											durationMs: t.duration?.totalMilliseconds || t.duration_ms || 0,
											rawIndex: alOffset + i,
											discNumber: t.discNumber || t.disc_number || 0,
											trackNumber: t.trackNumber || t.track_number || 0,
										});
									}
									const totalCount = Number(al?.tracksV2?.totalCount || al?.tracks?.totalCount || 0);
									alOffset += gqlItems.length;
									if (totalCount > 0 && alOffset >= totalCount) break;
									if (totalCount === 0 || gqlItems.length < 100) break;
								}
							} catch {}
						}
						if (tracks.length === 0 && unavailableTracks.length === 0 && Spicetify.CosmosAsync?.get) {
							restAlbumFetched = true;
							const res = await Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/albums/${encodeURIComponent(entityId)}`);
							if (res?.name && (!payload.name || payload.name === "Album")) title.textContent = res.name;
							if (!albumArtists.length) albumArtists = extractTrackArtists(res);
							const cover = pickBestImage(res?.images, 300);
							if (cover && !art.src) art.src = cover;
							const alItems = res?.tracks?.items || [];
							for (let i = 0; i < alItems.length; i++) {
								const t = alItems[i];
								if (!t) continue;
								const tArtists = extractTrackArtists(t);
								ingestRawTrack(t, {
									uri: t.uri || "",
									artist: tArtists.map((a) => a.name).join(", ") || albumArtists.map((a) => a.name).join(", "),
									artists: tArtists.length ? tArtists : albumArtists,
									image: payload.image || cover || "",
									durationMs: t.duration_ms || 0,
									rawIndex: i,
									discNumber: t.disc_number || 0,
									trackNumber: t.track_number || 0,
								});
							}
						}
					}
					if (unavailableTracks.length) {
						await resolveUnavailableTracks(uri, entityId);
					}
				} catch {}
				if (lclState.detailPayload !== payload) return;
				list.textContent = "";
				const trackCountBase = tracks.length + " track" + (tracks.length === 1 ? "" : "s");
				const trackCountText = unavailableTracks.length ? trackCountBase + " · " + unavailableTracks.length + " unavailable" : trackCountBase;
				if (payload.type === "album" && albumArtists.length) {
					renderArtistLinks(sub, albumArtists, { stopProp: true, suffixText: trackCountText });
				} else {
					sub.textContent = trackCountText;
				}
				if (!tracks.length && !unavailableTracks.length) {
					const em = document.createElement("div");
					em.className = "lcl-empty-state";
					em.textContent = "Couldn't load tracks here. Tap Open in Spotify above.";
					list.appendChild(em);
					return;
				}
				if (tracks.length) {
					list.hidden = false;
					const CHUNK = 120;
					let scrolledHighlight = false;
					const mountRange = (start, end) => {
						const frag = document.createDocumentFragment();
						for (let i = start; i < end; i++) {
							const tr = tracks[i];
							frag.appendChild(makeTrackRow({
								...tr,
								idx: i + 1,
								contextUri: payload.uri,
								highlighted: Boolean(payload.highlightTrackUri && tr.uri === payload.highlightTrackUri),
							}));
						}
						list.appendChild(frag);
						if (!scrolledHighlight && payload.highlightTrackUri) {
							const hlRow = list.querySelector(".lcl-track-row.is-highlighted");
							if (hlRow) {
								scrolledHighlight = true;
								requestAnimationFrame(() => safe(() => hlRow.scrollIntoView?.({ behavior: "smooth", block: "center" })));
							}
						}
					};
					const firstEnd = Math.min(tracks.length, CHUNK);
					mountRange(0, firstEnd);
					if (firstEnd < tracks.length) {
						let cursor = firstEnd;
						const pump = () => {
							if (lclState.detailPayload !== payload) return;
							const nextEnd = Math.min(tracks.length, cursor + CHUNK);
							mountRange(cursor, nextEnd);
							cursor = nextEnd;
							if (cursor < tracks.length) requestAnimationFrame(pump);
						};
						requestAnimationFrame(pump);
					}
				} else {
					list.hidden = true;
				}
				if (unavailableTracks.length) {
					const unavailSec = document.createElement("section");
					unavailSec.className = "lcl-unavailable-section";
					const unavailHead = document.createElement("div");
					unavailHead.className = "lcl-unavailable-head";
					const unavailTitle = document.createElement("h3");
					unavailTitle.className = "lcl-unavailable-title";
					unavailTitle.textContent = "Unavailable Tracks";
					const unavailCount = document.createElement("span");
					unavailCount.className = "lcl-unavailable-count";
					unavailCount.textContent = String(unavailableTracks.length);
					unavailHead.append(unavailTitle, unavailCount);
					const unavailList = document.createElement("div");
					unavailList.className = "lcl-unavailable-list";
					for (const ut of unavailableTracks) {
						const uRow = document.createElement("div");
						uRow.className = "lcl-unavailable-row";
						if (ut.uri) uRow.dataset.trackUri = ut.uri;
						const uInfo = document.createElement("div");
						uInfo.className = "lcl-unavailable-info";
						const uName = document.createElement("span");
						uName.className = "lcl-unavailable-name";
						uName.textContent = ut.title || (ut.trackNumber > 0 ? "Track " + ut.trackNumber + " (Unavailable)" : "Unavailable track");
						uName.title = uName.textContent;
						uInfo.appendChild(uName);
						if (ut.artist) {
							const uArt = document.createElement("span");
							uArt.className = "lcl-unavailable-artist";
							uArt.textContent = ut.artist;
							uInfo.appendChild(uArt);
						}
						const uMeta = document.createElement("div");
						uMeta.className = "lcl-unavailable-meta";
						if (ut.durationMs > 0) {
							const uDur = document.createElement("span");
							uDur.className = "lcl-unavailable-dur";
							uDur.textContent = formatMs(ut.durationMs);
							uMeta.appendChild(uDur);
						}
						const uBadge = document.createElement("span");
						uBadge.className = "lcl-unavailable-badge";
						uBadge.textContent = "Unavailable";
						uMeta.appendChild(uBadge);
						uRow.append(uInfo, uMeta);
						unavailList.appendChild(uRow);
					}
					unavailSec.append(unavailHead, unavailList);
					detailView.appendChild(unavailSec);
				}
			}

			// ---------------- VIEW 5: BESPOKE ARTIST PAGE (Apple Music Editorial × Spotify Stats) ----------------
			const QUERY_ARTIST_OVERVIEW_DEF = {
				name: "queryArtistOverview",
				operation: "query",
				sha256Hash: "eafb1620d783ece118e72fbfede2b0064483e029d3c1aafafa1c2de0e25a89e7",
				value: null,
			};

			const artistView = document.createElement("div");
			artistView.id = "lcl-artist-view";
			artistView.className = "lcl-view lcl-artist-view";
			artistView.hidden = true;

			function ensureArtistEditorialFonts() {
				try {
					if (!document.head || document.getElementById("lcl-editorial-fonts")) return;
					const link = document.createElement("link");
					link.id = "lcl-editorial-fonts";
					link.rel = "stylesheet";
					link.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@700;800&display=swap";
					document.head.appendChild(link);
				} catch {}
			}

			function normalizeArtistKey(name) {
				return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
			}

			async function fetchArtistLogo(artistName) {
				const raw = String(artistName || "").trim();
				const key = normalizeArtistKey(raw);
				if (!key || typeof fetch !== "function") return "";
				if (lclState.artistLogoCache.has(key)) return lclState.artistLogoCache.get(key);
				let logoUrl = "";
				let timer = 0;
				try {
					const ac = typeof AbortController === "function" ? new AbortController() : null;
					if (ac) timer = setTimeout(() => { try { ac.abort(); } catch {} }, 3500);
					const res = await fetch(`https://www.theaudiodb.com/api/v1/json/123/search.php?s=${encodeURIComponent(raw)}`, ac ? { signal: ac.signal } : undefined);
					if (res && res.ok) {
						const j = await res.json();
						const match = (j?.artists || []).find((a) => normalizeArtistKey(a?.strArtist) === key && String(a?.strArtistLogo || "").startsWith("https://"));
						if (match?.strArtistLogo) logoUrl = String(match.strArtistLogo);
					}
				} catch {} finally {
					if (timer) clearTimeout(timer);
				}
				if (lclState.artistLogoCache.size >= 60) lclState.artistLogoCache.delete(lclState.artistLogoCache.keys().next().value);
				lclState.artistLogoCache.set(key, logoUrl);
				return logoUrl;
			}

			function stripBioHtml(raw) {
				if (!raw || typeof raw !== "string") return [];
				const cleaned = raw
					.replace(/<\s*br\s*\/?\s*>/gi, "\n")
					.replace(/<\/\s*(p|div)\s*>/gi, "\n\n")
					.replace(/<[^>]+>/g, "")
					.replace(/&amp;/g, "&")
					.replace(/&quot;/g, '"')
					.replace(/&#39;|&apos;/g, "'")
					.replace(/&lt;/g, "<")
					.replace(/&gt;/g, ">")
					.replace(/&nbsp;/g, " ");
				return cleaned.split(/\n+/).map((s) => s.trim()).filter(Boolean);
			}

			function liftHexForAccent(hex) {
				const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
				if (!m) return "#7dd3fc";
				const h = m[1];
				let r = Number("0x" + h.slice(0, 2));
				let g = Number("0x" + h.slice(2, 4));
				let b = Number("0x" + h.slice(4, 6));
				const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
				if (lum < 0.52) {
					const mix = Math.min(0.62, (0.64 - lum) * 1.15);
					r = Math.round(r + (255 - r) * mix);
					g = Math.round(g + (255 - g) * mix);
					b = Math.round(b + (255 - b) * mix);
				}
				return "#" + [r, g, b].map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0")).join("");
			}

			function pickArtistIdentity(name, genres, rawHex) {
				const palette = ["#c2410c", "#1d4ed8", "#7c3aed", "#0f766e", "#be123c", "#b45309", "#0369a1", "#4338ca"];
				const str = String(name || "Artist");
				let hash = 0;
				for (let i = 0; i < str.length; i++) hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
				const absHash = Math.abs(hash);
				const validHex = /^#[0-9a-f]{6}$/i.test(String(rawHex || "").trim()) ? String(rawHex).trim() : palette[absHash % palette.length];
				const gStr = (Array.isArray(genres) ? genres : []).join(" ").toLowerCase();
				let font = "apple";
				if (/indie|alt|folk|acoustic|singer|jazz|soul|classical|chamber|dream|blues|country/.test(gStr)) font = "serif";
				else if (/hip[- ]?hop|rap|trap|r&b|rock|metal|electro|synth|ambient|house|techno|experimental/.test(gStr)) font = "display";
				else if (/pop|dance|k-pop|latin|funk|disco/.test(gStr)) font = "apple";
				return { color: validHex, accent: liftHexForAccent(validHex), font };
			}

			async function openArtistByNameOrUri(artist, closeTheaterFirst = false) {
				if (closeTheaterFirst) toggleTheater(false);
				setPortal(false);
				const rawUri = String(artist?.uri || "");
				const rawName = String(artist?.name || "").trim();
				if (rawUri.startsWith("spotify:artist:")) {
					if (rawName) setCappedMap(lclState.artistNameUriCache, rawName.toLowerCase(), { uri: rawUri, name: rawName, image: artist?.image || "" }, 300);
					openView("artist", { uri: rawUri, name: rawName || "Artist", image: artist?.image || "" });
					return;
				}
				if (!rawName) return;
				const key = rawName.toLowerCase();
				const cached = lclState.artistNameUriCache.get(key);
				if (cached?.uri) {
					openView("artist", cached);
					return;
				}
				const localHit = [...(lclState.artists || []), ...(lclState.libIndex?.artists || [])].find(
					(a) => a?.uri && String(a.uri).startsWith("spotify:artist:") && String(a.name || "").trim().toLowerCase() === key
				);
				if (localHit) {
					const payload = { uri: localHit.uri, name: localHit.name, image: localHit.image || "" };
					setCappedMap(lclState.artistNameUriCache, key, payload, 300);
					openView("artist", payload);
					return;
				}
				let resolved = null;
				if (Spicetify.CosmosAsync?.get) {
					try {
						const res = await Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/search?q=${encodeURIComponent(rawName)}&type=artist&limit=5`);
						const items = (res?.artists?.items || []).filter((a) => a?.uri && String(a.uri).startsWith("spotify:artist:"));
						const hit = items.find((a) => String(a.name || "").trim().toLowerCase() === key) || items[0];
						if (hit) resolved = { uri: hit.uri, name: hit.name || rawName, image: pickBestImage(hit.images, 300) };
					} catch {}
				}
				if (!resolved && Spicetify.GraphQL?.Request) {
					try {
						const def = Spicetify.GraphQL?.Definitions?.searchDesktop || SEARCH_DESKTOP_DEF;
						const g = await Spicetify.GraphQL.Request(def, {
							searchTerm: rawName, offset: 0, limit: 5, numberOfTopResults: 2,
							includeAudiobooks: false, includeArtistHasConcertsField: false,
							includePreReleases: false, includeAlbumPreReleases: false,
							includeAuthors: false, includeEpisodeContentRatingsV2: false, isPrefix: false,
						});
						const items = (g?.data?.searchV2?.artists?.items || []).map((it) => it?.data).filter((d) => d?.uri && String(d.uri).startsWith("spotify:artist:"));
						const hit = items.find((d) => String(d.profile?.name || "").trim().toLowerCase() === key) || items[0];
						if (hit) resolved = { uri: hit.uri, name: hit.profile?.name || rawName, image: pickBestImage(hit.visuals?.avatarImage?.sources, 300) };
					} catch {}
				}
				if (resolved) {
					setCappedMap(lclState.artistNameUriCache, key, resolved, 300);
					openView("artist", resolved);
				}
			}

			async function openAlbumForTrack({ trackUri = "", albumUri = "", albumName = "", art = "", artist = "", closeTheaterFirst = false, highlight = true } = {}) {
				if (closeTheaterFirst) toggleTheater(false);
				setPortal(false);
				let targetUri = String(albumUri || "");
				let targetName = albumName || "";
				let targetArt = art || "";
				let targetArtist = artist || "";
				if (!targetUri.startsWith("spotify:album:") && String(trackUri || "").startsWith("spotify:track:") && Spicetify.CosmosAsync?.get) {
					const tid = String(trackUri).split(":")[2];
					if (tid) {
						try {
							const tr = await Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/tracks/${encodeURIComponent(tid)}`);
							if (tr?.album?.uri) {
								targetUri = tr.album.uri;
								if (!targetName) targetName = tr.album.name || "Album";
								if (!targetArt) targetArt = pickBestImage(tr.album.images, 300);
								if (!targetArtist) targetArtist = (tr.artists || []).map((a) => a?.name).filter(Boolean).join(", ");
							}
						} catch {}
					}
				}
				if (!targetUri.startsWith("spotify:album:")) return;
				openView("detail", {
					type: "album",
					uri: targetUri,
					name: targetName || "Album",
					image: targetArt || "",
					subtitle: targetArtist || "Album",
					highlightTrackUri: highlight ? (trackUri || "") : "",
				});
			}

			function renderArtistLinks(container, artistsInput, opts = {}) {
				if (!container) return;
				const list = Array.isArray(artistsInput) ? artistsInput.filter((a) => a && a.name) : extractTrackArtists(artistsInput);
				const albumLink = opts.albumLink && opts.albumLink.albumName ? opts.albumLink : null;
				const suffixText = opts.suffixText || "";
				const emptyText = opts.emptyText || "";
				const sig = list.map((a) => (a.uri || "") + ":" + a.name).join("|") + "::" + (albumLink ? (albumLink.albumUri || "") + ":" + albumLink.albumName : "") + "::" + suffixText + "::" + emptyText;
				if (opts.sigCheck && container.dataset?.arSig === sig) return;
				if (container.dataset) container.dataset.arSig = sig;
				container.textContent = "";
				if (!list.length) {
					container.textContent = emptyText;
					return;
				}
				list.forEach((a, i) => {
					if (i > 0) {
						const sep = document.createElement("span");
						sep.className = "lcl-artist-sep";
						sep.textContent = ", ";
						container.appendChild(sep);
					}
					const btn = document.createElement("button");
					btn.type = "button";
					btn.className = "lcl-artist-link";
					btn.textContent = a.name;
					btn.title = `Open ${a.name}`;
					btn.dataset.artistUri = a.uri || "";
					btn.dataset.artistName = a.name;
					btn.addEventListener("mouseenter", () => {
						if (a.uri && String(a.uri).startsWith("spotify:artist:")) safe(() => loadArtistOverview(a.uri));
					});
					btn.addEventListener("click", (e) => {
						if (opts.stopProp !== false) e.stopPropagation();
						safe(() => openArtistByNameOrUri(a, Boolean(opts.closeTheaterFirst)));
					});
					container.appendChild(btn);
				});
				if (albumLink) {
					const sep = document.createElement("span");
					sep.className = "lcl-artist-sep";
					sep.textContent = " · ";
					const alBtn = document.createElement("button");
					alBtn.type = "button";
					alBtn.className = "lcl-album-link";
					alBtn.textContent = albumLink.albumName;
					alBtn.title = `Open album ${albumLink.albumName}`;
					alBtn.addEventListener("click", (e) => {
						if (opts.stopProp !== false) e.stopPropagation();
						safe(() => openAlbumForTrack({ ...albumLink, closeTheaterFirst: Boolean(opts.closeTheaterFirst), highlight: false }));
					});
					container.append(sep, alBtn);
				} else if (suffixText) {
					const sep = document.createElement("span");
					sep.className = "lcl-artist-sep";
					sep.textContent = " · ";
					const note = document.createElement("span");
					note.className = "lcl-meta-note";
					note.textContent = suffixText;
					container.append(sep, note);
				}
			}

			function isArtistCurrentlyActive(artistUri, topTracks = []) {
				if (!artistUri) return false;
				const ctxUri = safePlayer(() => Spicetify.Player?.data?.context?.uri || Spicetify.Platform?.PlayerAPI?._state?.context?.uri, "") || "";
				if (ctxUri === artistUri) return true;
				const item = safePlayer(() => currentItem() || Spicetify.Player?.data?.item, null);
				if (!item) return false;
				const artists = extractTrackArtists(item);
				if (artists.some((a) => a.uri && a.uri === artistUri)) return true;
				if (item.metadata?.artist_uri === artistUri) return true;
				if (item.uri && Array.isArray(topTracks) && topTracks.some((t) => t?.uri === item.uri)) return true;
				return false;
			}

			function syncArtistPlayButton(forcePlaying = null) {
				const btn = artistView.querySelector(".lcl-ar-play-btn");
				if (!btn) return;
				const aUri = btn.dataset.artistUri || "";
				const playing = forcePlaying !== null ? Boolean(forcePlaying) : Boolean(safePlayer(() => Spicetify.Player?.isPlaying?.(), false));
				const showPause = Boolean(aUri && playing && isArtistCurrentlyActive(aUri, lclState.artistActiveTopTracks));
				btn.classList.toggle("is-playing", showPause);
				btn.setAttribute("aria-label", showPause ? "Pause" : "Play");
				btn.innerHTML = showPause ? `${LCL_ICONS.pause}<span>Pause</span>` : `${LCL_ICONS.play}<span>Play</span>`;
			}

			function openCurrentTrackArtist(closeTheaterFirst = false) {
				const item = safePlayer(() => currentItem(), null);
				const firstArtist = extractTrackArtists(item)[0];
				if (!firstArtist) return;
				safe(() => openArtistByNameOrUri(firstArtist, closeTheaterFirst));
			}

			function normalizeReleaseNode(r) {
				if (!r?.uri) return null;
				return {
					uri: r.uri,
					name: r.name || "Release",
					type: String(r.type || "ALBUM").toUpperCase(),
					year: r.date?.year ? String(r.date.year) : String(r.release_date || "").slice(0, 4),
					image: pickBestImage(r.coverArt?.sources || r.images, 300),
					trackCount: r.tracks?.totalCount || r.total_tracks || 0,
				};
			}

			const ARTIST_CACHE_TTL_MS = 900000;
			const ARTIST_CACHE_MAX = 40;

			function attachArtistLogoToHero(heroInner, h1, name, logoUrl) {
				if (!heroInner || !h1 || !logoUrl) return;
				if (heroInner.querySelector?.(".lcl-ar-logo")) return;
				const logoImg = document.createElement("img");
				logoImg.className = "lcl-ar-logo";
				logoImg.alt = name || "Artist";
				logoImg.hidden = true;
				logoImg.addEventListener("load", () => {
					if (logoImg.naturalWidth >= 80) {
						logoImg.hidden = false;
						h1.classList.add("is-logo-replaced");
					}
				});
				logoImg.addEventListener("error", () => { logoImg.remove(); });
				logoImg.src = logoUrl;
				heroInner.insertBefore(logoImg, h1);
			}

			function buildArtistStatsLineText(data, loading = false) {
				const statParts = [];
				if (data.monthlyListeners > 0) statParts.push(`${formatFullNumber(data.monthlyListeners)} monthly listeners`);
				if (data.followers > 0) statParts.push(`${formatCompactNumber(data.followers)} followers`);
				if (data.genres?.length) statParts.push(data.genres.slice(0, 2).join(" · "));
				return statParts.length ? statParts.join("  ·  ") : (loading ? "Loading artist profile…" : "Artist");
			}

			function enrichArtistMetaInBackground(uri, out, id) {
				if (!uri || !out) return;
				const isStillViewing = () => lclState.view === "artist" && lclState.artistPayload?.uri === uri;
				if (out.name && out.logoUrl === undefined) {
					const normKey = normalizeArtistKey(out.name);
					if (lclState.artistLogoCache.has(normKey)) {
						out.logoUrl = lclState.artistLogoCache.get(normKey) || "";
					} else {
						out.logoUrl = "";
						fetchArtistLogo(out.name).then((url) => {
							if (!url) return;
							out.logoUrl = url;
							if (!isStillViewing()) return;
							const heroInner = artistView.querySelector(".lcl-ar-hero-inner");
							const h1 = heroInner?.querySelector(".lcl-ar-name");
							if (heroInner && h1) attachArtistLogoToHero(heroInner, h1, out.name, url);
						}).catch(() => {});
					}
				}
				if (id && !out._genresChecked && !out.genres.length && Spicetify.CosmosAsync?.get) {
					out._genresChecked = true;
					Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/artists/${encodeURIComponent(id)}`).then((restMeta) => {
						if (!restMeta) return;
						let changed = false;
						if (Array.isArray(restMeta.genres) && restMeta.genres.length) {
							out.genres = restMeta.genres;
							changed = true;
						}
						if (!out.followers && restMeta.followers?.total) {
							out.followers = Number(restMeta.followers.total) || 0;
							changed = true;
						}
						if (!out.avatarImage && restMeta.images?.length) {
							out.avatarImage = pickBestImage(restMeta.images, 640);
						}
						if (changed && isStillViewing()) {
							const identity = pickArtistIdentity(out.name, out.genres, out.extractedHex);
							artistView.dataset.arFont = identity.font;
							const h1 = artistView.querySelector(".lcl-ar-name");
							if (h1) h1.dataset.arFont = identity.font;
							const statsEl = artistView.querySelector(".lcl-ar-stats-row");
							if (statsEl) statsEl.textContent = buildArtistStatsLineText(out, false);
						}
					}).catch(() => {});
				}
			}

			function prefetchCurrentArtists() {
				const item = safePlayer(() => currentItem() || Spicetify.Player?.data?.item, null);
				if (!item) return;
				const artists = extractTrackArtists(item).slice(0, 2);
				for (const a of artists) {
					if (a?.uri && String(a.uri).startsWith("spotify:artist:")) {
						const cached = lclState.artistCache.get(a.uri);
						if (cached && Date.now() - cached.at < ARTIST_CACHE_TTL_MS) continue;
						if (lclState.artistPendingMap.has(a.uri)) continue;
						safe(() => loadArtistOverview(a.uri));
					}
				}
			}

			async function loadArtistOverview(uri) {
				if (!uri) return null;
				const cached = lclState.artistCache.get(uri);
				if (cached && Date.now() - cached.at < ARTIST_CACHE_TTL_MS) return cached.data;
				const pending = lclState.artistPendingMap.get(uri);
				if (pending) return pending;

				const task = (async () => {
					const id = String(uri).split(":")[2] || "";
					const out = {
						uri,
						id,
						name: "",
						verified: false,
						saved: false,
						genres: [],
						bioParagraphs: [],
						headerImage: "",
						avatarImage: "",
						gallery: [],
						extractedHex: "",
						logoUrl: undefined,
						_genresChecked: false,
						monthlyListeners: 0,
						followers: 0,
						worldRank: 0,
						topCities: [],
						topTracks: [],
						essentialAlbums: [],
						albums: [],
						singles: [],
						compilations: [],
						relatedArtists: [],
					};

					const gql = Spicetify.GraphQL?.Request
						? await Spicetify.GraphQL.Request(Spicetify.GraphQL?.Definitions?.queryArtistOverview || QUERY_ARTIST_OVERVIEW_DEF, { uri, locale: "" }).catch(() => null)
						: null;
					const au = gql?.data?.artistUnion;
					if (au) {
						if (au.profile?.name) out.name = au.profile.name;
						out.verified = Boolean(au.profile?.verified);
						out.saved = Boolean(au.saved);
						out.bioParagraphs = stripBioHtml(au.profile?.biography?.text || "");
						const hdrSrc = au.visuals?.headerImage?.sources;
						const avSrc = au.visuals?.avatarImage?.sources;
						if (Array.isArray(hdrSrc) && hdrSrc.length) out.headerImage = pickBestImage(hdrSrc, 1400);
						if (Array.isArray(avSrc) && avSrc.length) out.avatarImage = pickBestImage(avSrc, 640);
						out.extractedHex = au.visuals?.headerImage?.extractedColors?.colorRaw?.hex
							|| au.visuals?.avatarImage?.extractedColors?.colorRaw?.hex
							|| au.visuals?.headerImage?.extractedColors?.colorDark?.hex
							|| au.visuals?.avatarImage?.extractedColors?.colorDark?.hex
							|| "";
						out.gallery = (au.visuals?.gallery?.items || []).map((g) => pickBestImage(g?.sources, 640)).filter(Boolean).slice(0, 4);
						if (au.stats?.monthlyListeners) out.monthlyListeners = Number(au.stats.monthlyListeners) || 0;
						if (au.stats?.followers) out.followers = Number(au.stats.followers) || out.followers;
						if (au.stats?.worldRank) out.worldRank = Number(au.stats.worldRank) || 0;
						out.topCities = (au.stats?.topCities?.items || []).map((c) => ({
							city: c?.city || "",
							country: c?.country || "",
							listeners: Number(c?.numberOfListeners) || 0,
						})).filter((c) => c.city).slice(0, 5);

						out.topTracks = (au.discography?.topTracks?.items || []).map((it) => {
							const t = it?.track || it;
							if (!t?.uri) return null;
							const tArtists = extractTrackArtists(t);
							return {
								uri: t.uri,
								title: t.name || "Track",
								artist: tArtists.map((a) => a.name).join(", ") || out.name,
								artists: tArtists.length ? tArtists : [{ name: out.name, uri: out.uri }],
								album: t.albumOfTrack?.name || "",
								albumUri: t.albumOfTrack?.uri || "",
								image: pickBestImage(t.albumOfTrack?.coverArt?.sources, 160),
								durationMs: t.duration?.totalMilliseconds || 0,
								playcount: Number(t.playcount) || 0,
							};
						}).filter(Boolean).slice(0, 10);

						const flattenGroups = (conn) => {
							const arr = [];
							for (const g of conn?.items || []) {
								const rels = g?.releases?.items || (g?.uri ? [g] : []);
								for (const r of rels) {
									const nr = normalizeReleaseNode(r);
									if (nr) arr.push(nr);
								}
							}
							return arr;
						};
						const popReleases = (au.discography?.popularReleasesAlbums?.items || []).map(normalizeReleaseNode).filter(Boolean);
						out.albums = flattenGroups(au.discography?.albums);
						out.singles = flattenGroups(au.discography?.singles);
						out.compilations = flattenGroups(au.discography?.compilations);

						const essSeen = new Set();
						const ess = [];
						for (const cand of [...popReleases.filter((r) => r.type === "ALBUM"), ...out.albums, ...popReleases]) {
							if (!cand?.uri || essSeen.has(cand.uri)) continue;
							essSeen.add(cand.uri);
							ess.push(cand);
							if (ess.length >= 4) break;
						}
						out.essentialAlbums = ess;

						out.relatedArtists = (au.relatedContent?.relatedArtists?.items || []).map((ra) => ({
							uri: ra?.uri || "",
							name: ra?.profile?.name || "Artist",
							image: pickBestImage(ra?.visuals?.avatarImage?.sources, 300),
						})).filter((ra) => ra.uri).slice(0, 10);
					}

					// Only hit REST fallbacks when GraphQL failed OR returned literally no catalog at all
					const needsRestFallback = !au || (!out.topTracks.length && !out.albums.length && !out.singles.length);
					if (id && Spicetify.CosmosAsync?.get && needsRestFallback) {
						const [restMeta, topRes, albRes, relRes] = await Promise.all([
							!out.name || !out.genres.length ? Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/artists/${encodeURIComponent(id)}`).catch(() => null) : Promise.resolve(null),
							!out.topTracks.length ? Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/artists/${encodeURIComponent(id)}/top-tracks?market=from_token`).catch(() => null) : Promise.resolve(null),
							!out.albums.length && !out.singles.length ? Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/artists/${encodeURIComponent(id)}/albums?include_groups=album,single,compilation&limit=40`).catch(() => null) : Promise.resolve(null),
							!out.relatedArtists.length ? Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/artists/${encodeURIComponent(id)}/related-artists`).catch(() => null) : Promise.resolve(null),
						]);
						if (restMeta) {
							out._genresChecked = true;
							if (!out.name && restMeta.name) out.name = restMeta.name;
							if (Array.isArray(restMeta.genres)) out.genres = restMeta.genres;
							if (!out.followers && restMeta.followers?.total) out.followers = Number(restMeta.followers.total) || 0;
							if (!out.avatarImage && restMeta.images?.length) out.avatarImage = pickBestImage(restMeta.images, 640);
						}
						if (topRes?.tracks?.length) {
							out.topTracks = topRes.tracks.slice(0, 10).map((t) => {
								const tArtists = extractTrackArtists(t);
								return {
									uri: t.uri,
									title: t.name || "Track",
									artist: tArtists.map((a) => a.name).join(", ") || out.name,
									artists: tArtists.length ? tArtists : [{ name: out.name, uri: out.uri }],
									album: t.album?.name || "",
									albumUri: t.album?.uri || "",
									image: pickBestImage(t.album?.images, 160),
									durationMs: t.duration_ms || 0,
									playcount: 0,
								};
							}).filter((t) => t.uri);
						}
						if (albRes?.items?.length) {
							for (const a of albRes.items) {
								const nr = normalizeReleaseNode({ ...a, type: a.album_type || "album" });
								if (!nr) continue;
								if (nr.type === "ALBUM") out.albums.push(nr);
								else if (nr.type === "SINGLE") out.singles.push(nr);
								else out.compilations.push(nr);
							}
							if (!out.essentialAlbums.length) out.essentialAlbums = (out.albums.length ? out.albums : out.singles).slice(0, 4);
						}
						if (relRes?.artists?.length) {
							out.relatedArtists = relRes.artists.slice(0, 10).map((ra) => ({
								uri: ra.uri,
								name: ra.name || "Artist",
								image: pickBestImage(ra.images, 300),
							})).filter((ra) => ra.uri);
						}
					}

					// Seed cached wordmark logo synchronously (never block initial render on external fetch!)
					if (out.name) {
						const normKey = normalizeArtistKey(out.name);
						if (lclState.artistLogoCache.has(normKey)) {
							out.logoUrl = lclState.artistLogoCache.get(normKey) || "";
						}
					}

					if (lclState.artistCache.size >= ARTIST_CACHE_MAX) lclState.artistCache.delete(lclState.artistCache.keys().next().value);
					lclState.artistCache.set(uri, { at: Date.now(), data: out });
					enrichArtistMetaInBackground(uri, out, id);
					return out;
				})();

				lclState.artistPendingMap.set(uri, task);
				try {
					return await task;
				} finally {
					lclState.artistPendingMap.delete(uri);
				}
			}

			function buildArtistDom(data, loading = false) {
				const identity = pickArtistIdentity(data.name, data.genres, data.extractedHex);
				artistView.textContent = "";
				artistView.dataset.arFont = identity.font;
				artistView.style.setProperty("--lcl-ar-color", identity.color);
				artistView.style.setProperty("--lcl-ar-accent", identity.accent);

				const hero = document.createElement("section");
				hero.className = "lcl-ar-hero";
				const bgSrc = data.headerImage || data.avatarImage || "";
				if (bgSrc) {
					const bgImg = document.createElement("img");
					bgImg.className = `lcl-ar-hero-bg${!data.headerImage ? " is-avatar-bg" : ""}`;
					bgImg.alt = "";
					bgImg.src = bgSrc;
					hero.appendChild(bgImg);
				}
				const heroWash = document.createElement("div");
				heroWash.className = "lcl-ar-hero-wash";
				heroWash.setAttribute("aria-hidden", "true");
				hero.appendChild(heroWash);

				const heroInner = document.createElement("div");
				heroInner.className = "lcl-ar-hero-inner";

				const badges = document.createElement("div");
				badges.className = "lcl-ar-badges";
				if (data.verified) {
					const vb = document.createElement("span");
					vb.className = "lcl-ar-verified";
					vb.textContent = "Verified Artist";
					badges.appendChild(vb);
				}
				if (data.worldRank > 0) {
					const rp = document.createElement("span");
					rp.className = "lcl-ar-rank-pill";
					rp.textContent = `#${data.worldRank} in the world`;
					badges.appendChild(rp);
				}
				if (badges.children.length) heroInner.appendChild(badges);

				lclState.artistActiveTopTracks = data.topTracks || [];
				const h1 = document.createElement("h1");
				h1.className = "lcl-ar-name";
				h1.dataset.arFont = identity.font;
				h1.textContent = data.name || "Artist";
				heroInner.appendChild(h1);
				if (data.logoUrl) attachArtistLogoToHero(heroInner, h1, data.name, data.logoUrl);

				const statsLine = document.createElement("div");
				statsLine.className = "lcl-ar-stats-row";
				statsLine.textContent = buildArtistStatsLineText(data, loading);
				heroInner.appendChild(statsLine);

				const acts = document.createElement("div");
				acts.className = "lcl-ar-acts";
				const playBtn = document.createElement("button");
				playBtn.type = "button";
				playBtn.className = "lcl-ar-play-btn";
				playBtn.dataset.artistUri = data.uri || "";
				playBtn.innerHTML = `${LCL_ICONS.play}<span>Play</span>`;
				playBtn.addEventListener("click", () => {
					if (!data.uri) return;
					if (isArtistCurrentlyActive(data.uri, data.topTracks || [])) {
						const wasPlaying = Boolean(safePlayer(() => Spicetify.Player?.isPlaying?.(), false));
						safe(() => Spicetify.Player?.togglePlay?.());
						syncArtistPlayButton(!wasPlaying);
					} else {
						safe(() => Spicetify.Player?.playUri?.(data.uri));
						syncArtistPlayButton(true);
					}
				});

				const shufBtn = document.createElement("button");
				shufBtn.type = "button";
				shufBtn.className = "lcl-tonal-btn";
				shufBtn.textContent = "Shuffle";
				shufBtn.addEventListener("click", () => {
					safe(() => Spicetify.Player?.setShuffle?.(true));
					if (data.uri) safe(() => Spicetify.Player?.playUri?.(data.uri));
				});

				let following = Boolean(data.saved);
				const followBtn = document.createElement("button");
				followBtn.type = "button";
				followBtn.className = `lcl-tonal-btn lcl-ar-follow-btn${following ? " is-following" : ""}`;
				followBtn.textContent = following ? "Following" : "Follow";
				followBtn.addEventListener("click", async () => {
					if (!data.uri) return;
					const next = !following;
					following = next;
					followBtn.textContent = next ? "Following" : "Follow";
					followBtn.classList.toggle("is-following", next);
					try {
						if (next && Spicetify.Platform?.LibraryAPI?.add) await Spicetify.Platform.LibraryAPI.add({ uris: [data.uri] });
						else if (!next && Spicetify.Platform?.LibraryAPI?.remove) await Spicetify.Platform.LibraryAPI.remove({ uris: [data.uri] });
						else if (data.id && Spicetify.CosmosAsync) {
							const url = `https://api.spotify.com/v1/me/following?type=artist&ids=${encodeURIComponent(data.id)}`;
							if (next && Spicetify.CosmosAsync.put) await Spicetify.CosmosAsync.put(url);
							else if (!next && Spicetify.CosmosAsync.del) await Spicetify.CosmosAsync.del(url);
						}
						data.saved = next;
					} catch {}
				});

				const natBtn = document.createElement("button");
				natBtn.type = "button";
				natBtn.className = "lcl-link-btn";
				natBtn.textContent = "Spotify ↗";
				natBtn.addEventListener("click", () => { setPortal(true); Spicetify.Platform?.History?.push?.(uriToPath(data.uri)); });

				acts.append(playBtn, shufBtn, followBtn, natBtn);
				heroInner.appendChild(acts);
				hero.appendChild(heroInner);
				artistView.appendChild(hero);
				syncArtistPlayButton();

				if (loading) {
					const ld = document.createElement("div");
					ld.className = "lcl-empty-state";
					ld.textContent = "Loading discography & stats…";
					artistView.appendChild(ld);
					return;
				}

				if (data.essentialAlbums.length) {
					const essSec = document.createElement("section");
					essSec.className = "lcl-section lcl-ar-essentials";
					const essHead = document.createElement("div");
					essHead.className = "lcl-section-head";
					essHead.innerHTML = '<h2 class="lcl-section-title">Essential Albums</h2>';
					const essGrid = document.createElement("div");
					essGrid.className = "lcl-ar-ess-grid";
					for (const al of data.essentialAlbums) {
						const card = document.createElement("div");
						card.className = "lcl-ar-ess-card";
						card.setAttribute("role", "button");
						card.tabIndex = 0;
						const imgWrap = document.createElement("div");
						imgWrap.className = "lcl-ar-ess-art-wrap";
						const img = document.createElement("img");
						img.className = "lcl-ar-ess-art";
						img.alt = "";
						img.loading = "lazy";
						if (al.image) img.src = al.image;
						const pb = document.createElement("button");
						pb.type = "button";
						pb.className = "lcl-cover-play";
						pb.dataset.playContextUri = al.uri || "";
						pb.dataset.playContextName = al.name || "";
						pb.setAttribute("aria-label", `Play ${al.name}`);
						pb.innerHTML = LCL_ICONS.play;
						pb.addEventListener("click", (e) => { e.stopPropagation(); toggleOrPlayCollection(al.uri); });
						imgWrap.append(img, pb);
						const meta = document.createElement("div");
						meta.className = "lcl-ar-ess-meta";
						const ey = document.createElement("span");
						ey.className = "lcl-ar-ess-eyebrow";
						ey.textContent = "Essential Album";
						const nm = document.createElement("div");
						nm.className = "lcl-ar-ess-name";
						nm.textContent = al.name;
						const yr = document.createElement("div");
						yr.className = "lcl-ar-ess-year";
						yr.textContent = [al.year, al.trackCount ? `${al.trackCount} tracks` : ""].filter(Boolean).join(" · ") || "Album";
						meta.append(ey, nm, yr);
						card.append(imgWrap, meta);
						const openAl = () => openView("detail", { type: "album", uri: al.uri, name: al.name, image: al.image, subtitle: `${data.name}${al.year ? " · " + al.year : ""}` });
						card.addEventListener("click", openAl);
						card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openAl(); } });
						essGrid.appendChild(card);
					}
					essSec.append(essHead, essGrid);
					artistView.appendChild(essSec);
					syncCollectionPlayButtons();
				}

				if (data.topTracks.length) {
					const topSec = document.createElement("section");
					topSec.className = "lcl-section lcl-ar-top-songs";
					const topHead = document.createElement("div");
					topHead.className = "lcl-section-head";
					topHead.innerHTML = '<h2 class="lcl-section-title">Top Songs</h2>';
					const topList = document.createElement("div");
					topList.className = "lcl-tracklist";
					let expanded = false;
					const renderTop = () => {
						topList.textContent = "";
						const slice = expanded ? data.topTracks : data.topTracks.slice(0, 5);
						slice.forEach((tr, i) => {
							topList.appendChild(makeTrackRow({
								idx: i + 1,
								uri: tr.uri,
								title: tr.title,
								artist: tr.artist,
								artists: tr.artists,
								albumUri: tr.albumUri || "",
								albumName: tr.album || "",
								image: tr.image,
								durationMs: tr.durationMs,
								playcount: tr.playcount,
							}));
						});
					};
					renderTop();
					if (data.topTracks.length > 5) {
						const moreBtn = document.createElement("button");
						moreBtn.type = "button";
						moreBtn.className = "lcl-link-btn";
						moreBtn.textContent = `Show all ${data.topTracks.length}`;
						moreBtn.addEventListener("click", () => {
							expanded = !expanded;
							moreBtn.textContent = expanded ? "Show less" : `Show all ${data.topTracks.length}`;
							renderTop();
						});
						topHead.appendChild(moreBtn);
					}
					topSec.append(topHead, topList);
					artistView.appendChild(topSec);
				}

				const allReleases = [...data.albums, ...data.singles, ...data.compilations];
				if (allReleases.length) {
					const discoSec = document.createElement("section");
					discoSec.className = "lcl-section lcl-ar-disco";
					const discoHead = document.createElement("div");
					discoHead.className = "lcl-section-head";
					discoHead.innerHTML = '<h2 class="lcl-section-title">Discography</h2>';
					const seg = document.createElement("div");
					seg.className = "lcl-seg";
					const tabs = [
						["all", "All", allReleases],
						["albums", "Albums", data.albums],
						["singles", "Singles & EPs", data.singles],
						["compilations", "Compilations", data.compilations],
					].filter(([, , list]) => list.length > 0);
					let activeTab = tabs[0]?.[0] || "all";
					const discoGrid = document.createElement("div");
					discoGrid.className = "lcl-cover-grid";
					const renderDisco = () => {
						discoGrid.textContent = "";
						const chosen = tabs.find((t) => t[0] === activeTab)?.[2] || allReleases;
						for (const rel of chosen.slice(0, 24)) {
							discoGrid.appendChild(makeCoverCard({
								title: rel.name,
								subtitle: [rel.year, rel.type === "SINGLE" ? "Single / EP" : rel.type === "COMPILATION" ? "Compilation" : "Album"].filter(Boolean).join(" · "),
								image: rel.image,
								contextUri: rel.uri,
								onOpen: () => openView("detail", { type: "album", uri: rel.uri, name: rel.name, image: rel.image, subtitle: `${data.name}${rel.year ? " · " + rel.year : ""}` }),
								onPlay: () => Spicetify.Player?.playUri?.(rel.uri),
							}));
						}
						syncCollectionPlayButtons();
					};
					const tabBtns = tabs.map(([id, label]) => {
						const b = document.createElement("button");
						b.type = "button";
						b.className = `lcl-seg-btn${id === activeTab ? " is-active" : ""}`;
						b.textContent = label;
						b.addEventListener("click", () => {
							activeTab = id;
							tabBtns.forEach((x, idx) => x.classList.toggle("is-active", tabs[idx][0] === id));
							renderDisco();
						});
						seg.appendChild(b);
						return b;
					});
					if (tabs.length > 1) discoHead.appendChild(seg);
					renderDisco();
					discoSec.append(discoHead, discoGrid);
					artistView.appendChild(discoSec);
				}

				if (data.bioParagraphs.length || data.monthlyListeners > 0 || data.followers > 0 || data.topCities.length) {
					const aboutSec = document.createElement("section");
					aboutSec.className = "lcl-section lcl-ar-about";
					const aboutHead = document.createElement("div");
					aboutHead.className = "lcl-section-head";
					const abTitle = document.createElement("h2");
					abTitle.className = "lcl-section-title";
					abTitle.textContent = `About ${data.name || "the Artist"}`;
					aboutHead.appendChild(abTitle);

					const aboutGrid = document.createElement("div");
					aboutGrid.className = "lcl-ar-about-grid";

					const bioCard = document.createElement("div");
					bioCard.className = "lcl-ar-about-card lcl-ar-bio-card";
					const photoSrc = data.gallery[0] || data.avatarImage || data.headerImage || "";
					if (photoSrc) {
						const photo = document.createElement("img");
						photo.className = "lcl-ar-about-photo";
						photo.alt = "";
						photo.loading = "lazy";
						photo.src = photoSrc;
						bioCard.appendChild(photo);
					}
					const bioWrap = document.createElement("div");
					bioWrap.className = "lcl-ar-bio-body";
					if (data.bioParagraphs.length) {
						let bioExpanded = false;
						const fullLen = data.bioParagraphs.join(" ").length;
						const needsToggle = data.bioParagraphs.length > 2 || fullLen > 420;
						const bioTextBox = document.createElement("div");
						bioTextBox.className = "lcl-ar-bio-paragraphs";
						const renderBio = () => {
							bioTextBox.textContent = "";
							const shown = (needsToggle && !bioExpanded) ? data.bioParagraphs.slice(0, 2) : data.bioParagraphs;
							for (const pText of shown) {
								const p = document.createElement("p");
								p.className = "lcl-ar-bio-p";
								p.textContent = (needsToggle && !bioExpanded && pText.length > 360) ? (pText.slice(0, 360).trimEnd() + "…") : pText;
								bioTextBox.appendChild(p);
							}
						};
						renderBio();
						bioWrap.appendChild(bioTextBox);
						if (needsToggle) {
							const bioToggle = document.createElement("button");
							bioToggle.type = "button";
							bioToggle.className = "lcl-link-btn lcl-ar-bio-toggle";
							bioToggle.textContent = "Read full bio";
							bioToggle.addEventListener("click", () => {
								bioExpanded = !bioExpanded;
								bioToggle.textContent = bioExpanded ? "Show less" : "Read full bio";
								renderBio();
							});
							bioWrap.appendChild(bioToggle);
						}
					} else {
						const p = document.createElement("p");
						p.className = "lcl-ar-bio-p";
						p.textContent = "No artist biography provided on Spotify.";
						bioWrap.appendChild(p);
					}
					bioCard.appendChild(bioWrap);

					const statsCard = document.createElement("div");
					statsCard.className = "lcl-ar-about-card lcl-ar-stats-card";
					const statGrid = document.createElement("div");
					statGrid.className = "lcl-ar-stat-blocks";
					const addStat = (value, label) => {
						if (!value) return;
						const b = document.createElement("div");
						b.className = "lcl-ar-stat-block";
						const v = document.createElement("div");
						v.className = "lcl-ar-stat-big";
						v.textContent = value;
						const l = document.createElement("div");
						l.className = "lcl-ar-stat-lbl";
						l.textContent = label;
						b.append(v, l);
						statGrid.appendChild(b);
					};
					if (data.monthlyListeners > 0) addStat(formatFullNumber(data.monthlyListeners), "Monthly Listeners");
					if (data.followers > 0) addStat(formatFullNumber(data.followers), "Followers");
					if (data.worldRank > 0) addStat(`#${data.worldRank}`, "Global Artist Rank");
					if (statGrid.children.length) statsCard.appendChild(statGrid);

					if (data.topCities.length) {
						const cHead = document.createElement("div");
						cHead.className = "lcl-ar-cities-title";
						cHead.textContent = "Where People Listen";
						const cList = document.createElement("div");
						cList.className = "lcl-ar-cities-list";
						for (const c of data.topCities) {
							const row = document.createElement("div");
							row.className = "lcl-ar-city-row";
							const nm = document.createElement("span");
							nm.className = "lcl-ar-city-name";
							nm.textContent = c.country ? `${c.city}, ${c.country}` : c.city;
							const cnt = document.createElement("span");
							cnt.className = "lcl-ar-city-cnt";
							cnt.textContent = `${formatFullNumber(c.listeners)} listeners`;
							row.append(nm, cnt);
							cList.appendChild(row);
						}
						statsCard.append(cHead, cList);
					}

					aboutGrid.append(bioCard, statsCard);
					aboutSec.append(aboutHead, aboutGrid);
					artistView.appendChild(aboutSec);
				}

				if (data.relatedArtists.length) {
					const relSec = document.createElement("section");
					relSec.className = "lcl-section lcl-ar-related";
					relSec.innerHTML = '<div class="lcl-section-head"><h2 class="lcl-section-title">Fans Also Like</h2></div>';
					const relGrid = document.createElement("div");
					relGrid.className = "lcl-cover-grid";
					for (const ra of data.relatedArtists) {
						relGrid.appendChild(makeCoverCard({
							title: ra.name,
							subtitle: "Artist",
							image: ra.image,
							circular: true,
							onOpen: () => openView("artist", { uri: ra.uri, name: ra.name, image: ra.image }),
							onPlay: () => Spicetify.Player?.playUri?.(ra.uri),
						}));
					}
					relSec.appendChild(relGrid);
					artistView.appendChild(relSec);
				}
			}

			async function renderArtistView(payload) {
				if (!payload?.uri) return;
				ensureArtistEditorialFonts();
				lclState.artistPayload = payload;
				const reqSeq = ++lclState.artistReqSeq;
				const cached = lclState.artistCache.get(payload.uri);
				if (cached && Date.now() - cached.at < ARTIST_CACHE_TTL_MS) {
					const data = cached.data;
					if (!data.name) data.name = payload.name || "Artist";
					if (!data.avatarImage && payload.image) data.avatarImage = payload.image;
					buildArtistDom(data, false);
					enrichArtistMetaInBackground(payload.uri, data, data.id || String(payload.uri).split(":")[2] || "");
					return;
				}
				buildArtistDom({
					uri: payload.uri,
					name: payload.name || "Artist",
					avatarImage: payload.image || "",
					headerImage: "",
					genres: [],
					bioParagraphs: [],
					gallery: [],
					monthlyListeners: 0,
					followers: 0,
					worldRank: 0,
					topCities: [],
					topTracks: [],
					essentialAlbums: [],
					albums: [],
					singles: [],
					compilations: [],
					relatedArtists: [],
				}, true);
				const data = await loadArtistOverview(payload.uri);
				if (reqSeq !== lclState.artistReqSeq || lclState.view !== "artist") return;
				if (data) {
					if (!data.name) data.name = payload.name || "Artist";
					if (!data.avatarImage && payload.image) data.avatarImage = payload.image;
					buildArtistDom(data, false);
				}
			}

			osStage.append(homeView, libraryView, exploreView, detailView, artistView);

			function syncBackButton() {
				const show = lclState.view === "detail" || lclState.view === "artist" || (lclState.view === "explore" && Boolean(lclState.exploreGenre));
				backBtn.hidden = !show;
			}

			function syncDockActive() {
				dockListen.classList.toggle("is-active", !lclState.portal && lclState.view === "home");
				dockBrowse.classList.toggle("is-active", !lclState.portal && lclState.view === "explore");
				dockLibrary.classList.toggle("is-active", !lclState.portal && lclState.view === "library");
			}

			function syncBottomBarVisibility() {
				const wasVisible = bottomDock.dataset.visible === "1";
				const showBar = lclState.view !== "home" || (osStage.scrollTop || 0) >= 260;
				bottomDock.dataset.visible = showBar ? "1" : "0";
				hudTop.classList.toggle("is-scrolled", (osStage.scrollTop || 0) > 24);
				if (showBar && !wasVisible) safe(() => syncProgress(true));
			}

			osStage.addEventListener("scroll", syncBottomBarVisibility, { passive: true });

			let lastNavTriggerAt = 0;
			let lastNavTriggerDir = 0;
			let ignorePopstateUntil = 0;
			let browserHistoryReady = false;

			function initBrowserHistoryAnchor() {
				if (browserHistoryReady) return;
				try {
					if (typeof window.history?.replaceState === "function") {
						const curState = (window.history.state && typeof window.history.state === "object") ? window.history.state : {};
						window.history.replaceState({ ...curState, __lclNavId: lclState.browserHistoryId }, "");
						browserHistoryReady = true;
					}
				} catch {}
			}

			function pushBrowserHistoryStep() {
				if (!browserHistoryReady || typeof window.history?.pushState !== "function") return;
				lclState.browserHistoryId++;
				try {
					window.history.pushState({ __lclNavId: lclState.browserHistoryId }, "");
				} catch {}
			}

			function triggerNavDirection(dir, source = "dom", fromPopstate = false) {
				const now = Date.now();
				if (dir === lastNavTriggerDir && now - lastNavTriggerAt < 180 && source !== lclState.lastNavSource) {
					return false;
				}
				if (dir === lastNavTriggerDir && now - lastNavTriggerAt < 25) {
					return false;
				}
				lastNavTriggerAt = now;
				lastNavTriggerDir = dir;
				lclState.lastNavSource = source;
				return dir < 0 ? navigateBack(fromPopstate) : navigateForward(fromPopstate);
			}

			function captureNavSnapshot() {
				return {
					view: lclState.view,
					payload: lclState.detailPayload ? { ...lclState.detailPayload } : null,
					exploreGenre: lclState.exploreGenre ? { ...lclState.exploreGenre } : null,
					libViewFilter: lclState.libViewFilter || "all",
					scrollTop: osStage.scrollTop || 0,
				};
			}

			function navSnapshotKey(snap) {
				if (!snap) return "";
				const g = snap.view === "explore" ? (snap.exploreGenre?.uri || snap.exploreGenre?.title || "") : "";
				const f = snap.view === "library" ? (snap.payload?.filter || snap.libViewFilter || "all") : "";
				const p = snap.payload ? ((snap.payload.type || "") + ":" + (snap.payload.uri || "")) : "";
				return snap.view + "|" + p + "|" + f + "|" + g;
			}

			function applyNavSnapshot(snap) {
				if (!snap) return;
				lclState.exploreGenre = snap.view === "explore" ? (snap.exploreGenre || null) : null;
				if (snap.view === "library" && (snap.libViewFilter === "all" || snap.libViewFilter === "pinned" || snap.libViewFilter === "playlists" || snap.libViewFilter === "albums")) {
					lclState.libViewFilter = snap.libViewFilter;
				}
				openView(snap.view, snap.payload || null, true);
				if (snap.view === "explore") {
					safe(() => runExploreSearch(lclState.exploreQuery || ""));
				}
				osStage.scrollTop = Number(snap.scrollTop) || 0;
				syncBottomBarVisibility();
			}

			function navigateBack(fromPopstate = false) {
				if (lclState.pickerOpen) { closePlaylistPicker(); return true; }
				if (lclState.spotlightOpen) { closeSpotlight(); return true; }
				if (lclState.quickOpen) { setQuickOpen(false); return true; }
				if (lclState.theaterOpen) { toggleTheater(false); return true; }
				let moved = false;
				if (lclState.viewHistory.length > 0) {
					lclState.viewForward.push(captureNavSnapshot());
					if (lclState.viewForward.length > 40) lclState.viewForward.shift();
					const prev = lclState.viewHistory.pop();
					applyNavSnapshot(prev);
					moved = true;
				} else if (lclState.view === "explore" && lclState.exploreGenre) {
					lclState.viewForward.push(captureNavSnapshot());
					if (lclState.viewForward.length > 40) lclState.viewForward.shift();
					selectExploreGenre(null, true);
					moved = true;
				} else if (lclState.view !== "home") {
					lclState.viewForward.push(captureNavSnapshot());
					if (lclState.viewForward.length > 40) lclState.viewForward.shift();
					openView("home", null, true);
					moved = true;
				}
				if (moved && !fromPopstate && browserHistoryReady && lclState.browserHistoryId > 0 && typeof window.history?.back === "function") {
					lclState.browserHistoryId--;
					ignorePopstateUntil = Date.now() + 260;
					safe(() => window.history.back());
				}
				return moved;
			}

			function navigateForward(fromPopstate = false) {
				if (lclState.pickerOpen || lclState.spotlightOpen || lclState.theaterOpen) return false;
				if (!lclState.viewForward.length) return false;
				lclState.viewHistory.push(captureNavSnapshot());
				if (lclState.viewHistory.length > 40) lclState.viewHistory.shift();
				const next = lclState.viewForward.pop();
				applyNavSnapshot(next);
				if (!fromPopstate && browserHistoryReady && typeof window.history?.forward === "function") {
					lclState.browserHistoryId++;
					ignorePopstateUntil = Date.now() + 260;
					safe(() => window.history.forward());
				}
				return true;
			}

			function openView(view, payload = null, skipHistory = false) {
				if (!skipHistory) {
					const prevSnap = captureNavSnapshot();
					const nextFilter = (view === "library" && (payload?.filter === "all" || payload?.filter === "pinned" || payload?.filter === "playlists" || payload?.filter === "albums"))
						? payload.filter
						: (lclState.libViewFilter || "all");
					const nextSnap = {
						view,
						payload: payload ? { ...payload } : null,
						exploreGenre: view === "explore" ? lclState.exploreGenre : null,
						libViewFilter: nextFilter,
					};
					if (navSnapshotKey(prevSnap) !== navSnapshotKey(nextSnap)) {
						lclState.viewHistory.push(prevSnap);
						if (lclState.viewHistory.length > 40) lclState.viewHistory.shift();
						lclState.viewForward.length = 0;
						pushBrowserHistoryStep();
					}
				}
				const prevView = lclState.view;
				lclState.view = view;
				lclState.detailPayload = payload;
				homeView.hidden = view !== "home";
				libraryView.hidden = view !== "library";
				exploreView.hidden = view !== "explore";
				detailView.hidden = view !== "detail";
				artistView.hidden = view !== "artist";
				topSearch.hidden = (view === "explore");
				if (view !== "explore") {
					topSearchInput.value = "";
					topSearchClear.hidden = true;
					topSearchKbd.hidden = false;
				}
				if (view === "home") {
					if (lclState.homeDirty) {
						lclState.homeDirty = false;
						safe(renderHomeShelves);
					}
					safe(() => refreshHomeAuto(prevView !== "home"));
				}
				if (view === "library") {
					if (payload?.filter === "all" || payload?.filter === "pinned" || payload?.filter === "playlists" || payload?.filter === "albums") {
						lclState.libViewFilter = payload.filter;
					}
					lclState.libraryDirty = false;
					renderFullLibraryView();
					safe(() => refreshLibraryAuto(prevView !== "library"));
				}
				if (view === "explore") {
					if (lclState.exploreScope === "library" && (!lclState.libIndex || lclState.libIndexDirty || Date.now() - lclState.libIndexBuiltAt > 60000)) {
						scheduleAutoReindex(Boolean(lclState.libIndex));
					}
					if (!expResults.children.length) runExploreSearch(lclState.exploreQuery);
				}
				if (view === "detail" && payload) renderDetailView(payload);
				if (view === "artist" && payload) renderArtistView(payload);
				osStage.scrollTop = 0;
				syncBackButton();
				syncDockActive();
				syncBottomBarVisibility();
				safe(() => syncProgress(true));
				safe(keepCanvasAliveOverLauncher);
				safe(syncActiveMotionCovers);
			}

			function setPortal(on) {
				const wasPortal = lclState.portal;
				lclState.portal = !!on;
				setRootDataIfChanged("lclPortal", lclState.portal ? "1" : "0");
				if (lclState.portal) releaseSpicyLyricsDom();
				else {
					syncActiveLyricsHost();
					if (wasPortal) {
						safe(() => {
							loadLclPinned(true).then(() => {
								safe(renderHomePinned);
								safe(requestLibraryRender);
							}).catch(() => {});
						});
					}
				}
				safe(syncActiveMotionCovers);
				syncDockActive();
				safe(() => windowControlsState.mount?.());
				safe(() => windowControlsState.sample?.());
			}

			// ---------------- 3. Design A Smart Floating Bottom Player Bar ----------------
			const bottomDock = document.createElement("div");
			bottomDock.id = "lcl-bottom-dock";
			bottomDock.className = "lcl-bottom-bar-wrap";
			bottomDock.dataset.visible = "0";

			const pill = document.createElement("div");
			pill.id = "lcl-future-pill";
			pill.className = "lcl-bottom-bar";

			const barLeft = document.createElement("div");
			barLeft.className = "lcl-bar-left";
			const pArt = document.createElement("img");
			pArt.className = "lcl-bar-art";
			pArt.alt = "";
			const pMeta = document.createElement("div");
			pMeta.className = "lcl-bar-meta";
			const pTitle = document.createElement("div");
			pTitle.className = "lcl-bar-title lcl-song-link";
			pTitle.title = "Open album";
			pTitle.addEventListener("click", (e) => {
				e.stopPropagation();
				const info = lclTrackInfo();
				if (info.uri || info.albumUri) safe(() => openAlbumForTrack({ trackUri: info.uri, albumUri: info.albumUri, albumName: info.album, art: info.art, artist: info.artists, closeTheaterFirst: false }));
			});
			const pArtist = document.createElement("div");
			pArtist.className = "lcl-bar-artist";
			pMeta.append(pTitle, pArtist);
			const pLike = document.createElement("button");
			pLike.type = "button";
			pLike.className = "lcl-bar-icon-btn lcl-add-btn";
			pLike.title = "Add to playlist";
			pLike.setAttribute("aria-label", "Add to playlist");
			pLike.innerHTML = LCL_ICONS.plus;
			pLike.addEventListener("click", (e) => { e.stopPropagation(); openPlaylistPicker(); });
			barLeft.append(pArt, pMeta, pLike);
			barLeft.addEventListener("click", () => { lclState.npTab = null; toggleTheater(true); });

			const barCenter = document.createElement("div");
			barCenter.className = "lcl-bar-center";
			const barBtns = document.createElement("div");
			barBtns.className = "lcl-bar-btns";
			const pShuf = document.createElement("button"); pShuf.type = "button"; pShuf.className = "lcl-bar-icon-btn lcl-shuffle-btn"; pShuf.title = "Shuffle"; pShuf.innerHTML = LCL_ICONS.shuffle;
			pShuf.addEventListener("click", (e) => { e.stopPropagation(); toggleLclShuffle(); });
			const pPrev = document.createElement("button"); pPrev.type = "button"; pPrev.className = "lcl-bar-icon-btn"; pPrev.title = "Previous"; pPrev.innerHTML = LCL_ICONS.prev;
			pPrev.addEventListener("click", (e) => { e.stopPropagation(); safe(() => Spicetify.Player?.back?.()); });
			const pPlay = document.createElement("button"); pPlay.type = "button"; pPlay.className = "lcl-bar-play-btn"; pPlay.title = "Play / Pause";
			pPlay.addEventListener("click", (e) => { e.stopPropagation(); safe(() => Spicetify.Player?.togglePlay?.()); });
			const pNext = document.createElement("button"); pNext.type = "button"; pNext.className = "lcl-bar-icon-btn"; pNext.title = "Next"; pNext.innerHTML = LCL_ICONS.next;
			pNext.addEventListener("click", (e) => { e.stopPropagation(); safe(() => Spicetify.Player?.next?.()); });
			const pRep = document.createElement("button"); pRep.type = "button"; pRep.className = "lcl-bar-icon-btn lcl-repeat-btn"; pRep.title = "Repeat"; pRep.innerHTML = LCL_ICONS.repeat;
			pRep.addEventListener("click", (e) => { e.stopPropagation(); safe(() => Spicetify.Player?.toggleRepeat?.()); setTimeout(() => safe(syncAllPlayback), 100); });
			barBtns.append(pShuf, pPrev, pPlay, pNext, pRep);

			const barProgRow = document.createElement("div");
			barProgRow.className = "lcl-bar-prog-row";
			const pCur = document.createElement("span"); pCur.className = "lcl-bar-time"; pCur.textContent = "0:00";
			const pProg = document.createElement("div"); pProg.className = "lcl-bar-prog";
			const pMiniProgBar = document.createElement("div"); pMiniProgBar.className = "lcl-bar-prog-fill";
			pProg.appendChild(pMiniProgBar);
			pProg.addEventListener("click", (e) => {
				e.stopPropagation();
				const r = pProg.getBoundingClientRect();
				const d = safePlayer(() => Spicetify.Player.getDuration(), 0);
				if (d > 0 && r.width > 0) safe(() => Spicetify.Player.seek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * d));
			});
			const pDur = document.createElement("span"); pDur.className = "lcl-bar-time"; pDur.textContent = "0:00";
			barProgRow.append(pCur, pProg, pDur);
			barCenter.append(barBtns, barProgRow);

			const barRight = document.createElement("div");
			barRight.className = "lcl-bar-right";
			const pLyricsBtn = document.createElement("button"); pLyricsBtn.type = "button"; pLyricsBtn.className = "lcl-bar-icon-btn"; pLyricsBtn.title = "SpicyLyrics"; pLyricsBtn.innerHTML = LCL_ICONS.lyrics;
			pLyricsBtn.addEventListener("click", (e) => { e.stopPropagation(); setSidePanel("lyrics"); });
			const pQueueBtn = document.createElement("button"); pQueueBtn.type = "button"; pQueueBtn.className = "lcl-bar-icon-btn"; pQueueBtn.title = "Up Next Queue"; pQueueBtn.innerHTML = LCL_ICONS.queue;
			pQueueBtn.addEventListener("click", (e) => { e.stopPropagation(); setSidePanel("queue"); });
			const pVolIcon = document.createElement("span"); pVolIcon.className = "lcl-vol-icon"; pVolIcon.innerHTML = LCL_ICONS.vol;
			const pVol = document.createElement("input"); pVol.type = "range"; pVol.className = "lcl-range lcl-bar-vol"; pVol.min = "0"; pVol.max = "100";
			pVol.value = String(Math.round(safePlayer(() => Spicetify.Player.getVolume(), 0.8) * 100));
			setRangeFill(pVol, Number(pVol.value));
			pVol.setAttribute("aria-label", "Volume");
			pVol.addEventListener("input", () => {
				setRangeFill(pVol, Number(pVol.value));
				safe(() => Spicetify.Player?.setVolume?.(Number(pVol.value) / 100));
			});
			barRight.append(pLyricsBtn, pQueueBtn, pVolIcon, pVol);

			pill.append(barLeft, barCenter, barRight);
			bottomDock.appendChild(pill);

			// ---------------- 4. Expandable Full-Screen iOS Now Playing Sheet ----------------
			const npSheet = document.createElement("div");
			npSheet.id = "lcl-theater-stage";
			npSheet.className = "lcl-np-sheet";
			npSheet.dataset.open = "0";
			npSheet.setAttribute("role", "dialog");
			npSheet.setAttribute("aria-label", "Now Playing");

			const npTop = document.createElement("div");
			npTop.className = "lcl-np-top";
			const npModePills = document.createElement("div");
			npModePills.className = "lcl-seg lcl-np-mode-pills";
			const npLyricsTab = document.createElement("button");
			npLyricsTab.type = "button";
			npLyricsTab.className = "lcl-seg-btn";
			npLyricsTab.textContent = "Lyrics";
			const npQueueTab = document.createElement("button");
			npQueueTab.type = "button";
			npQueueTab.className = "lcl-seg-btn";
			npQueueTab.textContent = "Queue";
			npModePills.append(npLyricsTab, npQueueTab);
			const npClose = document.createElement("button");
			npClose.type = "button";
			npClose.className = "lcl-icon-pill lcl-np-close";
			npClose.title = "Close (Esc)";
			npClose.setAttribute("aria-label", "Close Now Playing");
			npClose.innerHTML = LCL_ICONS.close;
			npClose.addEventListener("click", () => toggleTheater(false));
			npTop.append(npModePills, npClose);

			const npBody = document.createElement("div");
			npBody.className = "lcl-np-body";

			// Left: Art + Title + Scrubber + Transport + Volume
			const npLeft = document.createElement("div");
			npLeft.className = "lcl-np-left";
			const thArtBox = document.createElement("div");
			thArtBox.className = "lcl-np-art-box";
			const thArt = document.createElement("img");
			thArt.className = "lcl-np-art";
			thArt.alt = "";
			const thMotionVid = createMotionCoverVideo();
			thArtBox.append(thArt, thMotionVid);
			const npTitleRow = document.createElement("div");
			npTitleRow.className = "lcl-np-title-row";
			const npTitleMeta = document.createElement("div");
			npTitleMeta.className = "lcl-np-title-meta";
			const thTitle = document.createElement("h2");
			thTitle.className = "lcl-np-title lcl-song-link";
			thTitle.title = "Open album";
			thTitle.addEventListener("click", (e) => {
				e.stopPropagation();
				const info = lclTrackInfo();
				if (info.uri || info.albumUri) safe(() => openAlbumForTrack({ trackUri: info.uri, albumUri: info.albumUri, albumName: info.album, art: info.art, artist: info.artists, closeTheaterFirst: true }));
			});
			const thSub = document.createElement("p");
			thSub.className = "lcl-np-sub";
			npTitleMeta.append(thTitle, thSub);
			const thLike = document.createElement("button");
			thLike.type = "button";
			thLike.className = "lcl-np-icon-btn lcl-add-btn";
			thLike.title = "Add to playlist";
			thLike.setAttribute("aria-label", "Add to playlist");
			thLike.innerHTML = LCL_ICONS.plus;
			thLike.addEventListener("click", () => openPlaylistPicker());
			npTitleRow.append(npTitleMeta, thLike);

			const npProg = document.createElement("div");
			npProg.className = "lcl-np-prog";
			const thScrub = document.createElement("input");
			thScrub.type = "range";
			thScrub.className = "lcl-range lcl-np-scrub";
			thScrub.min = "0";
			thScrub.max = "1000";
			thScrub.value = "0";
			thScrub.addEventListener("pointerdown", () => { lclState.scrubbingTheater = true; });
			thScrub.addEventListener("input", () => setRangeFill(thScrub, Number(thScrub.value) / 10));
			thScrub.addEventListener("pointerup", () => {
				lclState.scrubbingTheater = false;
				const d = safePlayer(() => Spicetify.Player.getDuration(), 0);
				if (d > 0) safe(() => Spicetify.Player.seek((Number(thScrub.value) / 1000) * d));
			});
			thScrub.addEventListener("change", () => {
				const d = safePlayer(() => Spicetify.Player.getDuration(), 0);
				if (d > 0) safe(() => Spicetify.Player.seek((Number(thScrub.value) / 1000) * d));
			});
			const npTimes = document.createElement("div");
			npTimes.className = "lcl-np-times";
			const thCur = document.createElement("span");
			thCur.className = "lcl-mono-time";
			thCur.textContent = "0:00";
			const thRem = document.createElement("span");
			thRem.className = "lcl-mono-time";
			thRem.textContent = "-0:00";
			npTimes.append(thCur, thRem);
			npProg.append(thScrub, npTimes);

			const npTransport = document.createElement("div");
			npTransport.className = "lcl-np-transport";
			const thShuf = document.createElement("button"); thShuf.type = "button"; thShuf.className = "lcl-np-icon-btn lcl-shuffle-btn"; thShuf.title = "Shuffle"; thShuf.innerHTML = LCL_ICONS.shuffle;
			thShuf.addEventListener("click", () => toggleLclShuffle());
			const thPrev = document.createElement("button"); thPrev.type = "button"; thPrev.className = "lcl-np-skip-btn"; thPrev.title = "Previous"; thPrev.innerHTML = LCL_ICONS.prev;
			thPrev.addEventListener("click", () => safe(() => Spicetify.Player?.back?.()));
			const thPlay = document.createElement("button"); thPlay.type = "button"; thPlay.className = "lcl-np-play-btn"; thPlay.title = "Play / Pause";
			thPlay.addEventListener("click", () => safe(() => Spicetify.Player?.togglePlay?.()));
			const thNext = document.createElement("button"); thNext.type = "button"; thNext.className = "lcl-np-skip-btn"; thNext.title = "Next"; thNext.innerHTML = LCL_ICONS.next;
			thNext.addEventListener("click", () => safe(() => Spicetify.Player?.next?.()));
			const thRep = document.createElement("button"); thRep.type = "button"; thRep.className = "lcl-np-icon-btn lcl-repeat-btn"; thRep.title = "Repeat"; thRep.innerHTML = LCL_ICONS.repeat;
			thRep.addEventListener("click", () => { safe(() => Spicetify.Player?.toggleRepeat?.()); setTimeout(() => safe(syncAllPlayback), 100); });
			npTransport.append(thShuf, thPrev, thPlay, thNext, thRep);

			const npVolRow = document.createElement("div");
			npVolRow.className = "lcl-np-vol-row";
			const npVolIcon = document.createElement("span");
			npVolIcon.className = "lcl-vol-icon";
			npVolIcon.innerHTML = LCL_ICONS.vol;
			const thVol = document.createElement("input");
			thVol.type = "range";
			thVol.className = "lcl-range lcl-np-vol";
			thVol.min = "0";
			thVol.max = "100";
			thVol.value = String(Math.round(safePlayer(() => Spicetify.Player.getVolume(), 0.8) * 100));
			setRangeFill(thVol, Number(thVol.value));
			thVol.addEventListener("input", () => {
				setRangeFill(thVol, Number(thVol.value));
				safe(() => Spicetify.Player?.setVolume?.(Number(thVol.value) / 100));
			});
			npVolRow.append(npVolIcon, thVol);

			npLeft.append(thArtBox, npTitleRow, npProg, npTransport, npVolRow);

			// Right: Optional SpicyLyrics | Up Next (Hidden when unselected -> Centered Stage!)
			const npRight = document.createElement("div");
			npRight.className = "lcl-np-right";
			npRight.hidden = true;
			npBody.classList.add("is-centered");

			const npLyricsPane = document.createElement("div");
			npLyricsPane.id = "lcl-np-lyrics";
			npLyricsPane.className = "lcl-np-lyrics-pane";
			npLyricsPane.setAttribute("data-npv-root", "1");
			npLyricsPane.hidden = true;
			const npQueuePane = document.createElement("div");
			npQueuePane.id = "lcl-np-queue";
			npQueuePane.className = "lcl-np-queue-pane";
			npQueuePane.hidden = true;

			npRight.append(npLyricsPane, npQueuePane);
			npBody.append(npLeft, npRight);
			npSheet.append(npTop, npBody);
			npSheet.dataset.idle = "0";

			// Persistent Non-Full-Screen Floating Right Side Panel (Lyrics | Up Next)
			const sidePanel = document.createElement("aside");
			sidePanel.id = "lcl-side-panel";
			sidePanel.className = "lcl-side-panel";
			sidePanel.dataset.open = "0";
			sidePanel.setAttribute("aria-label", "Lyrics and Queue Panel");

			const sideHead = document.createElement("div");
			sideHead.className = "lcl-side-head";
			const sideSeg = document.createElement("div");
			sideSeg.className = "lcl-seg";
			const sideLyricsTab = document.createElement("button");
			sideLyricsTab.type = "button";
			sideLyricsTab.className = "lcl-seg-btn";
			sideLyricsTab.textContent = "Lyrics";
			const sideQueueTab = document.createElement("button");
			sideQueueTab.type = "button";
			sideQueueTab.className = "lcl-seg-btn";
			sideQueueTab.textContent = "Queue";
			sideSeg.append(sideLyricsTab, sideQueueTab);
			const sideClose = document.createElement("button");
			sideClose.type = "button";
			sideClose.className = "lcl-side-close";
			sideClose.title = "Close panel";
			sideClose.setAttribute("aria-label", "Close panel");
			sideClose.innerHTML = LCL_ICONS.close;
			sideClose.addEventListener("click", () => setSidePanel(null));
			sideHead.append(sideSeg, sideClose);

			const sideLyricsPane = document.createElement("div");
			sideLyricsPane.id = "lcl-side-lyrics";
			sideLyricsPane.className = "lcl-side-lyrics";
			sideLyricsPane.setAttribute("data-npv-root", "1");
			sideLyricsPane.hidden = true;
			const sideQueuePane = document.createElement("div");
			sideQueuePane.id = "lcl-side-queue";
			sideQueuePane.className = "lcl-side-queue";
			sideQueuePane.hidden = true;
			sidePanel.append(sideHead, sideLyricsPane, sideQueuePane);

			let spicyDomRecord = null;
			let spicyRetryTimer = 0;
			let spicyFallbackTimer = 0;
			let spicyWakeObserver = null;
			let spicyObserverTimeout = 0;
			let spicyBackdropObserver = null;
			let spicyPrewarmTimer = 0;
			let spicyPrewarmAttempts = 0;
			let spicyRouteTriggered = false;
			let spicyRoutePrev = "/";
			let spicyNpvTriggered = false;

			function pauseDisplacedCanvasVideos() {
				const backdropEl = document.getElementById("lm-backdrop");
				const scopes = document.querySelectorAll?.("#SpicyLyricsPage, #SpicyLyricsNPVCard, .Root__top-container") || [];
				for (const scope of scopes) {
					const vids = scope?.querySelectorAll?.("video") || [];
					for (const v of vids) {
						if (backdropEl?.contains?.(v)) continue;
						try { v.muted = true; } catch {}
						try { v.pause?.(); } catch {}
					}
				}
			}

			function bindBackdropKeepAlive() {
				if (spicyBackdropObserver || typeof MutationObserver !== "function") return;
				const backdropEl = document.getElementById("lm-backdrop");
				if (!backdropEl) return;
				try {
					spicyBackdropObserver = new MutationObserver(() => {
						if (!lclState.portal && backdropEl.classList?.contains?.("lm-canvas-spicy-hidden")) {
							safe(keepCanvasAliveOverLauncher);
						}
					});
					spicyBackdropObserver.observe(backdropEl, { attributes: true, attributeFilter: ["class"] });
				} catch {
					spicyBackdropObserver = null;
				}
			}

			function keepCanvasAliveOverLauncher() {
				if (lclState.portal) return;
				try {
					bindBackdropKeepAlive();
					pauseDisplacedCanvasVideos();
					const backdropEl = document.getElementById("lm-backdrop");
					let wasSuppressed = false;
					if (typeof canvasState !== "undefined" && canvasState) {
						if (canvasState.spicyOpen || canvasState.sidebarPaused) {
							wasSuppressed = true;
							canvasState.spicyOpen = false;
							canvasState.sidebarPaused = false;
						}
					}
					if (backdropEl?.classList?.contains?.("lm-canvas-spicy-hidden")) {
						wasSuppressed = true;
						backdropEl.classList.remove("lm-canvas-spicy-hidden");
					}
					if (!wasSuppressed) return;
					if (typeof syncCanvasPlayback === "function") safe(syncCanvasPlayback);
					const cur = typeof currentItem === "function" ? currentItem() : null;
					const curUri = cur?.uri || null;
					if (
						curUri &&
						typeof backgroundMode === "function" &&
						backgroundMode() === "canvas" &&
						typeof canvasState !== "undefined" &&
						canvasState &&
						!canvasState.abort &&
						canvasState.loadedUri !== curUri &&
						typeof loadCanvasForItem === "function"
					) {
						safe(() => loadCanvasForItem(cur));
					}
				} catch {}
			}

			function prepareInstantBackdropTransition(item) {
				if (lclState.portal) return;
				try {
					const mode = typeof backgroundMode === "function" ? backgroundMode() : "canvas";
					const meta = item?.metadata || {};
					const isAd = meta.is_advertisement === "true" || item?.type === "ad";
					const curUri = isAd ? null : (item?.uri || null);
					const quickArt = isAd ? null : (typeof artworkUrl === "function" ? artworkUrl(meta.image_small_url || meta.image_url) : (meta.image_small_url || meta.image_url || ""));

					// Keep Fluid / Animated Kawarp crossfade snappy unless the user chose Custom profile
					if (typeof state !== "undefined" && state?.kawarp && !state.kawarp.disposed) {
						const isCustom = typeof perfProfile === "function" && perfProfile() === "custom";
						if (!isCustom) state.kawarp.transitionDuration = 380;
					}

					if (mode === "canvas" && typeof canvasState !== "undefined" && canvasState) {
						const sameTrackLoaded = Boolean(curUri && canvasState.active && canvasState.loadedUri === curUri);
						if (!sameTrackLoaded) {
							// Check two fast exceptions where keeping the live video is seamless:
							// 1. Same-album Motion Artwork already playing
							let keepSameAlbumMotion = false;
							if (canvasState.active && canvasState.source === "motion" && canvasState.loadedUpc && typeof extractAlbumId === "function" && typeof motionUpcCache !== "undefined") {
								const nextAlbId = extractAlbumId(item);
								if (nextAlbId && motionUpcCache.get(nextAlbId) === canvasState.loadedUpc) keepSameAlbumMotion = true;
							}
							// 2. Target track's Canvas is already in RAM cache (crossfades in <80ms)
							let hasCachedCanvas = false;
							if (curUri && typeof getCachedCanvas === "function" && typeof resolveCanvasTargetWidth === "function") {
								const tw = resolveCanvasTargetWidth();
								const qTag = tw === Infinity ? "max" : String(tw);
								hasCachedCanvas = Boolean(getCachedCanvas(curUri + "@" + qTag));
							}

							if (!keepSameAlbumMotion && !hasCachedCanvas) {
								const host = (typeof backdrop === "function" ? backdrop() : null) || document.getElementById("lm-backdrop");
								if (canvasState.active || canvasState.covering || host?.classList?.contains?.("lm-canvas-active")) {
									canvasState.active = false;
									canvasState.covering = false;
									host?.classList?.remove?.("lm-canvas-active");
									const oldVid = Array.isArray(canvasState.videos) ? canvasState.videos[canvasState.slot] : null;
									if (oldVid) {
										oldVid.classList?.remove?.("is-visible");
										try { oldVid.pause?.(); } catch {}
									}
								}
								if (quickArt && typeof showBackdrop === "function") {
									if (typeof setKawarpActive === "function") safe(() => setKawarpActive(false));
									safe(() => showBackdrop(quickArt));
								}
							}
						}
					} else if (mode === "classic" && quickArt && typeof showBackdrop === "function") {
						safe(() => showBackdrop(quickArt));
					}
				} catch {}
			}

			function clearSpicyRetry() {
				if (spicyRetryTimer) {
					clearTimeout(spicyRetryTimer);
					spicyRetryTimer = 0;
				}
				if (spicyFallbackTimer) {
					clearTimeout(spicyFallbackTimer);
					spicyFallbackTimer = 0;
				}
				if (spicyWakeObserver) {
					try { spicyWakeObserver.disconnect(); } catch {}
					spicyWakeObserver = null;
				}
				if (spicyObserverTimeout) {
					clearTimeout(spicyObserverTimeout);
					spicyObserverTimeout = 0;
				}
			}

			function isActiveLyricsPane(pane) {
				if (!pane) return false;
				if (lclState.theaterOpen && lclState.npTab === "lyrics") return pane === npLyricsPane;
				if (!lclState.theaterOpen && lclState.sideTab === "lyrics") return pane === sideLyricsPane;
				return false;
			}

			function findSpicyLyricsPage() {
				if (spicyDomRecord?.node && !spicyDomRecord.node.isConnected) {
					spicyDomRecord = null;
				}
				return document.getElementById("SpicyLyricsPage")
					|| document.querySelector?.("#SpicyLyricsNPVCard .CardBody #SpicyLyricsPage")
					|| null;
			}

			function wakeSpicyLyricsEngine(allowRouteFallback = false) {
				if (findSpicyLyricsPage()) return true;
				const card = document.getElementById("SpicyLyricsNPVCard");
				if (card) {
					if (card.classList.contains("Collapsed") && !lclState.spicyCardToggleClicked) {
						const toggleBtn = card.querySelector("#NPVCardToggle");
						if (toggleBtn) {
							lclState.spicyCardToggleClicked = true;
							safe(() => toggleBtn.click());
						}
					}
					return false;
				}
				const npvBtn = document.querySelector?.('button[data-testid="control-button-npv"]');
				const npvEl = document.querySelector?.("aside.NowPlayingView, aside#Desktop_PanelContainer_Id");
				if (npvBtn && !spicyNpvTriggered && (npvBtn.getAttribute("aria-pressed") === "false" || !npvEl)) {
					spicyNpvTriggered = true;
					lclState.activeLyricsMeta.npvTriggered = true;
					safe(() => npvBtn.click());
					return false;
				}
				if (allowRouteFallback && isSpicyLyricsInstalled() && !spicyRouteTriggered && Spicetify.Platform?.History?.push) {
					const curPath = Spicetify.Platform.History.location?.pathname || "/";
					if (curPath !== "/SpicyLyrics") {
						spicyRoutePrev = curPath;
						spicyRouteTriggered = true;
						safe(() => Spicetify.Platform.History.push({ pathname: "/SpicyLyrics" }));
					}
				}
				return false;
			}

			function releaseSpicyLyricsDom() {
				clearSpicyRetry();
				if (spicyDomRecord?.node) {
					try {
						const { node, origParent, origNext } = spicyDomRecord;
						if (node.parentNode) node.parentNode.dataset.spicyHosted = "0";
						if (origParent && origParent.isConnected) {
							if (origNext && origNext.parentNode === origParent) origParent.insertBefore(node, origNext);
							else origParent.appendChild(node);
						}
					} catch {}
					spicyDomRecord = null;
				}
				// Keep /SpicyLyrics warm in hidden container while inside Soft Studio so reopening Lyrics is 0ms!
				if (spicyRouteTriggered && lclState.portal) {
					spicyRouteTriggered = false;
					if (Spicetify.Platform?.History?.location?.pathname === "/SpicyLyrics") {
						safe(() => Spicetify.Platform.History.push({ pathname: spicyRoutePrev || "/" }));
					}
				}
				lclState.activeLyricsMeta.spicyHosted = false;
				lclState.activeLyricsMeta.spicyMode = null;
			}

			function mountSpicyLyricsIfAvailable(targetPane) {
				if (!targetPane || lclState.portal) return false;
				if (spicyDomRecord?.node && !spicyDomRecord.node.isConnected) {
					spicyDomRecord = null;
				}
				const node = (spicyDomRecord?.node?.isConnected ? spicyDomRecord.node : null) || findSpicyLyricsPage();
				if (!node) return false;
				clearSpicyRetry();
				const mode = node.classList.contains("CardMode") ? "card" : "page";
				if (!spicyDomRecord || spicyDomRecord.node !== node) {
					spicyDomRecord = { node, origParent: node.parentNode, origNext: node.nextSibling || null, mode };
				}
				if (node.parentNode !== targetPane) {
					if (node.parentNode && node.parentNode.dataset?.spicyHosted === "1") {
						node.parentNode.dataset.spicyHosted = "0";
					}
					targetPane.textContent = "";
					targetPane.appendChild(node);
				}
				targetPane.dataset.spicyHosted = "1";
				lclState.activeLyricsMeta = {
					source: "SpicyLyrics",
					type: mode === "card" ? "CardMode" : "PageMode",
					spicyInstalled: true,
					spicyHosted: true,
					spicyMode: mode,
					npvTriggered: spicyNpvTriggered,
				};
				keepCanvasAliveOverLauncher();
				return true;
			}

			function prewarmSpicyLyrics() {
				if (spicyPrewarmTimer) {
					clearTimeout(spicyPrewarmTimer);
					spicyPrewarmTimer = 0;
				}
				if (lclState.portal || findSpicyLyricsPage()) return;
				if (!isSpicyLyricsInstalled()) {
					if (spicyPrewarmAttempts < 3) {
						spicyPrewarmAttempts++;
						spicyPrewarmTimer = setTimeout(() => safe(prewarmSpicyLyrics), 250);
					}
					return;
				}
				// Attempt NPV card first; if still unmounted on attempt >= 1, silently pre-mount /SpicyLyrics route too
				wakeSpicyLyricsEngine(spicyPrewarmAttempts >= 1);
				if (!findSpicyLyricsPage() && spicyPrewarmAttempts < 3) {
					spicyPrewarmAttempts++;
					spicyPrewarmTimer = setTimeout(() => safe(prewarmSpicyLyrics), spicyPrewarmAttempts === 1 ? 180 : 320);
				}
			}

			function scheduleSpicyLyricsWake(targetPane, attempt = 0) {
				clearSpicyRetry();
				if (lclState.portal || !isActiveLyricsPane(targetPane)) return;
				if (mountSpicyLyricsIfAvailable(targetPane)) {
					syncTimers();
					return;
				}
				if (attempt === 0) wakeSpicyLyricsEngine(false);
				if (typeof MutationObserver === "function" && document.body) {
					try {
						spicyWakeObserver = new MutationObserver(() => {
							if (lclState.portal || !isActiveLyricsPane(targetPane)) {
								clearSpicyRetry();
								return;
							}
							const card = document.getElementById("SpicyLyricsNPVCard");
							if (card && card.classList.contains("Collapsed") && !lclState.spicyCardToggleClicked) {
								const toggleBtn = card.querySelector("#NPVCardToggle");
								if (toggleBtn) {
									lclState.spicyCardToggleClicked = true;
									safe(() => toggleBtn.click());
								}
							}
							if (findSpicyLyricsPage()) {
								if (mountSpicyLyricsIfAvailable(targetPane)) {
									clearSpicyRetry();
									syncTimers();
								}
							}
						});
						spicyWakeObserver.observe(document.body, { childList: true, subtree: true });
						spicyObserverTimeout = setTimeout(() => {
							if (spicyWakeObserver) {
								try { spicyWakeObserver.disconnect(); } catch {}
								spicyWakeObserver = null;
							}
							spicyObserverTimeout = 0;
						}, 6000);
					} catch {
						spicyWakeObserver = null;
					}
					const npvBtnNow = document.querySelector?.('button[data-testid="control-button-npv"]');
					const noNpvCard = !document.getElementById("SpicyLyricsNPVCard");
					if (noNpvCard && (!npvBtnNow || npvBtnNow.getAttribute("aria-pressed") === "true")) {
						wakeSpicyLyricsEngine(true);
					} else {
						spicyFallbackTimer = setTimeout(() => {
							spicyFallbackTimer = 0;
							if (!lclState.portal && isActiveLyricsPane(targetPane) && !findSpicyLyricsPage()) {
								wakeSpicyLyricsEngine(true);
							}
						}, 100);
					}
					spicyRetryTimer = setTimeout(() => {
						clearSpicyRetry();
						if (isActiveLyricsPane(targetPane) && targetPane.dataset.spicyHosted !== "1") {
							renderFallbackLyricsIntoPane(targetPane, false);
						}
					}, 700);
					return;
				}
				if (attempt === 2) wakeSpicyLyricsEngine(true);
				const delays = [40, 120, 260, 450];
				if (attempt < delays.length) {
					spicyRetryTimer = setTimeout(() => {
						spicyRetryTimer = 0;
						scheduleSpicyLyricsWake(targetPane, attempt + 1);
					}, delays[attempt]);
					return;
				}
				if (isActiveLyricsPane(targetPane) && targetPane.dataset.spicyHosted !== "1") {
					renderFallbackLyricsIntoPane(targetPane, false);
				}
			}

			function renderQueueIntoPane(pane) {
				if (!pane) return;
				pane.textContent = "";
				const isSide = pane === sideQueuePane;
				const isTheater = pane === npQueuePane;
				const items = lclQueueNext(30);
				const countLabel = items.length ? (items.length + (items.length === 1 ? " song" : " songs")) : "";

				if (isSide) {
					const info = lclTrackInfo();
					if (info.uri || info.title !== "Not Playing") {
						const nowHead = document.createElement("div");
						nowHead.className = "lcl-q-section-head lcl-q-now-head";
						const nowLbl = document.createElement("span");
						nowLbl.className = "lcl-q-section-label";
						nowLbl.textContent = "Now Playing";
						nowHead.appendChild(nowLbl);

						const nowCard = document.createElement("div");
						nowCard.className = "lcl-q-now-card";
						nowCard.setAttribute("role", "button");
						nowCard.tabIndex = 0;
						nowCard.dataset.trackUri = info.uri || "";
						const nImg = document.createElement("img");
						nImg.className = "lcl-q-now-img";
						nImg.alt = "";
						if (info.art) nImg.src = info.art;
						const nTx = document.createElement("div");
						nTx.className = "lcl-q-now-tx";
						const nTitle = document.createElement("div");
						nTitle.className = "lcl-q-now-title";
						nTitle.textContent = info.title || "Now Playing";
						const nArtist = document.createElement("div");
						nArtist.className = "lcl-q-now-artist";
						renderArtistLinks(nArtist, (Array.isArray(info.artistList) && info.artistList.length) ? info.artistList : info.artists, {
							stopProp: true,
						});
						nTx.append(nTitle, nArtist);
						const nViz = document.createElement("div");
						nViz.className = "lcl-q-now-viz";
						nViz.appendChild(createMiniVizEl("", 3));
						nowCard.append(nImg, nTx, nViz);
						const openNowAlbum = () => {
							if (info.uri || info.albumUri) {
								safe(() => openAlbumForTrack({ trackUri: info.uri, albumUri: info.albumUri, albumName: info.album, art: info.art, artist: info.artists }));
							}
						};
						nowCard.addEventListener("click", openNowAlbum);
						nowCard.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openNowAlbum(); } });
						pane.append(nowHead, nowCard);
					}

					const upHead = document.createElement("div");
					upHead.className = "lcl-q-section-head lcl-q-upnext-head";
					const upLbl = document.createElement("span");
					upLbl.className = "lcl-q-section-label";
					upLbl.textContent = "Up Next";
					upHead.appendChild(upLbl);
					if (countLabel) {
						const upCnt = document.createElement("span");
						upCnt.className = "lcl-q-section-count";
						upCnt.textContent = countLabel;
						upHead.appendChild(upCnt);
					}
					pane.appendChild(upHead);
				} else if (isTheater) {
					const thHead = document.createElement("div");
					thHead.className = "lcl-np-q-head";
					const thHeading = document.createElement("span");
					thHeading.className = "lcl-np-q-heading";
					thHeading.textContent = "Up Next";
					thHead.appendChild(thHeading);
					if (items.length) {
						const totalMin = Math.round(items.reduce((acc, x) => acc + (Number(x.durationMs) || 0), 0) / 60000);
						const sum = document.createElement("span");
						sum.className = "lcl-np-q-meta-summary";
						sum.textContent = countLabel + (totalMin > 0 ? (" · " + totalMin + " min") : "");
						thHead.appendChild(sum);
					}
					pane.appendChild(thHead);
				}

				if (!items.length) {
					const em = document.createElement("div");
					em.className = "lcl-np-empty";
					em.textContent = "Your queue is empty.";
					pane.appendChild(em);
					return;
				}
				const curUri = safePlayer(() => currentItem()?.uri, "") || "";
				for (const it of items) {
					const row = document.createElement("div");
					row.setAttribute("role", "button");
					row.tabIndex = 0;
					row.className = "lcl-np-q-row" + (curUri && it.uri === curUri ? " is-active" : "") + (it.provider === "queue" ? " is-queued" : "");
					row.dataset.trackUri = it.uri || "";
					const img = document.createElement("img");
					img.className = "lcl-np-q-img";
					img.alt = "";
					if (it.art) img.src = it.art;
					const tx = document.createElement("div");
					tx.className = "lcl-np-q-tx";
					const t = document.createElement("div");
					t.className = "lcl-np-q-title";
					t.textContent = it.title;
					const a = document.createElement("div");
					a.className = "lcl-np-q-artist";
					renderArtistLinks(a, (Array.isArray(it.artists) && it.artists.length) ? it.artists : it.artist, {
						closeTheaterFirst: isTheater,
						stopProp: true,
					});
					tx.append(t, a);
					const right = document.createElement("div");
					right.className = "lcl-np-q-right";
					if (it.provider === "queue") {
						const pill = document.createElement("span");
						pill.className = "lcl-q-pill";
						pill.textContent = "Queued";
						right.appendChild(pill);
					}
					if (isTheater && Number(it.durationMs) > 0) {
						const dur = document.createElement("span");
						dur.className = "lcl-np-q-dur";
						dur.textContent = formatMs(it.durationMs);
						right.appendChild(dur);
					}
					const remBtn = document.createElement("button");
					remBtn.type = "button";
					remBtn.className = "lcl-q-remove";
					remBtn.title = "Remove from queue";
					remBtn.setAttribute("aria-label", "Remove " + (it.title || "track") + " from queue");
					remBtn.innerHTML = LCL_ICONS.queueRemove;
					remBtn.addEventListener("click", (e) => {
						e.stopPropagation();
						safe(() => removeTrackFromQueue(it));
					});
					right.appendChild(remBtn);
					row.append(img, tx, right);
					row.addEventListener("click", () => safe(() => playQueueEntry(it)));
					row.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); safe(() => playQueueEntry(it)); } });
					pane.appendChild(row);
				}
			}

			function renderFallbackLyricsIntoPane(pane, connecting = false) {
				if (!pane) return;
				pane.dataset.spicyHosted = "0";
				pane.textContent = "";
				const lines = lclState.activeLyrics;
				if (!Array.isArray(lines) || !lines.length) {
					const em = document.createElement("div");
					em.className = "lcl-np-empty";
					const txt = document.createElement("div");
					txt.textContent = connecting ? "Connecting to SpicyLyrics…" : "No synced lyrics for this track.";
					const btn = document.createElement("button");
					btn.type = "button";
					btn.className = "lcl-tonal-btn";
					btn.textContent = "View Up Next";
					btn.addEventListener("click", () => {
						if (pane === sideLyricsPane) setSidePanel("queue");
						else setNpTab("queue");
					});
					em.append(txt, btn);
					pane.appendChild(em);
					return;
				}
				const srcBar = document.createElement("div");
				srcBar.className = "lcl-sl-source";
				const srcTxt = document.createElement("span");
				srcTxt.textContent = (lclState.activeLyricsMeta?.source || "SpicyLyrics") + (lclState.activeLyricsMeta?.type === "Syllable" ? " · Syllable Sync" : " · Synced");
				srcBar.appendChild(srcTxt);
				pane.appendChild(srcBar);

				lines.forEach((line, i) => {
					const b = document.createElement("button");
					b.type = "button";
					b.className = "lcl-lyric-line";
					b.dataset.idx = String(i);
					if (Array.isArray(line.words) && line.words.length) {
						const wrap = document.createElement("span");
						wrap.className = "lcl-lyric-txt lcl-sl-words";
						line.words.forEach((w, wi) => {
							const sp = document.createElement("span");
							sp.className = "lcl-sl-word";
							sp.dataset.s = String(w.startMs);
							sp.dataset.e = String(w.endMs || (w.startMs + 350));
							sp.textContent = (wi > 0 && !line.words[wi - 1].part && !/^\s/.test(w.text) ? " " : "") + w.text;
							wrap.appendChild(sp);
						});
						b.appendChild(wrap);
					} else {
						const tx = document.createElement("span");
						tx.className = "lcl-lyric-txt";
						tx.textContent = line.text;
						b.appendChild(tx);
					}
					b.addEventListener("click", () => {
						safe(() => Spicetify.Player?.seek?.(line.ms));
						updateLyricsDisplay(true);
					});
					pane.appendChild(b);
				});
			}

			function renderLyricsIntoPane(pane) {
				if (!pane) return;
				if (mountSpicyLyricsIfAvailable(pane)) return;
				const installed = isSpicyLyricsInstalled();
				lclState.activeLyricsMeta.spicyInstalled = installed;
				const waking = installed && isActiveLyricsPane(pane);
				renderFallbackLyricsIntoPane(pane, waking && !lclState.activeLyrics?.length);
				if (waking) scheduleSpicyLyricsWake(pane, 0);
			}

			function renderNpLyricsLines() {
				if (lclState.theaterOpen && lclState.npTab === "lyrics") renderLyricsIntoPane(npLyricsPane);
				if (lclState.sideTab === "lyrics") renderLyricsIntoPane(sideLyricsPane);
			}

			function syncActiveLyricsHost() {
				if (lclState.theaterOpen && lclState.npTab === "lyrics") {
					renderLyricsIntoPane(npLyricsPane);
				} else if (!lclState.theaterOpen && lclState.sideTab === "lyrics") {
					renderLyricsIntoPane(sideLyricsPane);
				} else {
					releaseSpicyLyricsDom();
				}
			}

			function setNpTab(tab, forceSet = false) {
				const next = (!forceSet && tab === lclState.npTab) ? null : tab;
				lclState.npTab = next;
				npLyricsTab.classList.toggle("is-active", next === "lyrics");
				npQueueTab.classList.toggle("is-active", next === "queue");
				npRight.hidden = !next;
				npBody.classList.toggle("is-centered", !next);
				npLyricsPane.hidden = next !== "lyrics";
				npQueuePane.hidden = next !== "queue";
				if (next === "queue") { renderQueueIntoPane(npQueuePane); safe(refreshLclQueue); }
				syncActiveLyricsHost();
				if (next === "lyrics") updateLyricsDisplay(true);
				syncTimers();
			}
			npLyricsTab.addEventListener("click", () => setNpTab("lyrics"));
			npQueueTab.addEventListener("click", () => setNpTab("queue"));

			function setSidePanel(tab) {
				const next = (tab === lclState.sideTab) ? null : tab;
				lclState.sideTab = next;
				const open = Boolean(next);
				sidePanel.dataset.open = open ? "1" : "0";
				osShell.dataset.sideOpen = open ? "1" : "0";
				sideLyricsTab.classList.toggle("is-active", next === "lyrics");
				sideQueueTab.classList.toggle("is-active", next === "queue");
				sideLyricsPane.hidden = next !== "lyrics";
				sideQueuePane.hidden = next !== "queue";
				heroLyricsBtn.classList.toggle("is-active", next === "lyrics");
				pLyricsBtn.classList.toggle("is-active", next === "lyrics");
				pQueueBtn.classList.toggle("is-active", next === "queue");
				upNextMore.classList.toggle("is-active", next === "queue");
				if (next === "queue") { renderQueueIntoPane(sideQueuePane); safe(refreshLclQueue); }
				syncActiveLyricsHost();
				keepCanvasAliveOverLauncher();
				if (next === "lyrics") updateLyricsDisplay(true);
				syncTimers();
			}
			sideLyricsTab.addEventListener("click", () => setSidePanel("lyrics"));
			sideQueueTab.addEventListener("click", () => setSidePanel("queue"));

			function renderNpQueue() {
				if (lclState.theaterOpen && lclState.npTab === "queue") renderQueueIntoPane(npQueuePane);
				if (lclState.sideTab === "queue") renderQueueIntoPane(sideQueuePane);
			}

			// ---------------- 5. Instant Spotlight Palette (Ctrl+K, 0ms Animation) ----------------
			const spotOverlay = document.createElement("div");
			spotOverlay.id = "lcl-spotlight";
			spotOverlay.className = "lcl-spotlight-overlay";
			spotOverlay.hidden = true;
			const spotBox = document.createElement("div");
			spotBox.className = "lcl-spotlight-box";
			const spotHead = document.createElement("div");
			spotHead.className = "lcl-spot-head";
			const spotIcon = document.createElement("span");
			spotIcon.className = "lcl-spot-icon";
			spotIcon.innerHTML = LCL_ICONS.search;
			const spotInput = document.createElement("input");
			spotInput.type = "text";
			spotInput.className = "lcl-clean-input lcl-spot-input";
			spotInput.placeholder = "Jump to songs, playlists, albums, or settings…";
			const spotEsc = document.createElement("button");
			spotEsc.type = "button";
			spotEsc.className = "lcl-spot-esc";
			spotEsc.textContent = "Esc";
			spotEsc.addEventListener("click", () => closeSpotlight());
			spotHead.append(spotIcon, spotInput, spotEsc);
			const spotList = document.createElement("div");
			spotList.className = "lcl-spot-list";
			spotBox.append(spotHead, spotList);
			spotOverlay.appendChild(spotBox);
			spotOverlay.addEventListener("click", (e) => { if (e.target === spotOverlay) closeSpotlight(); });

			function buildSpotlightCommands() {
				const cmds = [
					{ group: "Go", label: "Listen", hint: "Home", run: () => { toggleTheater(false); setPortal(false); openView("home"); } },
					{ group: "Go", label: "Library (All Playlists & Albums)", hint: "View", run: () => { toggleTheater(false); setPortal(false); openView("library", { filter: "all" }); } },
					{ group: "Go", label: "Search & Genres", hint: "View", run: () => { toggleTheater(false); setPortal(false); openView("explore"); } },
					{ group: "Go", label: "Now Playing Stage", hint: "Shift+T", run: () => { lclState.npTab = null; toggleTheater(true); } },
					{ group: "Go", label: "SpicyLyrics Side Panel", hint: "Panel", run: () => setSidePanel("lyrics") },
					{ group: "Go", label: "Up Next Queue Panel", hint: "Panel", run: () => setSidePanel("queue") },
					{ group: "App", label: "All Settings…", hint: "GlassCanvas", run: () => openSettings() },
					{ group: "Play", label: "Add Current Track to Playlist…", hint: "Picker", run: () => openPlaylistPicker() },
					{ group: "App", label: lclState.portal ? "Return to Soft Studio" : "Native Spotify View", hint: "Portal", run: () => setPortal(!lclState.portal) },
					{ group: "Play", label: safePlayer(() => Spicetify.Player.isPlaying(), false) ? "Pause" : "Resume", hint: "Player", run: () => Spicetify.Player?.togglePlay?.() },
					{ group: "Play", label: "Next Track", hint: "Player", run: () => Spicetify.Player?.next?.() },
					{ group: "Play", label: "Previous Track", hint: "Player", run: () => Spicetify.Player?.back?.() },
				];
				for (const [id, name] of PERF_MODES) cmds.push({ group: "Profile", label: name, hint: perfProfile() === id ? "Active" : "Switch", run: () => setPerfProfile(id) });
				for (const [id, name] of BG_MODES) cmds.push({ group: "Backdrop", label: name, hint: backgroundMode() === id ? "Active" : "Switch", run: () => setBackgroundMode(id) });
				for (const [id, name] of PANEL_MODES) cmds.push({ group: "Glass", label: name, hint: panelsMode() === id ? "Active" : "Switch", run: () => setPanelsMode(id) });
				for (const [id, name] of APPEARANCE_MODES) cmds.push({ group: "Theme", label: name, hint: appearanceMode() === id ? "Active" : "Switch", run: () => setAppearanceMode(id) });
				for (const pl of lclState.playlists) cmds.push({ group: "Playlist", label: pl.name, hint: "Open", run: () => { toggleTheater(false); setPortal(false); openView("detail", { type: "playlist", uri: pl.uri, name: pl.name, image: pl.image, subtitle: "Playlist" }); } });
				for (const al of lclState.albums) cmds.push({ group: "Album", label: al.name, hint: al.subtitle || "Album", run: () => { toggleTheater(false); setPortal(false); openView("detail", { type: "album", uri: al.uri, name: al.name, image: al.image, subtitle: al.subtitle }); } });
				return cmds;
			}

			// ---------------- Playlist Picker Modal ----------------
			const pickerOverlay = document.createElement("div");
			pickerOverlay.id = "lcl-playlist-picker";
			pickerOverlay.className = "lcl-picker-overlay";
			pickerOverlay.hidden = true;
			pickerOverlay.setAttribute("role", "dialog");
			pickerOverlay.setAttribute("aria-label", "Add to Playlist");

			const pickerBox = document.createElement("div");
			pickerBox.className = "lcl-picker-box";
			const pickerHead = document.createElement("div");
			pickerHead.className = "lcl-picker-head";
			const pickerArt = document.createElement("img");
			pickerArt.className = "lcl-picker-art";
			pickerArt.alt = "";
			const pickerMeta = document.createElement("div");
			pickerMeta.className = "lcl-picker-meta";
			const pickerTitle = document.createElement("div");
			pickerTitle.className = "lcl-picker-title";
			const pickerSub = document.createElement("div");
			pickerSub.className = "lcl-picker-sub";
			pickerMeta.append(pickerTitle, pickerSub);
			const pickerClose = document.createElement("button");
			pickerClose.type = "button";
			pickerClose.className = "lcl-side-close";
			pickerClose.title = "Close (Esc)";
			pickerClose.setAttribute("aria-label", "Close playlist picker");
			pickerClose.innerHTML = LCL_ICONS.close;
			pickerClose.addEventListener("click", () => closePlaylistPicker());
			pickerHead.append(pickerArt, pickerMeta, pickerClose);

			const pickerSearchWrap = document.createElement("div");
			pickerSearchWrap.className = "lcl-picker-search";
			const pickerSearchIcon = document.createElement("span");
			pickerSearchIcon.className = "lcl-spot-icon";
			pickerSearchIcon.innerHTML = LCL_ICONS.search;
			const pickerInput = document.createElement("input");
			pickerInput.type = "text";
			pickerInput.className = "lcl-clean-input lcl-picker-input";
			pickerInput.placeholder = "Find a playlist…";
			pickerInput.setAttribute("aria-label", "Filter playlists");
			pickerSearchWrap.append(pickerSearchIcon, pickerInput);

			const pickerStatus = document.createElement("div");
			pickerStatus.className = "lcl-picker-status";
			pickerStatus.hidden = true;

			const pickerList = document.createElement("div");
			pickerList.className = "lcl-picker-list";
			pickerBox.append(pickerHead, pickerSearchWrap, pickerStatus, pickerList);
			pickerOverlay.appendChild(pickerBox);
			pickerOverlay.addEventListener("click", (e) => { if (e.target === pickerOverlay) closePlaylistPicker(); });

			function getKnownPlaylistsForTrack(trackUri) {
				const out = new Set();
				if (!trackUri) return out;
				for (const [plUri, rec] of lclState.playlistTrackCache.entries()) {
					if (rec?.uris?.has(trackUri)) out.add(plUri);
				}
				for (const pl of lclState.libIndex?.playlists || []) {
					if (!pl?.uri || lclState.playlistTrackCache.has(pl.uri)) continue;
					if (Array.isArray(pl.tracks) && pl.tracks.some((t) => t?.uri === trackUri)) out.add(pl.uri);
				}
				const addedSet = lclState.addedTrackMap.get(trackUri);
				if (addedSet) {
					for (const plUri of addedSet) out.add(plUri);
				}
				return out;
			}

			async function fetchPlaylistMembershipEntry(plUri) {
				if (!plUri) return null;
				const cached = lclState.playlistTrackCache.get(plUri);
				if (cached && Date.now() - cached.at < 90000) return cached;
				const entry = { at: Date.now(), uris: new Set(), uids: new Map() };
				try {
					const fetched = await fetchAllPlaylistItems(plUri, { maxItems: 10000 });
					for (const t of fetched.items || []) {
						if (!t?.uri) continue;
						entry.uris.add(t.uri);
						if (typeof t.uid === "string" && t.uid.length > 0) {
							let list = entry.uids.get(t.uri);
							if (!list) { list = []; entry.uids.set(t.uri, list); }
							list.push(String(t.uid));
						}
					}
				} catch {}
				setCappedMap(lclState.playlistTrackCache, plUri, entry, 40);
				return entry;
			}

			async function syncTrackPlaylistMembership(trackUri) {
				if (!trackUri) return;
				const seq = ++lclState.pickerMembershipSeq;
				if (!lclState.playlists.length) {
					await safe(() => hydrateAllData());
				}
				const pls = lclState.playlists.slice();
				for (let i = 0; i < pls.length; i += 5) {
					const batch = pls.slice(i, i + 5);
					await Promise.all(batch.map((pl) => fetchPlaylistMembershipEntry(pl.uri)));
					if (seq !== lclState.pickerMembershipSeq || !lclState.pickerOpen || lclState.pickerTrack?.uri !== trackUri) return;
					renderPlaylistPickerList();
					safe(syncAllPlayback);
				}
			}

			async function addTrackToPlaylist(playlist, track) {
				if (!playlist?.uri || !track?.uri || lclState.pickerBusyPlaylists.has(playlist.uri)) return;
				lclState.pickerBusyPlaylists.add(playlist.uri);
				pickerStatus.hidden = false;
				pickerStatus.textContent = `Adding to ${playlist.name}…`;
				try {
					let ok = false;
					if (Spicetify.Platform?.PlaylistAPI?.add) {
						try {
							await Spicetify.Platform.PlaylistAPI.add(playlist.uri, [track.uri], { after: "end" });
							ok = true;
						} catch {}
					}
					if (!ok && Spicetify.CosmosAsync?.post) {
						try {
							const pid = String(playlist.uri).split(":").pop();
							if (pid) {
								await Spicetify.CosmosAsync.post(`https://api.spotify.com/v1/playlists/${encodeURIComponent(pid)}/tracks`, { uris: [track.uri] });
								ok = true;
							}
						} catch {}
					}
					if (ok) {
						let set = lclState.addedTrackMap.get(track.uri);
						if (!set) { set = new Set(); setCappedMap(lclState.addedTrackMap, track.uri, set, 150); }
						set.add(playlist.uri);
						const cached = lclState.playlistTrackCache.get(playlist.uri);
						if (cached) {
							cached.uris.add(track.uri);
							cached.uids.delete(track.uri);
						}
						const plRec = (lclState.libIndex?.playlists || []).find((p) => p?.uri === playlist.uri);
						if (plRec && Array.isArray(plRec.tracks) && !plRec.tracks.some((t) => t?.uri === track.uri)) {
							plRec.tracks.push({ uri: track.uri, name: track.title || "Track", artist: track.artists || "", album: "", year: "" });
						}
						pickerStatus.textContent = `Added to ${playlist.name}`;
						safe(() => Spicetify.showNotification?.(`Added to ${playlist.name}`));
						lclState.libIndexDirty = true;
						safe(() => scheduleAutoReindex(true));
						renderPlaylistPickerList();
						safe(syncAllPlayback);
					} else {
						pickerStatus.textContent = `Could not add to ${playlist.name}`;
					}
				} finally {
					lclState.pickerBusyPlaylists.delete(playlist.uri);
				}
			}

			async function removeTrackFromPlaylist(playlist, track) {
				if (!playlist?.uri || !track?.uri || lclState.pickerBusyPlaylists.has(playlist.uri)) return;
				lclState.pickerBusyPlaylists.add(playlist.uri);
				pickerStatus.hidden = false;
				pickerStatus.textContent = `Removing from ${playlist.name}…`;
				try {
					const cached = lclState.playlistTrackCache.get(playlist.uri);
					const uids = cached?.uids?.get(track.uri) || [];
					const items = uids.length
						? uids.map((u) => ({ uri: track.uri, uid: String(u) }))
						: [{ uri: track.uri, uid: "" }];
					let ok = false;
					if (Spicetify.Platform?.PlaylistAPI?.remove) {
						try {
							await Spicetify.Platform.PlaylistAPI.remove(playlist.uri, items);
							ok = true;
						} catch {}
					}
					if (!ok && String(playlist.uri).startsWith("spotify:playlist:")) {
						const pid = String(playlist.uri).split(":").pop();
						const url = `https://api.spotify.com/v1/playlists/${encodeURIComponent(pid)}/tracks`;
						const body = { tracks: [{ uri: track.uri }] };
						try {
							if (Spicetify.CosmosAsync?.del) {
								await Spicetify.CosmosAsync.del(url, body);
								ok = true;
							} else if (Spicetify.CosmosAsync?.request) {
								await Spicetify.CosmosAsync.request("DELETE", url, body);
								ok = true;
							}
						} catch {}
					}
					if (ok) {
						const addedSet = lclState.addedTrackMap.get(track.uri);
						if (addedSet) {
							addedSet.delete(playlist.uri);
							if (!addedSet.size) lclState.addedTrackMap.delete(track.uri);
						}
						if (cached) {
							cached.uris.delete(track.uri);
							cached.uids.delete(track.uri);
						}
						const plRec = (lclState.libIndex?.playlists || []).find((p) => p?.uri === playlist.uri);
						if (plRec && Array.isArray(plRec.tracks)) {
							plRec.tracks = plRec.tracks.filter((t) => t?.uri !== track.uri);
						}
						pickerStatus.textContent = `Removed from ${playlist.name}`;
						safe(() => Spicetify.showNotification?.(`Removed from ${playlist.name}`));
						lclState.libIndexDirty = true;
						safe(() => scheduleAutoReindex(true));
						renderPlaylistPickerList();
						safe(syncAllPlayback);
					} else {
						pickerStatus.textContent = `Could not remove from ${playlist.name}`;
					}
				} finally {
					lclState.pickerBusyPlaylists.delete(playlist.uri);
				}
			}

			function renderPlaylistPickerList() {
				pickerList.textContent = "";
				const q = pickerInput.value.trim().toLowerCase();
				const trackUri = lclState.pickerTrack?.uri || "";
				const inSet = trackUri ? getKnownPlaylistsForTrack(trackUri) : new Set();
				const baseSub = lclState.pickerTrack?.artists || "Select a playlist";
				pickerSub.textContent = inSet.size > 0
					? `${baseSub} · In ${inSet.size} ${inSet.size === 1 ? "playlist" : "playlists"}`
					: baseSub;
				let list = lclState.playlists.filter((p) => !q || String(p.name || "").toLowerCase().includes(q));
				if (!q && inSet.size > 0) {
					const inList = [];
					const rest = [];
					for (const p of list) (inSet.has(p.uri) ? inList : rest).push(p);
					list = [...inList, ...rest];
				}
				if (!list.length) {
					const em = document.createElement("div");
					em.className = "lcl-empty-state";
					em.textContent = lclState.playlists.length ? "No matching playlists." : "Loading playlists…";
					pickerList.appendChild(em);
					return;
				}
				for (const pl of list) {
					const isIn = inSet.has(pl.uri);
					const row = document.createElement("button");
					row.type = "button";
					row.className = `lcl-picker-row${isIn ? " is-added" : ""}`;
					row.dataset.playlistUri = pl.uri;
					row.setAttribute("aria-label", isIn ? `Remove from ${pl.name}` : `Add to ${pl.name}`);
					const img = document.createElement("img");
					img.className = "lcl-picker-row-img";
					img.alt = "";
					if (pl.image) img.src = pl.image;
					const nm = document.createElement("span");
					nm.className = "lcl-picker-row-name";
					nm.textContent = pl.name;
					const badge = document.createElement("span");
					badge.className = "lcl-picker-row-badge";
					const defSpan = document.createElement("span");
					defSpan.className = "lcl-badge-default";
					defSpan.textContent = isIn ? "✓ In playlist" : "+ Add";
					badge.appendChild(defSpan);
					if (isIn) {
						const hovSpan = document.createElement("span");
						hovSpan.className = "lcl-badge-hover";
						hovSpan.textContent = "Remove";
						badge.appendChild(hovSpan);
					}
					row.append(img, nm, badge);
					row.addEventListener("click", () => { safe(() => isIn ? removeTrackFromPlaylist(pl, lclState.pickerTrack) : addTrackToPlaylist(pl, lclState.pickerTrack)); });
					pickerList.appendChild(row);
				}
			}

			pickerInput.addEventListener("input", renderPlaylistPickerList);

			function openPlaylistPicker(trackOverride = null) {
				const base = trackOverride || lclTrackInfo();
				if (!base?.uri) {
					safe(() => Spicetify.showNotification?.("Play a track to add it to a playlist"));
					return;
				}
				lclState.pickerTrack = { uri: base.uri, title: base.title || "Track", artists: base.artists || "", art: base.art || "" };
				lclState.pickerOpen = true;
				pickerTitle.textContent = lclState.pickerTrack.title;
				pickerSub.textContent = lclState.pickerTrack.artists || "Select a playlist";
				setImgSrc(pickerArt, lclState.pickerTrack.art);
				pickerInput.value = "";
				pickerStatus.hidden = true;
				pickerStatus.textContent = "";
				pickerOverlay.hidden = false;
				renderPlaylistPickerList();
				if (!lclState.playlists.length) safe(() => hydrateAllData().then(renderPlaylistPickerList));
				safe(() => syncTrackPlaylistMembership(lclState.pickerTrack.uri));
				requestAnimationFrame(() => pickerInput.focus());
			}

			function closePlaylistPicker() {
				lclState.pickerOpen = false;
				pickerOverlay.hidden = true;
			}

			// ---------------- Ultra-Fast Spotlight Song Search ----------------
			function searchLocalSongsInstant(q) {
				const ql = String(q || "").trim().toLowerCase();
				if (!ql) return [];
				const pool = [
					...(lclState.liveQueue || []).map((t) => ({ uri: t.uri, name: t.title, artist: t.artist, image: t.art })),
					...(lclState.recentTracks || []),
					...(lclState.topTracks || []),
					...(lclState.libraryIndex?.tracks || []),
				];
				const seen = new Set();
				const out = [];
				for (const t of pool) {
					if (!t?.uri || seen.has(t.uri)) continue;
					const nm = String(t.name || "");
					const ar = String(t.artist || "");
					if ((nm + " " + ar).toLowerCase().includes(ql)) {
						seen.add(t.uri);
						out.push({
							uri: t.uri,
							group: "Song",
							label: nm || "Track",
							hint: ar,
							image: t.image || "",
							run: () => playOrRestartTrack(t.uri),
						});
						if (out.length >= 4) break;
					}
				}
				return out;
			}

			function firstWithTracks(promises) {
				return new Promise((resolve) => {
					let remaining = promises.length;
					let done = false;
					if (!remaining) { resolve([]); return; }
					const finish = (tracks) => {
						if (done) return;
						done = true;
						resolve(tracks);
					};
					for (const p of promises) {
						Promise.resolve(p).then((tracks) => {
							if (Array.isArray(tracks) && tracks.length) finish(tracks);
							else if (--remaining === 0) finish([]);
						}).catch(() => {
							if (--remaining === 0) finish([]);
						});
					}
				});
			}

			async function lclSearchSpotifyFastTracks(q, limit = 6) {
				const query = String(q || "").trim();
				if (!query) return [];
				const key = query.toLowerCase();
				if (lclState.spotlightCache.has(key)) return lclState.spotlightCache.get(key);
				const racers = [];
				if (Spicetify.CosmosAsync?.get) {
					racers.push(
						Spicetify.CosmosAsync.get(`https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=${limit}`)
							.then((res) => (res?.tracks?.items || []).filter((t) => t?.uri).map((t) => ({
								uri: t.uri,
								name: t.name || "Track",
								artist: (t.artists || []).filter(Boolean).map((a) => a.name).join(", "),
								image: pickBestImage(t.album?.images, 160),
							}))),
					);
				}
				if (Spicetify.GraphQL?.Request) {
					const def = Spicetify.GraphQL?.Definitions?.searchDesktop || SEARCH_DESKTOP_DEF;
					racers.push(
						Spicetify.GraphQL.Request(def, {
							searchTerm: query,
							offset: 0,
							limit,
							numberOfTopResults: 3,
							includeAudiobooks: false,
							includeArtistHasConcertsField: false,
							includePreReleases: false,
							includeAlbumPreReleases: false,
							includeAuthors: false,
							includeEpisodeContentRatingsV2: false,
							isPrefix: true,
						}).then((g) => (g?.data?.searchV2?.tracksV2?.items || []).map((it) => {
							const d = it?.item?.data;
							if (!d?.uri) return null;
							return {
								uri: d.uri,
								name: d.name || "Track",
								artist: (d.artists?.items || []).map((x) => x?.profile?.name).filter(Boolean).join(", "),
								image: pickBestImage(d.albumOfTrack?.coverArt?.sources, 160),
							};
						}).filter(Boolean)),
					);
				}
				const tracks = await firstWithTracks(racers);
				if (tracks.length) {
					if (lclState.spotlightCache.size >= 60) lclState.spotlightCache.delete(lclState.spotlightCache.keys().next().value);
					lclState.spotlightCache.set(key, tracks);
				}
				return tracks;
			}

			function renderSpotlightResults() {
				const rawQ = spotInput.value.trim();
				const q = rawQ.toLowerCase();
				const base = buildSpotlightCommands().filter((c) => !q || c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
				const localSongs = q.length >= 2 ? searchLocalSongsInstant(rawQ) : [];
				const mergedSongs = [];
				const seenUri = new Set();
				for (const s of [...lclState.spotlightRemote, ...localSongs]) {
					const k = s.uri || (s.label + "|" + s.hint);
					if (seenUri.has(k)) continue;
					seenUri.add(k);
					mergedSongs.push(s);
					if (mergedSongs.length >= 6) break;
				}
				const items = [...mergedSongs, ...base.slice(0, q ? 12 : 12)];
				lclState.spotlightItems = items;
				if (lclState.spotlightIdx >= items.length) lclState.spotlightIdx = Math.max(0, items.length - 1);
				spotList.textContent = "";
				if (!items.length) {
					const em = document.createElement("div");
					em.className = "lcl-empty-state";
					em.textContent = "No matches found.";
					spotList.appendChild(em);
					return;
				}
				items.forEach((it, i) => {
					const btn = document.createElement("button");
					btn.type = "button";
					btn.className = `lcl-spot-item${it.image ? " has-thumb" : ""}${i === lclState.spotlightIdx ? " is-selected" : ""}`;
					if (it.image) {
						const im = document.createElement("img");
						im.className = "lcl-spot-thumb";
						im.alt = "";
						im.src = it.image;
						btn.appendChild(im);
					} else {
						const g = document.createElement("span");
						g.className = "lcl-spot-group";
						g.textContent = it.group;
						btn.appendChild(g);
					}
					const l = document.createElement("span"); l.className = "lcl-spot-label"; l.textContent = it.label;
					const h = document.createElement("span"); h.className = "lcl-spot-hint"; h.textContent = it.hint || "";
					btn.append(l, h);
					btn.addEventListener("mouseenter", () => { lclState.spotlightIdx = i; spotList.querySelectorAll(".lcl-spot-item").forEach((x, idx) => x.classList.toggle("is-selected", idx === i)); });
					btn.addEventListener("click", () => { closeSpotlight(); safe(it.run); });
					spotList.appendChild(btn);
				});
			}

			spotInput.addEventListener("input", () => {
				lclState.spotlightIdx = 0;
				clearTimeout(lclState.spotlightSearchTimer);
				const q = spotInput.value.trim();
				if (q.length < 2) {
					lclState.spotlightRemote = [];
					renderSpotlightResults();
					return;
				}
				const cached = lclState.spotlightCache.get(q.toLowerCase());
				if (cached) {
					lclState.spotlightRemote = cached.map((t) => ({
						uri: t.uri,
						group: "Song",
						label: t.name,
						hint: t.artist,
						image: t.image || "",
						run: () => playOrRestartTrack(t.uri),
					}));
					renderSpotlightResults();
					return;
				}
				lclState.spotlightRemote = [];
				renderSpotlightResults();
				const seq = ++lclState.spotlightSearchSeq;
				lclState.spotlightSearchTimer = setTimeout(async () => {
					const tracks = await lclSearchSpotifyFastTracks(q, 6);
					if (seq !== lclState.spotlightSearchSeq) return;
					lclState.spotlightRemote = tracks.map((t) => ({
						uri: t.uri,
						group: "Song",
						label: t.name,
						hint: t.artist,
						image: t.image || "",
						run: () => playOrRestartTrack(t.uri),
					}));
					renderSpotlightResults();
				}, 55);
			});

			spotInput.addEventListener("keydown", (e) => {
				const len = lclState.spotlightItems.length;
				if (e.key === "ArrowDown" && len) { e.preventDefault(); lclState.spotlightIdx = (lclState.spotlightIdx + 1) % len; renderSpotlightResults(); }
				else if (e.key === "ArrowUp" && len) { e.preventDefault(); lclState.spotlightIdx = (lclState.spotlightIdx - 1 + len) % len; renderSpotlightResults(); }
				else if (e.key === "Enter" && len) {
					e.preventDefault();
					const pick = lclState.spotlightItems[lclState.spotlightIdx];
					closeSpotlight();
					if (pick) safe(pick.run);
				}
			});

			function openSpotlight() {
				if (!readLauncherPrefs().spotlightShortcut) return;
				setQuickOpen(false);
				lclState.spotlightOpen = true;
				lclState.spotlightIdx = 0;
				lclState.spotlightRemote = [];
				spotInput.value = "";
				spotOverlay.hidden = false;
				renderSpotlightResults();
				requestAnimationFrame(() => spotInput.focus());
			}

			function closeSpotlight() {
				lclState.spotlightOpen = false;
				spotOverlay.hidden = true;
				clearTimeout(lclState.spotlightSearchTimer);
			}

			// ---------------- Mount Shell ----------------
			osShell.append(stageScrim, hudTop, osStage, sidePanel, bottomDock);
			document.body.append(osShell, npSheet, spotOverlay, pickerOverlay, quickPop);

			if (osShell.isConnected) {
				applyLauncherFlags();
				safe(() => windowControlsState.mount?.());
			} else {
				lclState.initError = "osShell failed to attach to document.body";
				setRootDataIfChanged("lclOs", "0");
				return;
			}

			// ---------------- Sync Playback, Lyrics & Timers ----------------
			function toggleLclShuffle() {
				const nativeBtn = safePlayer(() => document.querySelector?.('.Root__top-container [data-testid="control-button-shuffle"]'), null);
				if (nativeBtn && !nativeBtn.disabled && typeof nativeBtn.click === "function") {
					safe(() => nativeBtn.click());
				} else {
					safe(() => Spicetify.Player?.toggleShuffle?.());
				}
				setTimeout(() => { safe(syncAllPlayback); safe(refreshLclQueue); }, 140);
				setTimeout(() => { safe(syncAllPlayback); safe(refreshLclQueue); }, 320);
			}

			function syncShuffleBtn(btn, info) {
				if (!btn) return;
				const mode = info.smartShuffle ? "smart" : (info.shuffled ? "normal" : "off");
				btn.dataset.shuffleMode = mode;
				btn.classList.toggle("is-active", mode !== "off");
				btn.classList.toggle("is-shuffle-normal", mode === "normal");
				btn.classList.toggle("is-shuffle-smart", mode === "smart");
				if (btn.dataset.iconKey !== mode) {
					btn.dataset.iconKey = mode;
					btn.innerHTML = mode === "smart" ? LCL_ICONS.smartShuffle : LCL_ICONS.shuffle;
				}
				const label = mode === "smart" ? "Smart Shuffle: On" : (mode === "normal" ? "Shuffle: On" : "Shuffle");
				btn.title = label;
				btn.setAttribute("aria-label", label);
			}

			function syncRepeatBtn(btn, info) {
				if (!btn) return;
				const rep = Number(info.repeat) || 0;
				const mode = rep === 2 ? "track" : (rep === 1 ? "context" : "off");
				btn.dataset.repeatMode = mode;
				btn.classList.toggle("is-active", mode !== "off");
				btn.classList.toggle("is-repeat-context", mode === "context");
				btn.classList.toggle("is-repeat-track", mode === "track");
				if (btn.dataset.iconKey !== mode) {
					btn.dataset.iconKey = mode;
					btn.innerHTML = mode === "track" ? LCL_ICONS.repeatOne : LCL_ICONS.repeat;
				}
				const label = mode === "track" ? "Repeat: Single Song" : (mode === "context" ? "Repeat: Playlist / Album" : "Repeat");
				btn.title = label;
				btn.setAttribute("aria-label", label);
			}

			function syncAllPlayback() {
				const info = lclTrackInfo();
				setRootDataIfChanged("lclPlaying", info.playing ? "1" : "0");

				// Sync Home Hero Player
				heroTitle.textContent = info.title;
				renderArtistLinks(heroArtist, info.artistItems, { stopProp: true, emptyText: info.artists, sigCheck: true });
				setImgSrc(heroArt, info.art);
				heroPlay.innerHTML = info.playing ? LCL_ICONS.pause : LCL_ICONS.play;
				syncShuffleBtn(heroShuf, info);
				syncRepeatBtn(heroRep, info);

				const isAdded = Boolean(info.uri && getKnownPlaylistsForTrack(info.uri).size > 0);
				heroAddBtn.innerHTML = isAdded ? LCL_ICONS.check : LCL_ICONS.plus;
				heroAddBtn.classList.toggle("is-liked", isAdded);

				// Sync Smart Floating Bottom Bar
				pTitle.textContent = info.title;
				renderArtistLinks(pArtist, info.artistItems, { stopProp: true, emptyText: info.artists, sigCheck: true });
				setImgSrc(pArt, info.art);
				pPlay.innerHTML = info.playing ? LCL_ICONS.pause : LCL_ICONS.play;
				pLike.innerHTML = isAdded ? LCL_ICONS.check : LCL_ICONS.plus;
				pLike.classList.toggle("is-liked", isAdded);
				syncShuffleBtn(pShuf, info);
				syncRepeatBtn(pRep, info);

				// Sync Full-Screen Stage
				thTitle.textContent = info.title;
				renderArtistLinks(thSub, info.artistItems, {
					closeTheaterFirst: true,
					stopProp: true,
					emptyText: info.artists,
					albumLink: info.album ? { trackUri: info.uri, albumUri: info.albumUri, albumName: info.album, art: info.art, artist: info.artists } : null,
					sigCheck: true,
				});
				setImgSrc(thArt, info.art);
				thPlay.innerHTML = info.playing ? LCL_ICONS.pause : LCL_ICONS.play;
				thLike.innerHTML = isAdded ? LCL_ICONS.check : LCL_ICONS.plus;
				thLike.classList.toggle("is-liked", isAdded);
				syncShuffleBtn(thShuf, info);
				syncRepeatBtn(thRep, info);

				const vol = safePlayer(() => Spicetify.Player.getVolume(), null);
				if (vol !== null && Number.isFinite(vol)) {
					const vPct = String(Math.round(Math.max(0, Math.min(1, vol)) * 100));
					heroVol.value = vPct;
					pVol.value = vPct;
					thVol.value = vPct;
					setRangeFill(heroVol, Number(vPct));
					setRangeFill(pVol, Number(vPct));
					setRangeFill(thVol, Number(vPct));
				}
				renderHomeUpNext();
				if ((lclState.theaterOpen && lclState.npTab === "queue") || lclState.sideTab === "queue") renderNpQueue();
				safe(() => syncActiveTrackIndicators(info.uri || ""));
				safe(() => syncArtistPlayButton(info.playing));
				safe(() => syncCollectionPlayButtons(info.playing));
				safe(syncActiveMotionCovers);
				syncProgress(true);
			}

			let lastProgCur = "";
			let lastProgDur = "";
			let lastProgRem = "";
			let lastProgPct = "";
			function syncProgress(force = false) {
				const cur = safePlayer(() => Spicetify.Player.getProgress(), 0);
				const dur = safePlayer(() => Spicetify.Player.getDuration(), 0);
				const pct = dur > 0 ? Math.max(0, Math.min(100, (cur / dur) * 100)) : 0;
				const pctStr = pct.toFixed(2);
				const curStr = formatMs(cur);
				const durStr = formatMs(dur);
				const showBar = force || bottomDock.dataset.visible === "1";
				const showHero = force || (lclState.view === "home" && !lclState.theaterOpen);
				const showTheater = force || lclState.theaterOpen;
				const pctChanged = force || pctStr !== lastProgPct;
				const curChanged = force || curStr !== lastProgCur;
				const durChanged = force || durStr !== lastProgDur;
				if (showBar) {
					if (pctChanged) pMiniProgBar.style.width = pctStr + "%";
					if (curChanged) pCur.textContent = curStr;
					if (durChanged) pDur.textContent = durStr;
				}
				if (showHero) {
					if (curChanged) heroCur.textContent = curStr;
					if (durChanged) heroDur.textContent = durStr;
					if (pctChanged && !lclState.scrubbingHero) {
						heroScrub.value = String(Math.round(pct * 10));
						setRangeFill(heroScrub, pct);
					}
				}
				if (showTheater) {
					const remStr = dur > 0 ? "-" + formatMs(Math.max(0, dur - cur)) : "-0:00";
					if (curChanged) thCur.textContent = curStr;
					if (force || remStr !== lastProgRem) { thRem.textContent = remStr; lastProgRem = remStr; }
					if (pctChanged && !lclState.scrubbingTheater) {
						thScrub.value = String(Math.round(pct * 10));
						setRangeFill(thScrub, pct);
					}
				}
				if (showBar || showHero || showTheater) {
					lastProgCur = curStr;
					lastProgDur = durStr;
					lastProgPct = pctStr;
				}
			}

			function clearStageIdle() {
				if (lclState.stageIdleTimer) { clearTimeout(lclState.stageIdleTimer); lclState.stageIdleTimer = 0; }
				lclState.stageIdle = false;
				npSheet.dataset.idle = "0";
				setRootDataIfChanged("lclTheaterIdle", "0");
			}
			function resetStageIdle() {
				if (!lclState.theaterOpen) return;
				clearStageIdle();
				if (typeof readLauncherPrefs === "function" && readLauncherPrefs().theaterAutoHide === false) return;
				lclState.stageIdleTimer = setTimeout(() => {
					if (!lclState.theaterOpen || lclState.scrubbingTheater || lclState.pickerOpen) return;
					if (typeof readLauncherPrefs === "function" && readLauncherPrefs().theaterAutoHide === false) return;
					lclState.stageIdle = true;
					npSheet.dataset.idle = "1";
					setRootDataIfChanged("lclTheaterIdle", "1");
				}, 3000);
			}
			["pointermove", "mousemove", "pointerdown", "wheel"].forEach((ev) => {
				npSheet.addEventListener(ev, resetStageIdle, { passive: true });
				window.addEventListener(ev, () => { if (lclState.theaterOpen) resetStageIdle(); }, { passive: true });
			});

			function toggleTheater(force) {
				const next = typeof force === "boolean" ? force : !lclState.theaterOpen;
				lclState.theaterOpen = next;
				npSheet.dataset.open = next ? "1" : "0";
				setRootDataIfChanged("lclTheater", next ? "1" : "0");
				if (next) {
					setQuickOpen(false);
					setNpTab(lclState.npTab, true);
					syncAllPlayback();
					safe(() => syncProgress(true));
					keepCanvasAliveOverLauncher();
					resetStageIdle();
				} else {
					clearStageIdle();
					syncActiveLyricsHost();
				}
				safe(syncActiveMotionCovers);
				syncTimers();
			}

			function updateLyricsDisplay(forceScroll = false) {
				const activePane = (lclState.theaterOpen && lclState.npTab === "lyrics")
					? npLyricsPane
					: (!lclState.theaterOpen && lclState.sideTab === "lyrics")
						? sideLyricsPane
						: null;
				if (!activePane || activePane.dataset.spicyHosted === "1") return;
				const lines = lclState.activeLyrics;
				if (!Array.isArray(lines) || !lines.length) {
					lclState.activeLyricIdx = -1;
					return;
				}
				const ms = safePlayer(() => Spicetify.Player.getProgress(), 0);
				const idx = findActiveLyricIndex(lines, ms);
				const idxChanged = idx !== lclState.activeLyricIdx;
				lclState.activeLyricIdx = idx;
				const nodes = activePane.querySelectorAll(".lcl-lyric-line");
				if (idxChanged || forceScroll) {
					nodes.forEach((n, i) => {
						n.classList.toggle("is-active", i === idx);
						n.classList.toggle("is-past", idx >= 0 && i < idx);
					});
					if (idx >= 0 && nodes[idx]?.scrollIntoView) {
						try { nodes[idx].scrollIntoView({ behavior: "smooth", block: "center" }); } catch {}
					}
				}
				// Progressive word-level karaoke fill for active SpicyLyrics line
				if (idx >= 0 && nodes[idx]) {
					const words = nodes[idx].querySelectorAll(".lcl-sl-word");
					words.forEach((w) => {
						const s = Number(w.dataset.s) || 0;
						const e = Number(w.dataset.e) || (s + 350);
						const p = ms <= s ? 0 : ms >= e ? 100 : Math.round(((ms - s) / Math.max(1, e - s)) * 100);
						w.style.setProperty("--lcl-word-p", p + "%");
					});
				}
			}

			function stopTimers() {
				if (lclState.lyricsTimer) { clearInterval(lclState.lyricsTimer); lclState.lyricsTimer = 0; }
				if (lclState.progTimer) { clearInterval(lclState.progTimer); lclState.progTimer = 0; }
			}

			function syncTimers() {
				stopTimers();
				if (document.hidden) return;
				const playing = Boolean(safePlayer(() => Spicetify.Player.isPlaying(), false));
				if (playing) {
					lclState.progTimer = setInterval(() => safe(syncProgress), 500);
					const lyricsVisible = (lclState.theaterOpen && lclState.npTab === "lyrics") || (!lclState.theaterOpen && lclState.sideTab === "lyrics");
					if (lyricsVisible && lclState.activeLyrics?.length && !lclState.activeLyricsMeta?.spicyHosted) {
						lclState.lyricsTimer = setInterval(() => safe(() => updateLyricsDisplay(false)), 120);
					}
				}
			}

			async function refreshLyricsForCurrentTrack() {
				const info = lclTrackInfo();
				if (!info.id) {
					lclState.activeLyricsTrackId = null;
					lclState.activeLyrics = null;
					lclState.activeLyricIdx = -1;
					lclState.activeLyricsMeta = {
						source: null,
						type: null,
						spicyInstalled: isSpicyLyricsInstalled(),
						spicyHosted: false,
						spicyMode: null,
						npvTriggered: lclState.activeLyricsMeta.npvTriggered,
					};
					renderNpLyricsLines();
					syncTimers();
					return;
				}
				if (info.id !== lclState.activeLyricsTrackId) {
					lclState.activeLyricsTrackId = info.id;
					lclState.activeLyrics = null;
					lclState.activeLyricIdx = -1;
					const result = await fetchSyncedLyrics(info.id, info);
					if (lclState.activeLyricsTrackId !== info.id) return;
					if (result && Array.isArray(result.lines)) {
						lclState.activeLyrics = result.lines;
						if (!lclState.activeLyricsMeta.spicyHosted) {
							lclState.activeLyricsMeta = {
								...lclState.activeLyricsMeta,
								source: result.source,
								type: result.type,
								spicyInstalled: isSpicyLyricsInstalled(),
							};
						}
					} else {
						lclState.activeLyrics = null;
						if (!lclState.activeLyricsMeta.spicyHosted) {
							lclState.activeLyricsMeta = {
								...lclState.activeLyricsMeta,
								source: null,
								type: null,
								spicyInstalled: isSpicyLyricsInstalled(),
							};
						}
					}
					renderNpLyricsLines();
				}
				updateLyricsDisplay(true);
				syncTimers();
			}

			async function hydrateAllData() {
				await Promise.all([loadLclPlaylists(true), loadLclAlbums(true), loadLclUser()]);
				await Promise.all([loadLclPinned(true), loadLclRecentAndTop()]);
				safe(() => beginActiveListenSession(() => safe(requestHomeShelvesRender)));
				requestHomeShelvesRender();
				requestLibraryRender();
				if (lclState.spotlightOpen) renderSpotlightResults();
				if (!lclState.libIndex || lclState.libIndexDirty) scheduleAutoReindex(Boolean(lclState.libIndexDirty));
			}

			// Capture-phase hotkeys (blocks Spotify's native white Ctrl+K search!)
			window.addEventListener("keydown", (e) => {
				const tag = document.activeElement?.tagName;
				const typing = tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable;
				if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !e.shiftKey && !e.altKey) {
					if (readLauncherPrefs().spotlightShortcut) {
						e.preventDefault();
						e.stopPropagation();
						e.stopImmediatePropagation();
						lclState.spotlightOpen ? closeSpotlight() : openSpotlight();
					}
					return;
				}
				if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "l") {
					e.preventDefault();
					e.stopPropagation();
					toggleTheater(false);
					setPortal(false);
					openView("library", { filter: "all" });
					return;
				}
				if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "t" && !typing) { e.preventDefault(); toggleTheater(); return; }
				if (e.key === " " && lclState.theaterOpen && !typing) { e.preventDefault(); safe(() => Spicetify.Player?.togglePlay?.()); return; }
				if (lclState.theaterOpen) resetStageIdle();
				const targetTyping = Boolean(e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable));
				const isBackKey = e.key === "BrowserBack" || e.code === "BrowserBack" || e.key === "GoBack" || e.keyCode === 166 || (e.altKey && !e.ctrlKey && !e.metaKey && e.key === "ArrowLeft" && !typing && !targetTyping);
				const isFwdKey = e.key === "BrowserForward" || e.code === "BrowserForward" || e.key === "GoForward" || e.keyCode === 167 || (e.altKey && !e.ctrlKey && !e.metaKey && e.key === "ArrowRight" && !typing && !targetTyping);
				if (!lclState.portal && isBackKey && (typeof readLauncherPrefs !== "function" || readLauncherPrefs().mouseNavButtons !== false)) {
					e.preventDefault();
					e.stopPropagation();
					e.stopImmediatePropagation?.();
					safe(() => triggerNavDirection(-1, "keydown", false));
					return;
				}
				if (!lclState.portal && isFwdKey && (typeof readLauncherPrefs !== "function" || readLauncherPrefs().mouseNavButtons !== false)) {
					e.preventDefault();
					e.stopPropagation();
					e.stopImmediatePropagation?.();
					safe(() => triggerNavDirection(1, "keydown", false));
					return;
				}
				if (e.key === "Escape") {
					if (lclState.spotlightOpen) { e.preventDefault(); e.stopPropagation(); closeSpotlight(); }
					else if (lclState.pickerOpen) { e.preventDefault(); e.stopPropagation(); closePlaylistPicker(); }
					else if (lclState.quickOpen) setQuickOpen(false);
					else if (lclState.theaterOpen) toggleTheater(false);
					else if (lclState.sideTab) setSidePanel(null);
				}
			}, true);

			// Universal Back / Forward Mouse & CEF Handlers (all 5 Windows channels)
			// 1. Capture-phase DOM mouse & pointer events (buttons 3/4 & bitmask 8/16) — fires immediately on first event
			//    and suppresses follow-up events so Spotify's document bubble listener never shifts the hidden page.
			const detectMouseNavDir = (e) => {
				if (!e) return 0;
				if (e.button === 3) return -1;
				if (e.button === 4) return 1;
				if ((e.type === "mousedown" || e.type === "pointerdown") && typeof e.buttons === "number") {
					if (e.buttons & 8) return -1;
					if (e.buttons & 16) return 1;
				}
				return 0;
			};
			const onMouseNavEvent = (e) => {
				if (lclState.portal) return;
				if (typeof readLauncherPrefs === "function" && readLauncherPrefs().mouseNavButtons === false) return;
				const dir = detectMouseNavDir(e);
				if (!dir) return;
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation?.();
				safe(() => triggerNavDirection(dir, e.type, false));
			};
			for (const evType of ["mousedown", "pointerdown", "mouseup", "pointerup", "auxclick"]) {
				window.addEventListener(evType, onMouseNavEvent, true);
			}
			// 2. Native CEF WM_APPCOMMAND / browser history popstate sync
			initBrowserHistoryAnchor();
			window.addEventListener("popstate", (e) => {
				if (lclState.portal || Date.now() < ignorePopstateUntil) return;
				const stId = e?.state?.__lclNavId;
				if (typeof stId === "number" && stId !== lclState.browserHistoryId) {
					const dir = stId < lclState.browserHistoryId ? -1 : 1;
					lclState.browserHistoryId = stId;
					safe(() => triggerNavDirection(dir, "popstate", true));
				}
			});

			function applyQueueSnapshot(rawQueue) {
				lclState.liveQueue = extractQueueList(rawQueue);
				lclState.queueHydrated = true;
				renderHomeUpNext();
				if ((lclState.theaterOpen && lclState.npTab === "queue") || lclState.sideTab === "queue") renderNpQueue();
			}

			async function refreshLclQueue() {
				const api = Spicetify.Platform?.PlayerAPI;
				if (!api?.getQueue) {
					renderHomeUpNext();
					if ((lclState.theaterOpen && lclState.npTab === "queue") || lclState.sideTab === "queue") renderNpQueue();
					return;
				}
				try {
					const q = await api.getQueue();
					const normalized = extractQueueList(q);
					lclState.queueHydrated = true;
					lclState.liveQueue = normalized;
				} catch {}
				renderHomeUpNext();
				if ((lclState.theaterOpen && lclState.npTab === "queue") || lclState.sideTab === "queue") renderNpQueue();
			}

			async function playQueueEntry(entry) {
				if (!entry) return;
				if (entry.isNow) { lclState.npTab = null; toggleTheater(true); return; }
				const uri = entry.uri || "";
				if (!uri) return;
				clearTrackHighlights();
				if (entry.isRecentFallback) {
					safe(() => Spicetify.Player?.playUri?.(uri));
					safe(refreshLclQueue);
					setTimeout(() => safe(refreshLclQueue), 140);
					return;
				}
				const api = Spicetify.Platform?.PlayerAPI;
				const matchesNow = () => {
					const curItem = safePlayer(() => currentItem() || Spicetify.Player?.data?.item, null);
					const curUri = curItem?.uri || "";
					const curUid = curItem?.uid || "";
					return (entry.uid && curUid && curUid === entry.uid) || (curUri && curUri === uri);
				};
				let attemptedSkip = false;
				if (api?.skipToNext) {
					try {
						attemptedSkip = true;
						if (entry.uid) await api.skipToNext({ uri, uid: entry.uid });
						else if (entry.queueStep === 0) await api.skipToNext();
						else attemptedSkip = false;
					} catch {
						attemptedSkip = false;
					}
				} else if (entry.queueStep === 0 && Spicetify.Player?.next) {
					attemptedSkip = true;
					safe(() => Spicetify.Player.next());
				}
				if (attemptedSkip) {
					await new Promise((r) => setTimeout(r, 140));
					if (matchesNow()) {
						safe(refreshLclQueue);
						setTimeout(() => safe(refreshLclQueue), 140);
						return;
					}
				}
				if (entry.provider !== "queue") {
					const ctxUri = safePlayer(() => Spicetify.Player?.data?.context?.uri || api?._state?.context?.uri, "");
					if (ctxUri && Spicetify.Player?.playUri) {
						try {
							const skipTo = entry.uid ? { uid: entry.uid, uri } : { uri };
							await Spicetify.Player.playUri(ctxUri, {}, { skipTo });
							safe(refreshLclQueue);
							setTimeout(() => safe(refreshLclQueue), 140);
							return;
						} catch {}
					}
				}
				if (entry.queueStep >= 0 && entry.queueStep <= 6 && Spicetify.Player?.next) {
					const steps = entry.queueStep + 1;
					for (let s = 0; s < steps; s++) {
						safe(() => Spicetify.Player.next());
						await new Promise((r) => setTimeout(r, 90));
						if (matchesNow()) break;
					}
					safe(refreshLclQueue);
					setTimeout(() => safe(refreshLclQueue), 140);
					return;
				}
				safe(() => Spicetify.Player?.playUri?.(uri));
				safe(refreshLclQueue);
				setTimeout(() => safe(refreshLclQueue), 140);
			}

			Spicetify.Player?.addEventListener?.("songchange", () => {
				lclState.spicyCardToggleClicked = false;
				const hlUri = lclState.detailPayload?.highlightTrackUri || "";
				if (hlUri && safePlayer(() => currentItem()?.uri, "") !== hlUri) clearTrackHighlights();
				safe(() => recordCurrentCollectionProgress(false));
				safe(() => prepareInstantBackdropTransition(currentItem()));
				safe(syncAllPlayback);
				if (lclState.sideTab === "queue") safe(() => renderQueueIntoPane(sideQueuePane));
				safe(refreshLyricsForCurrentTrack);
				safe(refreshLclQueue);
				safe(keepCanvasAliveOverLauncher);
				setTimeout(() => safe(refreshLclQueue), 350);
				if ((lclState.theaterOpen && lclState.npTab === "lyrics") || (!lclState.theaterOpen && lclState.sideTab === "lyrics")) {
					safe(syncActiveLyricsHost);
				}
				setTimeout(() => {
					if ((lclState.theaterOpen && lclState.npTab === "lyrics") || (!lclState.theaterOpen && lclState.sideTab === "lyrics")) {
						safe(syncActiveLyricsHost);
					}
				}, 120);
				if (recordLivePlayForQuickPlay(() => safe(requestHomeShelvesRender))) safe(requestHomeShelvesRender);
				if (Date.now() - (lclState.lastRecentFetchAt || 0) >= 15000) {
					lclState.lastRecentFetchAt = Date.now();
					safe(() => loadLclRecentAndTop().then(() => { safe(renderHomeRecentlyPlayed); safe(requestHomeShelvesRender); }));
				}
				setTimeout(() => safe(prefetchCurrentArtists), 150);
			});
			Spicetify.Player?.addEventListener?.("onplaypause", () => {
				const playingNow = safePlayer(() => Boolean(Spicetify.Player?.isPlaying?.()), false);
				if (!playingNow) {
					if (flushActiveListenSession(() => safe(requestHomeShelvesRender))) safe(requestHomeShelvesRender);
					if (lclState.activeListenSession) lclState.activeListenSession.startedAt = 0;
				} else {
					if (!lclState.activeListenSession) {
						safe(() => beginActiveListenSession(() => safe(requestHomeShelvesRender)));
					} else {
						lclState.activeListenSession.startedAt = Date.now();
					}
				}
				safe(() => recordCurrentCollectionProgress(true));
				safe(syncAllPlayback);
				safe(refreshLclQueue);
				safe(syncTimers);
			});
			let lastResumeProgressAt = 0;
			Spicetify.Player?.addEventListener?.("onprogress", () => {
				const now = Date.now();
				if (now - lastResumeProgressAt < 3000) return;
				lastResumeProgressAt = now;
				safe(() => recordCurrentCollectionProgress(false));
			});

			let historyBound = false;
			let queueEventBound = false;
			let queueSubEventBound = false;
			let libEventsBound = false;
			const onQueueUpdateEvent = (ev) => {
				const data = ev?.data;
				if (data && (Array.isArray(data) || Array.isArray(data.queued) || Array.isArray(data.nextUp) || Array.isArray(data.nextTracks))) {
					applyQueueSnapshot(data);
				}
				safe(refreshLclQueue);
			};
			const bindHistoryOnce = () => {
				const playerEv = Spicetify.Platform?.PlayerAPI?._events;
				const queueEv = Spicetify.Platform?.PlayerAPI?._queue?._events;
				if (!queueEventBound && playerEv?.addListener) {
					queueEventBound = true;
					playerEv.addListener("queue_update", onQueueUpdateEvent);
					safe(refreshLclQueue);
				}
				if (!queueSubEventBound && queueEv?.addListener && queueEv !== playerEv) {
					queueSubEventBound = true;
					queueEv.addListener("queue_update", onQueueUpdateEvent);
				}
				if (!libEventsBound) {
					let pinnedSyncTimer = 0;
					const onLibMut = () => {
						lclState.libIndexDirty = true;
						safe(() => scheduleAutoReindex(true));
						if (pinnedSyncTimer) clearTimeout(pinnedSyncTimer);
						pinnedSyncTimer = setTimeout(() => {
							pinnedSyncTimer = 0;
							safe(() => {
								loadLclPinned(true).then(() => {
									safe(renderHomePinned);
									safe(requestLibraryRender);
								}).catch(() => {});
							});
						}, 300);
					};
					let boundAny = false;
					if (Spicetify.Platform?.RootlistAPI?._events?.addListener) {
						Spicetify.Platform.RootlistAPI._events.addListener("update", onLibMut);
						boundAny = true;
					}
					if (Spicetify.Platform?.LibraryAPI?._events?.addListener) {
						Spicetify.Platform.LibraryAPI._events.addListener("update", onLibMut);
						boundAny = true;
					}
					if (boundAny) libEventsBound = true;
				}
				if (historyBound || !Spicetify.Platform?.History?.listen) return false;
				historyBound = true;
				initBrowserHistoryAnchor();
				const hist = Spicetify.Platform.History;
				if (!hist.__lclNavWrapped) {
					hist.__lclNavWrapped = true;
					const origGo = typeof hist.go === "function" ? hist.go.bind(hist) : null;
					const origGoBack = typeof hist.goBack === "function" ? hist.goBack.bind(hist) : null;
					const origGoForward = typeof hist.goForward === "function" ? hist.goForward.bind(hist) : null;
					if (origGo) {
						hist.go = (delta) => {
							if (!lclState.portal && !lclState.internalHistoryNav && typeof delta === "number" && delta !== 0) {
								safe(() => triggerNavDirection(delta < 0 ? -1 : 1, "history.go", false));
								return;
							}
							return origGo(delta);
						};
					}
					if (origGoBack) {
						hist.goBack = () => {
							if (!lclState.portal && !lclState.internalHistoryNav) {
								safe(() => triggerNavDirection(-1, "history.goBack", false));
								return;
							}
							return origGoBack();
						};
					}
					if (origGoForward) {
						hist.goForward = () => {
							if (!lclState.portal && !lclState.internalHistoryNav) {
								safe(() => triggerNavDirection(1, "history.goForward", false));
								return;
							}
							return origGoForward();
						};
					}
				}
				hist.listen((loc) => { if (isPortalPath(loc?.pathname)) setPortal(true); });
				if (isPortalPath(hist.location?.pathname)) setPortal(true);
				return true;
			};

			document.addEventListener("visibilitychange", () => {
				if (document.hidden) stopTimers();
				else { syncAllPlayback(); syncTimers(); }
			});

			onLauncherPrefsChanged = () => {
				syncAllPlayback();
				syncTimers();
				safe(() => windowControlsState.mount?.());
				safe(() => windowControlsState.sample?.());
			};

			lclApi = {
				openSpotlight,
				closeSpotlight,
				toggleTheater,
				toggleLibraryDrawer: () => { toggleTheater(false); setPortal(false); openView("library", { filter: "all" }); },
				navigateBack: () => navigateBack(),
				navigateForward: () => navigateForward(),
				toggleQueueDrawer: () => setSidePanel("queue"),
				toggleLyricsPanel: () => setSidePanel("lyrics"),
				openView,
				togglePortal: (f) => setPortal(typeof f === "boolean" ? f : !lclState.portal),
				refresh: () => { syncAllPlayback(); syncTimers(); safe(syncActiveMotionCovers); },
			};

			syncAllPlayback();
			syncDockActive();
			syncBackButton();
			syncBottomBarVisibility();
			safe(refreshLclQueue);
			safe(keepCanvasAliveOverLauncher);
			const bindNativePinEventsOnce = () => {
				if (lclState.nativePinEventBound) return true;
				const libEv = Spicetify.Platform?.LibraryAPI?.getEvents?.();
				const rootEv = Spicetify.Platform?.RootlistAPI?.getEvents?.();
				if (!libEv?.addListener && !rootEv?.addListener) return false;
				lclState.nativePinEventBound = true;
				const scheduleCloudLibrarySync = (delayMs = 350) => {
					if (lclState.nativePinSyncTimer) clearTimeout(lclState.nativePinSyncTimer);
					lclState.nativePinSyncTimer = setTimeout(async () => {
						lclState.nativePinSyncTimer = 0;
						if (lclState.cloudSyncInFlight) return;
						lclState.cloudSyncInFlight = true;
						lclState.lastCloudSyncAt = Date.now();
						try {
							const skipPins = Date.now() < (lclState.ignoreNativePinUntil || 0);
							await Promise.all([loadLclPlaylists(true), loadLclAlbums(true)]);
							if (!skipPins) await loadLclPinned(true);
							lclState.libIndexDirty = true;
							safe(requestHomeShelvesRender);
							safe(requestLibraryRender);
							if (lclState.view === "detail" && lclState.detailPayload?.uri) {
								safe(() => syncDetailCollectionButtons(lclState.detailPayload.uri));
							}
						} catch {} finally {
							lclState.cloudSyncInFlight = false;
						}
					}, delayMs);
				};
				try {
					if (libEv?.addListener) {
						libEv.addListener("update_pin", () => {
							if (Date.now() < (lclState.ignoreNativePinUntil || 0)) return;
							scheduleCloudLibrarySync(220);
						});
						libEv.addListener("update", () => scheduleCloudLibrarySync(350));
						libEv.addListener("update_item", () => scheduleCloudLibrarySync(350));
					}
					if (rootEv?.addListener) {
						rootEv.addListener("update", () => scheduleCloudLibrarySync(350));
					}
				} catch {}
				return true;
			};
			safe(bindNativePinEventsOnce);
			if (typeof onLauncherPrefsChanged !== "undefined") {
				onLauncherPrefsChanged = (key, prefs) => {
					if (key === "animatedCovers" || key === "*") safe(syncActiveMotionCovers);
					if ((key === "theaterAutoHide" || key === "*") && prefs && !prefs.theaterAutoHide) safe(clearStageIdle);
					if (key === "showHomePinned" || key === "*") safe(renderHomePinned);
					if (key === "showHomeUpNext" || key === "*") safe(renderHomeUpNext);
					if ((key === "osMode" || key === "*") && prefs && !prefs.osMode) {
						if (lclState.spotlightOpen) safe(closeSpotlight);
						if (lclState.pickerOpen) safe(closePlaylistPicker);
						if (lclState.quickOpen) safe(() => setQuickOpen(false));
						if (lclState.theaterOpen) safe(() => toggleTheater(false));
						if (lclState.sideTab) safe(() => setSidePanel(null));
					} else if ((key === "osMode" || key === "*") && prefs && prefs.osMode) {
						safe(() => windowControlsState.mount?.());
						safe(syncBottomBarVisibility);
						safe(syncAllPlayback);
					}
					if ((key === "spotlightShortcut" || key === "*") && prefs && !prefs.spotlightShortcut && lclState.spotlightOpen) {
						safe(closeSpotlight);
					}
				};
			}
			setTimeout(() => safe(prewarmSpicyLyrics), 80);
			setTimeout(() => safe(prefetchCurrentArtists), 450);
			renderNpLyricsLines();
			refreshLyricsForCurrentTrack();
			bindHistoryOnce();

			const waitForPlatformAndHydrate = (attempt = 0) => {
				const hasHistory = bindHistoryOnce();
				const hasLib = Boolean(Spicetify.Platform?.RootlistAPI?.getContents || Spicetify.Platform?.LibraryAPI?.getContents || Spicetify.CosmosAsync?.get);
				if (hasLib && ((!lclState.playlists.length && !lclState.albums.length) || attempt === 0)) {
					safe(hydrateAllData);
					safe(syncAllPlayback);
					safe(refreshLyricsForCurrentTrack);
				}
				if ((!hasHistory || !hasLib || (!lclState.playlists.length && !lclState.albums.length)) && attempt < 25) {
					setTimeout(() => waitForPlatformAndHydrate(attempt + 1), 380);
				}
			};
			waitForPlatformAndHydrate(0);
		} catch (err) {
			lclState.initError = String(err && (err.stack || err.message || err));
			setRootDataIfChanged("lclOs", "0");
			warn("GlassCanvasLauncher init failed — falling back to native Spotify:", err);
		}
	}


	function init() {
		root.dataset.lmPerf = perfProfile();
		readPerfSettingsStore();
		backdrop();
		safe(initCanvas);
		safe(initVisualizer);
		safe(startGlassOptics);
		safe(startGlassSwell);
		safe(startGlassKnobs);
		applyMode();
		mqLight.addEventListener("change", () => safe(applyMode));
		mqSolid.addEventListener("change", () => {
			safe(applyGlassStyle);
			safe(applyAccent);
		});
		watchMarketplaceScheme();
		applyPanelsMode();
		applyPlayerMode();
		safe(registerSettingsMenu);
		safe(initGlassCanvasLauncher);
		safe(watchLyricsViews);
		safe(keepIvLyricsMenusAbovePill);
		Spicetify.Player.addEventListener("onplaypause", () => {
			safe(syncAnimation);
			safe(syncCanvasPlayback);
			safe(syncVisualizer);
		});
		Spicetify.Player.addEventListener("onprogress", () => loop.id && safe(applySpeed));
		for (const query of [MOTION_QUERY, TRANSPARENCY_QUERY]) {
			matchMedia(query).addEventListener("change", () => {
				safe(syncAnimation);
				safe(onCanvasMediaPrefChange);
			});
		}
		Spicetify.Player.addEventListener("songchange", () => safe(onSongChange));
		watchPages(0);
		safe(() => initWindowControls(0));
		Object.assign(window.GlassCanvas, {
			refresh: () => onSongChange(),
			performance: (mode) => (mode ? PERF_MODES.some(([id]) => id === mode) && (setPerfProfile(mode), true) : { profile: perfProfile(), ...activePerfPrefs() }),
			background: (mode) => BG_MODES.some(([id]) => id === mode) && (setBackgroundMode(mode), true),
			panels: (mode) => PANEL_MODES.some(([id]) => id === mode) && (setPanelsMode(mode), true),
			glass: () => ({ mode: panelsMode(), ...glassPrefs() }),
			state: () => ({ mode: state.mode, auto: state.auto, performance: perfProfile(), accent: toHex(state.accent), request: state.request }),
			canvas: () => canvasDebugReport(),
			visualizer: () => visualizerDebugReport(),
			diagnostics: () => {
				let webgl = false;
				try {
					const c = document.createElement("canvas");
					webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
				} catch {}
				const report = {
					theme: "GlassCanvasLauncher",
					platform: safe(() => navigator.userAgentData?.platform || navigator.platform || navigator.userAgent) || "unknown",
					spotifyVersion: safe(() => Spicetify.Platform?.version) || "unknown",
					spicetifyConfig: safe(() => ({ current_theme: Spicetify.Config?.current_theme, color_scheme: Spicetify.Config?.color_scheme })) || null,
					webgl,
					kawarpError: state.kawarpError || null,
					mseVp9: typeof MediaSource !== "undefined" && !!MediaSource.isTypeSupported?.(CANVAS_MIME),
					canvasGraphql: !!Spicetify.GraphQL?.Definitions?.canvas,
					batteryApi: canvasState.batterySupport,
					onBattery: !!canvasState.onBattery,
					online: typeof navigator !== "undefined" ? navigator.onLine !== false : true,
					reducedMotion: matchMedia(MOTION_QUERY).matches,
					reducedTransparency: matchMedia(SOLID_SURFACES_QUERY).matches,
					performance: perfProfile(),
					background: backgroundMode(),
					panels: panelsMode(),
					canvasEnvError: canvasState.envError,
					vivy: { loaded: vivyState.loaded, failed: vivyState.failed, reason: vivyState.reason, error: vivyState.error, sourceUrl: vivyState.sourceUrl },
					windowControls: { active: windowControlsState.active, mountedIn: windowControlsState.mountedIn, state: windowControlsState.windowState, tone: windowControlsState.tone, tones: [...windowControlsState.tones], luminance: windowControlsState.luminance, luminances: [...windowControlsState.luminances], source: windowControlsState.source, tainted: windowControlsState.tainted, reason: windowControlsState.reason },
					launcher: launcherDebugReport(),
				};
				console.info("[GlassCanvasLauncher] diagnostics", report);
				return report;
			},
			launcherPrefs: () => ({ ...readLauncherPrefs() }),
			setLauncherPref: (k, v) => setLauncherPref(k, v),
			openSpotlight: () => lclApi.openSpotlight(),
			closeSpotlight: () => lclApi.closeSpotlight(),
			toggleTheater: (force) => lclApi.toggleTheater(force),
			toggleLibraryDrawer: (force) => lclApi.toggleLibraryDrawer(force),
			toggleQueueDrawer: () => lclApi.toggleQueueDrawer(),
			openView: (view, payload) => lclApi.openView(view, payload),
			togglePortal: (force) => lclApi.togglePortal(force),
			_cleanupCanvas: () => cleanupCanvas(),
		});
		window.GlassCanvasLauncher = window.GlassCanvas;
		whenItemReady(0);
	}

	// Flags the current page on <html data-lm-page>. Spicetify.Platform can arrive after the player APIs:
	// wait for its History (bounded to ~10 s).
	function watchPages(attempt) {
		const history = Spicetify.Platform?.History;
		if (!history?.listen) {
			if (attempt < 40) setTimeout(() => watchPages(attempt + 1), 250);
			return;
		}
		const markPage = (location) => {
			setRootDataIfChanged("lmPage", pageKind(location?.pathname));
			safe(syncStuckHeaders);
			safe(checkSpicyLyrics);
			safe(syncVisualizer);
		};
		markPage(history.location);
		history.listen((location) => safe(() => markPage(location)));
	}

	// At startup the player may not know the current item yet: wait for it (bounded to ~10 s).
	function whenItemReady(attempt) {
		if (currentItem() || attempt >= 40) { safe(onSongChange); safe(() => lclApi.refresh()); return; }
		setTimeout(() => whenItemReady(attempt + 1), 250);
	}

	safe(prebootWindowControls);

	(function waitForSpicetify(attempt) {
		const ready = window.Spicetify?.Player?.addEventListener && Spicetify.Config && document.body;
		if (ready) return safe(init);
		if (attempt >= 100) return warn("Spicetify APIs not available — dynamic colour disabled");
		setTimeout(() => waitForSpicetify(attempt + 1), 100);
	})(0);
})();
