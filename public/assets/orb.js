// Original WebGL artwork: a reactive metallic evidence constellation.
// No external rendering dependency. A CSS orb remains if WebGL is unavailable.
export function initOrb(canvas, initiallyPaused = false) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power',premultipliedAlpha:false});
  if(!gl)return;
  const vertex=`attribute vec2 aPosition;void main(){gl_Position=vec4(aPosition,0.,1.);}`;
  const fragment=`precision mediump float;
uniform vec2 uResolution;uniform vec2 uPointer;uniform float uTime;uniform float uMode;
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float field(vec3 p){
 p.xz=rot(uTime*.12+uPointer.x*.5)*p.xz;p.yz=rot(.3+uPointer.y*.35)*p.yz;
 float wave=sin(p.y*8.+uTime*.4)*sin(p.x*5.+uTime*.25)*sin(p.z*6.);
 float orb=length(p)-.96-wave*.065;
 vec3 q=mod(p+vec3(.23),.46)-vec3(.23);
 float cluster=max(length(q)-.13,length(p)-1.05);
 return mix(orb,cluster,uMode);
}
vec3 normalAt(vec3 p){vec2 e=vec2(.004,0.);return normalize(vec3(field(p+e.xyy)-field(p-e.xyy),field(p+e.yxy)-field(p-e.yxy),field(p+e.yyx)-field(p-e.yyx)));}
void main(){
 vec2 uv=(gl_FragCoord.xy*2.-uResolution)/min(uResolution.x,uResolution.y);
 vec3 ro=vec3(0.,0.,3.65);vec3 rd=normalize(vec3(uv*1.15,-2.8));
 float t=0.;float d=0.;
 for(int i=0;i<55;i++){vec3 pos=ro+rd*t;d=field(pos);if(d<.003||t>5.5)break;t+=d*.82;}
 if(t>5.5){gl_FragColor=vec4(0.);return;}
 vec3 p=ro+rd*t;vec3 n=normalAt(p);vec3 light=normalize(vec3(-1.6,2.4,2.8));vec3 view=normalize(ro-p);
 float diff=max(dot(n,light),0.);float fres=pow(1.-max(dot(n,view),0.),3.);
 vec3 reflected=reflect(-view,n);
 float stripe=pow(.5+.5*sin(reflected.y*11.+reflected.x*5.+uTime*.08),7.);
 float spec=pow(max(dot(reflect(-light,n),view),0.),65.);
 vec3 base=mix(vec3(.025,.09,.055),vec3(.37,.48,.32),diff);
 base+=vec3(.55,.63,.48)*stripe*.52;
 base+=vec3(.7,.9,.69)*spec*.9;
 base+=vec3(.50,.68,.46)*fres*.65;
 float bands=smoothstep(.76,.95,sin(p.y*18.+sin(p.x*5.+uTime*.16)));
 base*=1.-bands*.18;
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 base+=(grain-.5)*.018;
 gl_FragColor=vec4(base,1.);
}`;
  function compile(type,code){const shader=gl.createShader(type);gl.shaderSource(shader,code);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);throw new Error('Shader compile failed');}return shader;}
  let program,vs,fs,buffer;
  try{vs=compile(gl.VERTEX_SHADER,vertex);fs=compile(gl.FRAGMENT_SHADER,fragment);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('Shader link failed');}catch{if(program)gl.deleteProgram(program);if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
  gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,'aPosition');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const uniforms=Object.fromEntries(['uResolution','uPointer','uTime','uMode'].map(key=>[key,gl.getUniformLocation(program,key)]));
  let paused=initiallyPaused,visible=true,frame=0,last=0,time=0,mode=0,targetMode=0,px=0,py=0,targetX=0,targetY=0,disposed=false;
  const mobile=matchMedia('(max-width: 600px)').matches;
  function resize(){const rect=canvas.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,mobile?1:1.4);canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));gl.viewport(0,0,canvas.width,canvas.height);draw();}
  function draw(){if(disposed||gl.isContextLost())return;gl.uniform2f(uniforms.uResolution,canvas.width,canvas.height);gl.uniform2f(uniforms.uPointer,px,py);gl.uniform1f(uniforms.uTime,time);gl.uniform1f(uniforms.uMode,mode);gl.drawArrays(gl.TRIANGLES,0,6);}
  function tick(stamp){frame=0;if(disposed||!visible||document.hidden)return;const elapsed=last?Math.min((stamp-last)/1000,.1):.016;if(stamp-last>=1000/(mobile?24:30)||paused){last=stamp;if(!paused){time+=elapsed;px+=(targetX-px)*.08;py+=(targetY-py)*.08;mode+=(targetMode-mode)*.08;}else{px=targetX;py=targetY;mode=targetMode;}draw();}if(!paused||Math.abs(mode-targetMode)>.01)frame=requestAnimationFrame(tick);}
  function start(){if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(tick);}
  canvas.addEventListener('pointermove',event=>{const r=canvas.getBoundingClientRect();targetX=(event.clientX-r.left)/r.width-.5;targetY=(event.clientY-r.top)/r.height-.5;if(!paused)start();});
  canvas.addEventListener('pointerleave',()=>{targetX=0;targetY=0;});
  const modeButton=document.querySelector('.orb-mode');modeButton?.addEventListener('click',()=>{targetMode=targetMode===0?1:0;modeButton.textContent=targetMode?'Connect':'Disperse';modeButton.setAttribute('aria-pressed',String(Boolean(targetMode)));modeButton.setAttribute('aria-label',targetMode?'Change visual from dispersed to connected':'Change visual from connected to dispersed');if(paused){mode=targetMode;draw();}else start();});
  window.addEventListener('portfolio-motion',event=>{paused=event.detail.paused;last=0;start();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;start();}});
  let observer;if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;start();}},{threshold:0});observer.observe(canvas);}
  let sizeObserver;if('ResizeObserver' in window){sizeObserver=new ResizeObserver(resize);sizeObserver.observe(canvas);}else window.addEventListener('resize',resize);
  canvas.addEventListener('webglcontextlost',()=>{disposed=true;cancelAnimationFrame(frame);document.body.classList.remove('canvas-ready');observer?.disconnect();sizeObserver?.disconnect();if(modeButton)modeButton.hidden=true;});
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);},{once:true});
  window.addEventListener('pageshow',()=>{last=0;start();});
  resize();document.body.classList.add('canvas-ready');if(modeButton)modeButton.hidden=false;start();
}
