/* Shared pure validation and plotting helpers. No HTML, eval, or arbitrary URLs. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.YHAIMathCore=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const text=(s,n=240)=>typeof s==='string'?s.trim().slice(0,n):'';
const num=(x,min,max)=>typeof x==='number'&&Number.isFinite(x)&&x>=min&&x<=max;
const int=(x,min,max)=>Number.isInteger(x)&&num(x,min,max);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const commands=new Set('frac dfrac tfrac sqrt root over times cdot div pm mp le leq ge geq ne neq approx equiv sim in notin subset subseteq cup cap setminus emptyset infinity infty pi alpha beta gamma delta epsilon varepsilon theta vartheta lambda mu sigma phi varphi omega rho tau Delta Gamma Sigma Omega Phi Theta Lambda left right lvert rvert vert lVert rVert langle rangle lbrace rbrace mid big Big bigg Bigg bigl bigr Bigl Bigr sin cos tan cot arcsin arccos arctan log ln exp lim sum prod int iint oint partial nabla vec overline underline hat widehat bar dot ddot text textrm mathrm mathbf mathit mathbb mathcal operatorname begin end cases matrix pmatrix bmatrix vmatrix Vmatrix aligned gather gathered quad qquad displaystyle textstyle scriptstyle binom dbinom tbinom circ degree angle triangle perp parallel to rightarrow leftarrow implies iff Longrightarrow longrightarrow ldots cdots dots colon mod pmod bmod not forall exists Re Im min max gcd det'.split(' '));
function latex(s){s=text(s,1600);if(!s||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s))return '';
 // Reject oversized constructs, URLs, macros, HTML and unknown TeX commands.
 for(const m of s.matchAll(/\\([A-Za-z]+|[^A-Za-z])/g)){const c=m[1];if(!commands.has(c)&&!['\\','{','}','|',',',';',':','!',' ','%','_','$','#','&','[',']','(',')'].includes(c))return '';}
 for(const m of s.matchAll(/\\(?:begin|end)\s*\{([^}]+)\}/g))if(!['cases','matrix','pmatrix','bmatrix','vmatrix','Vmatrix','aligned','gathered'].includes(m[1]))return '';
 let depth=0;for(let i=0;i<s.length;i++){if(s[i]==='\\'&&/[{}]/.test(s[i+1]||'')){i++;continue;}if(s[i]==='{')depth++;if(s[i]==='}')depth--;if(depth<0||depth>32)return '';}if(depth)return '';
 return s;
}
function math(m){if(!obj(m))return null;const input_latex=latex(m.input_latex),final_latex=latex(m.final_latex);const steps_latex=Array.isArray(m.steps_latex)?m.steps_latex.slice(0,12).map(latex).filter(Boolean):[];return input_latex||final_latex||steps_latex.length?{input_latex,steps_latex,final_latex}:null;}
const colors=new Set(['blue','purple','green','orange','red','gray','black','white','none']);
const color=(x,d)=>colors.has(x)?x:d;
function shape(s){if(!obj(s))return null;const t=s.kind,c={kind:t,stroke:color(s.stroke,'blue'),fill:color(s.fill,'none')};const xy=(x,y)=>num(x,0,1000)&&num(y,0,1000);let r;
 if(t==='line'&&xy(s.x1,s.y1)&&xy(s.x2,s.y2))r={x1:s.x1,y1:s.y1,x2:s.x2,y2:s.y2,dashed:s.dashed===true,arrow:s.arrow===true};
 if(t==='circle'&&xy(s.cx,s.cy)&&num(s.r,1,500))r={cx:s.cx,cy:s.cy,r:s.r};
 if(t==='ellipse'&&xy(s.cx,s.cy)&&num(s.rx,1,500)&&num(s.ry,1,500))r={cx:s.cx,cy:s.cy,rx:s.rx,ry:s.ry};
 if(t==='rect'&&xy(s.x,s.y)&&num(s.width,1,1000-s.x)&&num(s.height,1,1000-s.y))r={x:s.x,y:s.y,width:s.width,height:s.height};
 if((t==='polygon'||t==='polyline')&&Array.isArray(s.points)&&s.points.length>=(t==='polygon'?3:2)&&s.points.length<=60&&s.points.every(p=>Array.isArray(p)&&p.length===2&&xy(p[0],p[1])))r={points:s.points.map(p=>[p[0],p[1]])};
 if(t==='text'&&xy(s.x,s.y)&&text(s.text,90))r={x:s.x,y:s.y,text:text(s.text,90)};
 if(t==='point'&&xy(s.x,s.y))r={x:s.x,y:s.y};
 return r?{...c,...r}:null;
}
function graph(g){if(!obj(g)||!num(g.x_min,-10000,10000)||!num(g.x_max,-10000,10000)||!num(g.y_min,-10000,10000)||!num(g.y_max,-10000,10000)||g.x_max-g.x_min<.001||g.y_max-g.y_min<.001)return null;
 const series=(Array.isArray(g.series)?g.series:[]).slice(0,4).map(s=>{if(!obj(s))return null;let out={kind:s.kind,label:text(s.label,100),color:color(s.color,'blue')};
 if(s.kind==='points'){if(!Array.isArray(s.points)||s.points.length<1||s.points.length>200||!s.points.every(p=>Array.isArray(p)&&p.length===2&&num(p[0],-1e6,1e6)&&num(p[1],-1e6,1e6)))return null;return {...out,points:s.points.map(p=>[...p]),connect:s.connect===true};}
 if(s.kind==='polynomial'){if(!Array.isArray(s.coefficients)||s.coefficients.length<1||s.coefficients.length>5||!s.coefficients.every(v=>num(v,-10000,10000)))return null;return {...out,coefficients:[...s.coefficients]};}
 if(!['abs','sqrt','reciprocal','sin','cos','exp','log'].includes(s.kind)||![s.a,s.b,s.c,s.d].every(v=>num(v,-10000,10000)))return null;return {...out,a:s.a,b:s.b,c:s.c,d:s.d};}).filter(Boolean);
 return series.length?{x_min:g.x_min,x_max:g.x_max,y_min:g.y_min,y_max:g.y_max,series}:null;
}
function evaluate(s,x){if(s.kind==='polynomial')return s.coefficients.reduceRight((v,a)=>v*x+a,0);const z=s.b*(x-s.c);const f={abs:Math.abs,sqrt:Math.sqrt,reciprocal:t=>t===0?NaN:1/t,sin:Math.sin,cos:Math.cos,exp:Math.exp,log:Math.log}[s.kind];return f?s.a*f(z)+s.d:NaN;}
function visual(v){if(!obj(v))return null;const base={type:v.type,title:text(v.title,160),description:text(v.description,800)};const d=v.data;
 if(['fraction_bar','fraction_circle'].includes(v.type)&&obj(d)&&int(d.parts,1,24)&&int(d.filled,0,d.parts))return {...base,data:{parts:d.parts,filled:d.filled}};
 if(v.type==='number_line'&&obj(d)&&num(d.min,-10000,10000)&&num(d.max,-10000,10000)&&d.max-d.min>=.001&&Array.isArray(d.marks)){const marks=d.marks.slice(0,20).filter(m=>obj(m)&&num(m.value,d.min,d.max)).map(m=>({value:m.value,label:text(m.label,40),open:m.open===true}));return {...base,data:{min:d.min,max:d.max,marks}};}
 if(['graph','coordinate_plane'].includes(v.type)){const g=graph(d);return g?{...base,data:g}:null;}
 if(['geometry','diagram','sentence_scheme','illustration'].includes(v.type)&&Array.isArray(v.shapes)){const shapes=v.shapes.slice(0,100).map(shape).filter(Boolean);if(shapes.length)return {...base,shapes};}
 // Older response types remain descriptive, but ASCII art is not used.
 return base.description?{...base,type:'description'}:null;
}
function recognition(r){if(!obj(r))return null;const t=text(r.text,15000),l=latex(r.latex),uncertain=r.uncertain===true, note=text(r.note,500);return t||l||uncertain?{text:t,latex:l,uncertain,note}:null;}
function imageData(s){if(typeof s!=='string'||s.length>420000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(s))return false;const b=s.slice(23);return b.length%4===0&&b.startsWith('/9j/');}
return {latex,math,visual,recognition,imageData,evaluate};
});
