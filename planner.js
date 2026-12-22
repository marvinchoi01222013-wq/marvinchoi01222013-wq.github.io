'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const fields=['name','ask','choices','jobs'];
 const samples=[fields.map(id=>$(id).value),
  ['Study session','Which topic should we review first?','Practice questions\nEssay plans\nDefinitions','Bring practice questions\nChoose a timekeeper\nSummarise the session'],
  ['Team practice','What should we practise on Friday?','Passing\nShooting\nDefence','Check the court\nBring the cones\nPlan a warm-up']];
 const lines = value => value.split('\n').map(x=>x.trim()).filter(Boolean);
 function list(id, values) {
   $(id).replaceChildren(...values.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 }
 let version=0;
 function draw(){
   version++;
   const [name,ask,choices,jobs]=fields.map(id=>$(id).value.trim());
   const options=lines(choices), tasks=lines(jobs);
   $('planName').textContent=name||'Untitled plan';$('question').textContent=ask;
   list('choicesList',options);list('tasksList',tasks);$('taskTitle').hidden=!tasks.length;
   const error= options.length<2||options.length>6?'Add two to six options.':
     options.some(opt=>opt.length>80)?'Shorten each choice to 80 characters.':
     new Set(options.map(x=>x.toLowerCase())).size!==options.length?'Give each choice a different name.':'';
   $('choices').setAttribute('aria-invalid',String(!!error));
   $('problem').textContent=error||(!ask||!name?'Enter a plan name and a question.':'');
   $('copy').disabled=$('options').disabled=!!$('problem').textContent;
   $('result').textContent='';$('manual').hidden=true;$('manual').value='';
   return {options:options.join('\n'),copy:[name,ask,...options.map(x=>'• '+x),...(tasks.length?['','To do',...tasks.map(x=>'□ '+x)]:[])].join('\n')};
 }
 fields.forEach(id=>$(id).addEventListener('input',draw));
 $('use').onclick=()=>{fields.forEach((id,i)=>$(id).value=samples[$('sample').selectedIndex][i]);draw();$('name').focus()};
 for(const id of ['options','copy'])$(id).onclick=async()=>{
   const text=draw()[id], rev=version;
   try{await navigator.clipboard.writeText(text);if(rev===version)$('result').textContent=id==='copy'?'Plan copied.':'Options copied, one per line.'}
   catch{if(rev!==version)return;const area=$('manual');area.hidden=false;area.value=text;area.focus();area.select();$('result').textContent='Copy the selected text using your device’s Copy command.'}
 };
 $('actions').hidden=false;draw();
})();
