/* Landing sky: one fragment shader for the whole picture (sky, clouds, sun with lens flare, grass).
   uMix goes from 0 (overcast dawn) to 1 (clear day). Returns null when WebGL is unavailable, and the
   CSS gradient behind the canvas stays. */
(function (global) {
  'use strict';

  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 uRes;uniform float uT,uMix;',
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<3;i++){v+=a*noise(p);p=p*2.03+17.;a*=.5;}return v;}',
    // One row of grass blades: q.x across, q.y up from the ground, n blades per unit, aa in cell units.
    'float blades(vec2 q,float n,float seed,float aa){',
    ' float x=q.x*n,id=floor(x),fx=fract(x)-.5;',
    ' float h=.13+.2*hash(vec2(id,seed));',
    ' float lean=(hash(vec2(id,seed+7.))-.5)*.8+.12*sin(uT*1.3+id*.7);',
    ' float t=q.y/h;float w=.2*(1.-t*t);',
    ' return (1.-smoothstep(w-aa,w+aa,abs(fx-lean*t*t*.75)))*step(t,1.)*step(0.,t);}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=vec2((uv.x-.5)*asp,uv.y);',
    ' float day=uMix,y=uv.y;',
    ' vec2 sun=vec2(-.3*min(asp,1.5),mix(.24,.6,day));float sd=length(p-sun);',
    ' vec3 col=mix(mix(vec3(.95,.6,.45),vec3(.82,.95,1.),day),mix(vec3(.12,.22,.5),vec3(.22,.62,1.),day),smoothstep(.3,.6,y));',
    ' col=mix(col,mix(vec3(.02,.06,.24),vec3(0.,.3,.84),day),smoothstep(.55,1.,y));',
    // Clouds are the obstacle: thick and grey at dawn, a few white ones by day.
    ' float cover=mix(.36,.6,day);',
    ' float c=smoothstep(cover,cover+.25,fbm(vec2(p.x*1.8+uT*.02,y*5.)+3.));',
    ' col=mix(col,mix(vec3(.5,.46,.58),vec3(1.),day),c*.85*smoothstep(.3,.5,y));',
    ' float lit=.35+.65*day;',
    ' col+=vec3(1.,.95,.85)*(exp(-sd*7.)*.7+exp(-sd*45.)*1.5)*lit;',
    ' float ang=atan(p.y-sun.y,p.x-sun.x);',
    ' col+=vec3(.8,.9,1.)*pow(abs(cos(ang*3.+.4)),40.)*exp(-sd*3.5)*.5*day;',
    ' col+=vec3(.6,.8,1.)*exp(-abs(p.y-sun.y)*60.)*exp(-abs(p.x-sun.x)*2.5)*.5*day;',
    ' float hill=.3+.035*sin(p.x*1.7+.6)+.012*sin(p.x*4.3)+(noise(vec2(p.x*160.,0.))-.5)*.014;',
    ' if(y<hill){',
    '  float d=(hill-y)/hill;',
    '  vec3 g=mix(vec3(.3,.68,.14),vec3(.08,.44,.05),d);',
    '  float s=noise(vec2((p.x+y*.25*sin(p.x*9.+uT*.6))*mix(520.,130.,d),y*mix(26.,3.,d)));',
    '  g*=.8+.4*s;g+=vec3(.5,.7,.1)*pow(s,4.)*.45;',
    '  g+=vec3(.35,.4,.1)*exp(-abs(p.x-sun.x)*1.6)*(1.-d)*.5;',
    '  col=g*mix(vec3(.3,.34,.5),vec3(1.),day);',
    ' }',
    ' float aa=1.5/uRes.x*asp;',
    ' float b2=blades(vec2(p.x+3.,y+.03),64.,1.,aa*64.);',
    ' col=mix(col,mix(vec3(.1,.42,.05),vec3(.45,.82,.16),y*3.2)*mix(.35,1.,day),b2);',
    ' float b1=blades(vec2(p.x,y+.02),37.,5.,aa*37.);',
    ' col=mix(col,mix(vec3(.08,.36,.04),vec3(.62,.93,.26),y*3.)*mix(.35,1.,day),b1);',
    ' col*=1.-.35*dot(uv-.5,uv-.5);',
    ' col+=(hash(gl_FragCoord.xy)-.5)/255.;',
    ' gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }

  function init(canvas) {
    var gl = null;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
    } catch (e) { gl = null; }
    if (!gl) return null;
    var vs = compile(gl, gl.VERTEX_SHADER, VERT);
    var fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    // One triangle that covers the viewport.
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRes = gl.getUniformLocation(prog, 'uRes');
    var uT = gl.getUniformLocation(prog, 'uT');
    var uMix = gl.getUniformLocation(prog, 'uMix');
    var lost = false;
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      lost = true;
      canvas.hidden = true;
    });

    return {
      /** cssW/cssH: viewport size; quality: rendered pixels per CSS pixel (1 = full resolution). */
      render: function (cssW, cssH, quality, time, mix) {
        if (lost) return;
        var w = Math.max(16, Math.round(cssW * quality));
        var h = Math.max(16, Math.round(cssH * quality));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(uRes, w, h);
        gl.uniform1f(uT, time);
        gl.uniform1f(uMix, mix);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  global.LandingSky = { init: init };
})(window);
