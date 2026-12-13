/* Puff 03. Draws only the seven assembled groups in our validated, local GLB. */
"use strict";
const Optic=(()=>{
 const vertex='#version 300 es\n'+
 'precision highp float;\n'+
 'layout(location=0) in vec3 point; layout(location=1) in vec3 normal;layout(location=2) in vec4 shade;\n'+
 'uniform vec3 pivot;uniform float twist,push,ratio,span,distanceToCam,originY,originZ;uniform mat3 view;\n'+
 'out vec3 P;out vec3 N;out float occlusion;\n'+
 'void main(){float c=cos(twist),s=sin(twist);mat3 spin=mat3(c,s,0.,-s,c,0.,0.,0.,1.);'+
 'vec3 p=spin*(point-pivot)+pivot+vec3(0,0,push);'+
 'P=view*(p*29.411765-vec3(0.,originY,originZ));N=view*spin*normal;occlusion=shade.r;'+
 'float z=distanceToCam-P.z;float m=2.*distanceToCam/span;'+
 'gl_Position=vec4(m*P.x,m*ratio*P.y,1.018*z-2.018,z);}';
 const fragment='#version 300 es\n'+
 'precision highp float;in vec3 P;in vec3 N;in float occlusion;out vec4 color;\n'+
 'uniform vec4 paint;uniform vec3 finish;uniform float distanceToCam;\n'+
 'float diffuse(vec3 n,vec3 d){return max(0.,dot(n,normalize(d)));}'+
 'float lamp(vec3 d,vec3 e,float w,float roughness){return smoothstep(w-.114*roughness-.016,w+.011*roughness+.003,dot(d,normalize(e)));}'+
 'vec3 studio(vec3 r,float a){vec3 v=mix(vec3(.073,.123,.155),vec3(.79,.967,1.01),smoothstep(-.4,.99,r.y));'+
 'v+=vec3(1.18,1.01,.86)*2.46*lamp(r,vec3(-.74,.77,.2),.817,a);'+
 'v+=vec3(.894,1.02,1.19)*2.32*lamp(r,vec3(.91,.5,-.376),.926,a);'+
 'v+=vec3(.318,.423,.435)*lamp(r,vec3(.22,-.75,.64),.757,a);'+
 'v+=vec3(.93,1.12,1.57)*1.38*lamp(r,vec3(-.666,-.114,-.6),.96,a);'+
 'v*=1.-.57*lamp(r,vec3(-.15,-.18,1.),.74,a);return v;}'+
 'float spec(vec3 n,vec3 v,vec3 d,float a){float h=max(.0001,dot(n,normalize(v+normalize(d))));return pow(h,2./max(.006,a*a))*(.092/(.013+a*a));}'+
 'void main(){vec3 n=normalize(N); vec3 v=normalize(vec3(.12,.09,distanceToCam)-P);vec3 r=reflect(-v,n);'+
 'float specular=finish.x, rough=finish.y;float fres=pow(1.-max(0.,min(dot(n,v),1.)),4.);'+
 'vec3 light=vec3(-.714,.872,.629),fill=vec3(.876,.457,.496),rim=vec3(.517,.642,-1.);'+
 'vec3 albedo=paint.rgb;vec3 f=mix(vec3(.036),albedo,specular);'+
 'vec3 base=vec3(.163,.195,.198)+vec3(.116,.166,.174)*(n.y*.5+.5);'+
 'base+=vec3(1.39,1.197,1.068)*diffuse(n,light)+vec3(.31,.42,.502)*diffuse(n,fill)+vec3(.91,.791,.664)*diffuse(n,rim);'+
 'vec3 result=albedo*base*(1.-specular*.93);'+
 'result+=mix(f,vec3(.836),fres*.662)*studio(r,rough)*(.617-.212*rough);'+
 'result+=f*(spec(n,v,light,rough)+.41*spec(n,v,fill,rough)+.63*spec(n,v,rim,rough));'+
 'result+=.132*fres*vec3(.65,.862,1.);'+
 'result*=mix(.21,1.,occlusion*occlusion);result+=finish.z*albedo;'+
 'result=result/(.81+result*.378);result=pow(max(vec3(0),result),vec3(.454545));'+
 'color=vec4(result,paint.a);}';
 function shade(gl,type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
 const mul=(A,B)=>Array.from({length:9},(_,i)=>{let r=i%3,b=i-r;return A[r]*B[b]+A[3+r]*B[b+1]+A[6+r]*B[b+2]});
 const rx=n=>[1,0,0,0,Math.cos(n),Math.sin(n),0,-Math.sin(n),Math.cos(n)];
 const ry=n=>[Math.cos(n),0,-Math.sin(n),0,1,0,Math.sin(n),0,Math.cos(n)];
 const rz=n=>[Math.cos(n),Math.sin(n),0,-Math.sin(n),Math.cos(n),0,0,0,1];
 function read(bytes){
   const view=new DataView(bytes);
   if(view.getUint32(0,true)!==1179937895||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength) throw Error("Invalid model");
   const n=view.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n)));
   if(doc.nodes.length!==7||doc.asset.version!=='2.0'||n+28+doc.buffers[0].byteLength!==bytes.byteLength)throw Error('Invalid scene');
   return {doc,bin:new Uint8Array(bytes,n+28)};
 }
 function attach(canvas,bytes){
   const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:false,alpha:true,powerPreference:'low-power'});
   if(!gl)throw Error('WebGL2 not available');
   const p=gl.createProgram();gl.attachShader(p,shade(gl,gl.VERTEX_SHADER,vertex));gl.attachShader(p,shade(gl,gl.FRAGMENT_SHADER,fragment));gl.linkProgram(p);
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
   gl.useProgram(p);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);
   const {doc,bin}=read(bytes),uni={};
   for(const k of ['view','paint','finish','distanceToCam','span','ratio','originY','originZ','pivot','push','twist'])uni[k]=gl.getUniformLocation(p,k);
   const buffers={};
   for(const target of [gl.ARRAY_BUFFER,gl.ELEMENT_ARRAY_BUFFER]){
      buffers[target]=gl.createBuffer();gl.bindBuffer(target,buffers[target]);gl.bufferData(target,bin,gl.STATIC_DRAW);
   }
   const parts=doc.nodes.flatMap((node,gi)=>doc.meshes[node.mesh].primitives.map((pr)=>{
      const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffers[gl.ARRAY_BUFFER]);
      for(let [i,k]of ['POSITION','NORMAL','COLOR_0'].entries()){
        const a=doc.accessors[pr.attributes[k]];gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,i===2?4:3,a.componentType,!!a.normalized,0,doc.bufferViews[a.bufferView].byteOffset);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffers[gl.ELEMENT_ARRAY_BUFFER]);gl.bindVertexArray(null);
      const k=doc.accessors[pr.indices],mat=doc.materials[pr.material],e=mat.pbrMetallicRoughness;
      return {gi,vao,offset:doc.bufferViews[k.bufferView].byteOffset,count:k.count,name:mat.name,alpha:e.baseColorFactor[3],paint:e.baseColorFactor,
       finish:[e.metallicFactor,e.roughnessFactor,mat.name==='Glass glint'?.26:0],motion:node.extras};
   })).sort((a,b)=>b.alpha-a.alpha);
   const draw=(width,height,angle,vertical,expansion,tint,pose=.0)=>{
       if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
       const aspect=width/height,X=expansion,e=X*X*(3.-2.*X);
       gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
       gl.uniform1f(uni.distanceToCam,10.+3.18*e);gl.uniform1f(uni.ratio,aspect);
       gl.uniform1f(uni.span,Math.max(4.969+1.976*e,aspect*(3.896+.924*e))*(1.+.065*Math.abs(Math.sin(angle))+.406*Math.abs(Math.sin(vertical))*(.546+.551*e)));
       gl.uniform1f(uni.originY,.0);gl.uniform1f(uni.originZ,.189+1.378*e);
       gl.uniformMatrix3fv(uni.view,false,mul(rz(.061-.111*e+pose),mul(rx(vertical+.078*e),ry(angle+.704*e))));
       for(let item of parts){
          const q=Math.max(0,Math.min(1,X*1.173-.023*(6-item.gi))),m=q*q*(3-2*q);
          gl.uniform1f(uni.twist,item.motion.twist*m);gl.uniform1f(uni.push,item.motion.push*m);
          gl.uniform3fv(uni.pivot,item.motion.pivot);
          const a=tint[item.name]||item.paint;
          gl.uniform4fv(uni.paint,a);gl.uniform3fv(uni.finish,item.finish);
          if(item.alpha<1){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
          gl.bindVertexArray(item.vao);gl.drawElements(gl.TRIANGLES,item.count,gl.UNSIGNED_SHORT,item.offset);
       }
       gl.bindVertexArray(null);gl.depthMask(true);gl.disable(gl.BLEND);
   };
   return {draw,ok:()=>gl.getError()===gl.NO_ERROR&&!gl.isContextLost()};
 }
 return {attach};
})();
