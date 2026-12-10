/* Landing sky: one fragment shader that is both the 8-bit night (rendered tiny, upscaled) and the
   realistic sunrise ocean (rendered at full size). The caller picks the pixel size per frame, so the
   retro part costs almost nothing. Returns null when WebGL is unavailable (CSS gradient stays). */
(function (global) {
  'use strict';

  var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  var FRAG = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 uRes;uniform float uT,uMix,uQ;',
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    ' return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<3;i++){v+=a*noise(p);p=p*2.03+17.;a*=.5;}return v;}',
    'vec3 rainbow(float x){return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67)));}',
    'void main(){',
    ' vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;vec2 p=vec2((uv.x-.5)*asp,uv.y);',
    ' vec3 col=vec3(0.);',
    ' if(uMix<1.){',
    // Night: stars on a fixed grid (single pixels at low resolution) and the home planet's limb.
    '  vec3 n=mix(vec3(.02,.03,.07),vec3(.05,.07,.17),uv.y);',
    '  vec2 g=p*90.;float h=hash(floor(g));',
    '  n+=step(.966,h)*(.55+.45*sin(uT*3.+h*40.))*smoothstep(.7,.1,length(fract(g)-.5));',
    '  float d=length(p-vec2(0.,-1.25));',
    '  vec3 pl=mix(vec3(.03,.08,.2),vec3(.1,.36,.82),smoothstep(1.3,1.45,d));',
    '  n=mix(n,pl,smoothstep(1.47,1.45,d));',
    '  n+=vec3(.2,.5,1.)*exp(-abs(d-1.46)*30.)*.6;',
    '  col=n*(1.-uMix);',
    ' }',
    ' if(uMix>0.){',
    '  float hz=.4;vec2 sun=vec2(0.,hz+.03);float sd=length(p-sun);vec3 dc;',
    '  if(uv.y>hz){',
    '   float y=(uv.y-hz)/(1.-hz);',
    '   dc=mix(vec3(1.,.86,.72),vec3(.3,.64,1.),smoothstep(0.,.45,y));',
    '   dc=mix(dc,vec3(.09,.32,.78),smoothstep(.4,1.,y));',
    '   float c=smoothstep(.5,.78,fbm(vec2(p.x*2.4+uT*.015,y*7.))+(1.-y)*.12);',
    '   dc=mix(dc,vec3(1.,.97,.95),c*.7*smoothstep(0.,.14,y));',
    '   dc+=vec3(1.,.8,.55)*exp(-sd*6.)*.8+vec3(1.)*exp(-sd*38.);',
    // The arch of light on the horizon.
    '   dc+=rainbow(atan(p.y-sun.y,p.x)*.16+uT*.03)*exp(-abs(sd-.17)*85.)*1.1;',
    '  }else{',
    '   float z=1./(hz-uv.y+.025);vec2 w=vec2(p.x*z,z);',
    '   float n=fbm(vec2(w.x*.8,w.y*.5+uT*.35))+.5*fbm(vec2(w.x*1.9-uT*.2,w.y*1.1));',
    '   float fade=exp(-(hz-uv.y)*5.);',
    '   dc=mix(vec3(.04,.22,.55),vec3(.45,.72,1.),fade);',
    '   dc=mix(dc,vec3(1.,.86,.72),fade*fade*.7);',
    '   float ca=pow(1.-abs(sin(n*8.)),5.)*(1.-fade*.8);',
    '   dc+=rainbow(n*1.3+p.x*.4+uT*.04)*ca*.45;',
    '   dc+=vec3(1.,.9,.75)*exp(-abs(p.x+(n-.75)*.3)*(3.+10.*fade))*(.35+ca*.9);',
    '  }',
    '  col+=dc*uMix;',
    ' }',
    ' col*=1.-.5*dot(uv-.5,uv-.5);',
    ' if(uQ>0.)col=floor(col*uQ+.5)/uQ;',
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
    var uQ = gl.getUniformLocation(prog, 'uQ');
    var lost = false;
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      lost = true;
      canvas.hidden = true;
    });

    return {
      /** cssW/cssH: viewport size; pixel: CSS pixels per rendered pixel (1 = full resolution). */
      render: function (cssW, cssH, pixel, time, mix, quant) {
        if (lost) return;
        var w = Math.max(16, Math.round(cssW / pixel));
        var h = Math.max(16, Math.round(cssH / pixel));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        var crisp = pixel > 1.6 ? 'pixelated' : 'auto';
        if (canvas.style.imageRendering !== crisp) canvas.style.imageRendering = crisp;
        gl.uniform2f(uRes, w, h);
        gl.uniform1f(uT, time);
        gl.uniform1f(uMix, mix);
        gl.uniform1f(uQ, quant);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  global.LandingSky = { init: init };
})(window);
