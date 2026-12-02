/* Client-side downloads. No generated documents are sent to a third party. */
(function(root){
  'use strict';
  function fileName(title,ext){return (String(title).replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').trim().slice(0,70)||'Homework AI')+'.'+ext;}
  function save(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  function makePresentation(data,Constructor){
    const pptx=new Constructor();pptx.layout='LAYOUT_WIDE';pptx.author='Homework AI';pptx.subject='Учебная презентация';pptx.title=data.title; pptx.lang='ru-RU';
    const shape=pptx.ShapeType;
    for(let i=0;i<data.slides.length;i++){
      const item=data.slides[i],s=pptx.addSlide();s.background={color:'10182D'};
      s.addShape(shape.rect,{x:0,y:0,w:0.16,h:7.5,line:{color:'38D9EA',transparency:100},fill:{color:'38D9EA'}});
      s.addText('HOMEWORK AI  /  УЧЕБНАЯ СТУДИЯ',{x:.7,y:.45,w:11.8,h:.35,fontFace:'Arial',fontSize:12,bold:true,color:'64E0EF',margin:0});
      s.addText(item.title,{x:.7,y:.95,w:11.9,h:1.2,fontFace:'Arial',fontSize:32,bold:true,color:'F1F5FF',margin:0,fit:'shrink',valign:'mid'});
      s.addShape(shape.line,{x:.7,y:2.17,w:11.9,h:0,line:{color:'5B6E9A',width:1}});
      item.bullets.forEach((text,j)=>{
        const y=2.48+j*1.02;
        s.addShape(shape.roundRect,{x:.7,y,w:11.9,h:.87,rectRadius:.13,line:{color:'41557D',width:1},fill:{color:'1A2845'}});
        s.addText(String(j+1).padStart(2,'0'),{x:.95,y:y+.13,w:.6,h:.60,fontFace:'Arial',bold:true,fontSize:19,color:'82DFF3',margin:0,valign:'mid'});
        s.addText(text,{x:1.7,y:y+.08,w:10.55,h:.70,fontFace:'Arial',fontSize:22,color:'F1F5FF',margin:0,fit:'shrink',valign:'mid',breakLine:false});
      });
      s.addText('Материал создан ИИ · проверьте факты',{x:.7,y:7.01,w:10.9,h:.24,fontFace:'Arial',fontSize:10,color:'9EABC7',margin:0});
      s.addText(`${i+1} / ${data.slides.length}`,{x:11.4,y:6.96,w:1.2,h:.32,fontFace:'Arial',fontSize:12,color:'9EABC7',align:'right',margin:0});
    }
    return pptx;
  }
  const xml=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  async function makeWord(data,Zip,outputType='blob'){
    const zip=new Zip();const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';const decl='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    zip.file('[Content_Types].xml',decl+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels',decl+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    function para(text,title=false){return `<w:p><w:pPr><w:spacing w:after="${title?220:120}" w:line="300" w:lineRule="auto"/>${title?'<w:keepNext/>':''}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="${title?36:24}"/>${title?'<w:b/><w:color w:val="22446E"/>':''}</w:rPr><w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`;}
    zip.file('word/document.xml',decl+`<w:document xmlns:w="${ns}"><w:body>${para(data.title,true)}${data.text.split(/\r?\n/).filter(t=>t.trim()).map(t=>para(t)).join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1200" w:right="1200" w:bottom="1200" w:left="1200"/></w:sectPr></w:body></w:document>`);
    return zip.generateAsync({type:outputType,mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'});
  }
  root.StudyExport={fileName,makePresentation,makeWord,async download(data){
    if(data.type==='slides'){
      if(typeof root.PptxGenJS!=='function')throw new Error('Модуль PowerPoint не загрузился. Обнови приложение.');
      await makePresentation(data,root.PptxGenJS).writeFile({fileName:fileName(data.title,'pptx'),compression:true});
    }else{
      if(typeof root.JSZip!=='function')throw new Error('Модуль Word не загрузился. Обнови приложение.');
      save(await makeWord(data,root.JSZip),fileName(data.title,'docx'));
    }
  },text(data){save(new Blob(['\ufeff',data.title+'\n\n'+(data.text||data.slides.map(s=>s.title+'\n'+s.bullets.join('\n')).join('\n\n'))],{type:'text/plain;charset=utf-8'}),fileName(data.title,'txt'));}};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.StudyExport;
})(typeof window!=='undefined'?window:globalThis);
