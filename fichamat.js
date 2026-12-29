const $=id=>document.getElementById(id);
const dados=JSON.parse(localStorage.getItem('fichaObreiro')||'{}');
const campos=[...document.querySelectorAll('#form input')];
const semAcento=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

function mascaraData(v){
  v=String(v||'').replace(/\D/g,'').slice(0,8);
  if(v.length>4)return v.slice(0,2)+'/'+v.slice(2,4)+'/'+v.slice(4);
  if(v.length>2)return v.slice(0,2)+'/'+v.slice(2);
  return v;
}

campos.forEach(inp=>{
  if(dados[inp.id])inp.value=dados[inp.id];
  if(inp.classList.contains('data')){
    inp.inputMode='numeric'; inp.placeholder='dd/mm/aaaa'; inp.maxLength=10;
  }
  inp.addEventListener('input',()=>{
    if(inp.classList.contains('data'))inp.value=mascaraData(inp.value);
    dados[inp.id]=inp.value;
    salvar();
  });
});

document.querySelectorAll('input.lista').forEach(inp=>{
  const opcoes=(inp.dataset.opcoes||'').split('|').filter(Boolean);
  inp.placeholder='Digite para pesquisar...';
  inp.autocomplete='off';
  const wrap=document.createElement('div');
  wrap.className='listaWrap';
  inp.parentNode.insertBefore(wrap,inp);
  wrap.appendChild(inp);
  const menu=document.createElement('div');
  menu.className='listaMenu';
  wrap.appendChild(menu);

  function desenhar(todas){
    const busca=todas?'':semAcento(inp.value.trim());
    const achadas=opcoes.filter(o=>!busca||semAcento(o).includes(busca));
    menu.innerHTML=achadas.length
      ? achadas.map(o=>`<button type="button" class="${o===inp.value?'marcada':''}">${o}</button>`).join('')
      : '<div class="vazio">Nada encontrado</div>';
    menu.querySelectorAll('button').forEach(b=>{
      b.onmousedown=e=>{
        e.preventDefault();
        inp.value=b.textContent;
        dados[inp.id]=b.textContent;
        menu.classList.remove('aberta');
        salvar();
      };
    });
  }
  inp.addEventListener('focus',()=>{inp.select();desenhar(true);menu.classList.add('aberta')});
  inp.addEventListener('click',()=>{desenhar(true);menu.classList.add('aberta')});
  inp.addEventListener('input',()=>{desenhar();menu.classList.add('aberta')});
  inp.addEventListener('blur',()=>setTimeout(()=>menu.classList.remove('aberta'),120));
});

function progresso(){
  const cheios=campos.filter(i=>i.value.trim()).length;
  const pct=Math.round(cheios/campos.length*100);
  $('barra').style.width=pct+'%';
  $('progressoTxt').textContent=`${cheios} de ${campos.length} campos preenchidos • ${pct}%`;
}
function salvar(){
  localStorage.setItem('fichaObreiro',JSON.stringify(dados));
  progresso();
}

$('foto').onchange=e=>{
  const arq=e.target.files[0]; if(!arq)return;
  const r=new FileReader();
  r.onload=()=>$('fotoBox').innerHTML=`<img src="${r.result}">`;
  r.readAsDataURL(arq);
};
$('btnLimpar').onclick=()=>{
  if(confirm('Limpar toda a ficha?')){
    localStorage.removeItem('fichaObreiro'); location.reload();
  }
};
$('btnImprimir').onclick=()=>{
  document.querySelectorAll('details').forEach(d=>d.open=true); print();
};
$('btnSalvar').onclick=()=>{
  salvar();
  alert('Ficha salva neste aparelho.\n\n'+JSON.stringify(dados,null,2));
};

progresso();