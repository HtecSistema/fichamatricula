const API_IGREJAS='https://script.google.com/macros/s/AKfycbycTnPctym3hLXZmsG-M-pgl_ZXNxqmY70GBXlSB9AytjVMVJP4jRZH6jYUx8OcnYiBuQ/exec';

const $=id=>document.getElementById(id);
const dados=JSON.parse(localStorage.getItem('fichaObreiro')||'{}');
if((dados.denomPertencia||'').includes('|'))dados.denomPertencia='';
const semAcento=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const titulo=s=>String(s||'').toLowerCase()
  .replace(/(^|[\s\-\/])(\S)/g,(m,antes,letra)=>antes+letra.toUpperCase());

const modal=document.createElement('div');
modal.className='modalFundo';
modal.innerHTML=`<div class="modalCaixa">
  <h4 class="modalTitulo"></h4>
  <p class="modalTexto"></p>
  <div class="modalBotoes"></div>
</div>`;
document.body.appendChild(modal);

function mostrarMsg(tituloMsg,texto,botoes){
  modal.querySelector('.modalTitulo').textContent=tituloMsg;
  modal.querySelector('.modalTexto').textContent=texto;
  const area=modal.querySelector('.modalBotoes');
  area.innerHTML='';
  (botoes||[{texto:'OK',classe:'btnModalOk'}]).forEach(b=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className=b.classe;
    btn.textContent=b.texto;
    btn.onclick=()=>{
      modal.classList.remove('aberta');
      if(b.acao)b.acao();
    };
    area.appendChild(btn);
  });
  modal.classList.add('aberta');
}
modal.addEventListener('click',e=>{
  if(e.target===modal)modal.classList.remove('aberta');
});

['setor','endCong','bairroCong','cidadeCong'].forEach(id=>{
  let el=$(id);
  if(!el)return;
  if(el.tagName==='INPUT'){
    const div=document.createElement('div');
    div.id=id;
    el.replaceWith(div);
    el=div;
  }
  el.className='valor';
  el.removeAttribute('style');
  el.textContent=titulo(dados[id])||'—';
});

const campos=[...document.querySelectorAll('#form input')];

function mascaraData(v){
  v=String(v||'').replace(/\D/g,'').slice(0,8);
  if(v.length>4)return v.slice(0,2)+'/'+v.slice(2,4)+'/'+v.slice(4);
  if(v.length>2)return v.slice(0,2)+'/'+v.slice(2);
  return v;
}

campos.forEach(inp=>{
  if(dados[inp.id])inp.value=dados[inp.id];
  if(inp.classList.contains('lista')||inp.id==='congregacao')
    inp.value=inp.value.toUpperCase();
  if(inp.classList.contains('data')){
    inp.inputMode='numeric'; inp.placeholder='dd/mm/aaaa'; inp.maxLength=10;
  }
  inp.addEventListener('input',()=>{
    if(inp.classList.contains('data'))inp.value=mascaraData(inp.value);
    if(inp.classList.contains('lista')||inp.id==='congregacao')
      inp.value=inp.value.toUpperCase();
    dados[inp.id]=inp.value;
    salvar();
  });
});

const listas=new Map();
function montarLista(inp,opcoes,aoEscolher){
  inp.autocomplete='off';
  let menu=listas.get(inp)?.menu;
  if(!menu){
    const wrap=document.createElement('div');
    wrap.className='listaWrap';
    inp.parentNode.insertBefore(wrap,inp);
    wrap.appendChild(inp);
    menu=document.createElement('div');
    menu.className='listaMenu';
    wrap.appendChild(menu);
    inp.addEventListener('focus',()=>{inp.select();desenhar(true);menu.classList.add('aberta')});
    inp.addEventListener('click',()=>{desenhar(true);menu.classList.add('aberta')});
    inp.addEventListener('input',()=>{desenhar();menu.classList.add('aberta')});
    inp.addEventListener('blur',()=>setTimeout(()=>menu.classList.remove('aberta'),120));
  }
  listas.set(inp,{opcoes,aoEscolher,menu});
  function desenhar(todas){
    const atual=listas.get(inp);
    const busca=todas?'':semAcento(inp.value);
    const achadas=atual.opcoes.filter(o=>{
      const nome=typeof o==='string'?o:o.nome;
      return !busca||semAcento(nome).includes(busca);
    });
    menu.innerHTML=achadas.length
      ? achadas.map(o=>{
          const nome=typeof o==='string'?o:o.nome;
          return `<button type="button" data-i="${atual.opcoes.indexOf(o)}" class="${nome.toUpperCase()===inp.value?'marcada':''}">${nome}</button>`;
        }).join('')
      : '<div class="vazio">Nada encontrado</div>';
    menu.querySelectorAll('button').forEach(b=>{
      b.onmousedown=e=>{
        e.preventDefault();
        const escolhido=atual.opcoes[+b.dataset.i];
        const nome=typeof escolhido==='string'?escolhido:escolhido.nome;
        inp.value=nome.toUpperCase();
        dados[inp.id]=inp.value;
        menu.classList.remove('aberta');
        if(atual.aoEscolher)atual.aoEscolher(escolhido);
        salvar();
      };
    });
  }
}

document.querySelectorAll('input.lista').forEach(inp=>{
  montarLista(inp,(inp.dataset.opcoes||'').split('|').filter(Boolean));
});

async function carregarCongregacoes(){
  const inp=$('congregacao');
  if(!inp)return;
  montarLista(inp,[]);
  inp.placeholder='Carregando congregações...';
  try{
    const resp=await fetch(API_IGREJAS);
    const igrejas=await resp.json();
    montarLista(inp,igrejas,igreja=>{
      const preencher=(id,valor)=>{
        dados[id]=valor||'';
        if($(id))$(id).textContent=titulo(valor)||'—';
      };
      preencher('setor',igreja.setor);
      preencher('endCong',igreja.endereco);
      preencher('bairroCong',igreja.bairro);
      preencher('cidadeCong',igreja.cidade);
    });
    inp.placeholder='Digite para pesquisar...';
  }catch(erro){
    inp.placeholder='Digite a congregação';
    mostrarMsg('Congregações','Não consegui carregar a lista de congregações. Confira a internet e recarregue a página.');
  }
}
carregarCongregacoes();

$('cep').addEventListener('input',async()=>{
  let v=$('cep').value.replace(/\D/g,'').slice(0,8);
  $('cep').value=v.length>5?v.slice(0,5)+'-'+v.slice(5):v;
  dados.cep=$('cep').value;
  if(v.length!==8)return;
  try{
    const r=await fetch('https://viacep.com.br/ws/'+v+'/json/');
    const j=await r.json();
    if(j.erro)return;
    const preencher=(id,valor)=>{
      if(!valor)return;
      $(id).value=valor;
      dados[id]=valor;
    };
    preencher('endereco',j.logradouro);
    preencher('bairro',j.bairro);
    preencher('cidade',j.localidade);
    preencher('complemento',j.complemento);
    salvar();
    $('numero').focus();
  }catch(e){}
});

function progresso(){
  const casado=$('estadoCivil').value.trim().toUpperCase()==='CASADO';
  $('dataCasamento').disabled=!casado;
  $('nomeConjuge').disabled=!casado;
  $('conjugeCrente').disabled=!casado;
  if(!casado){
    $('dataCasamento').value=''; dados.dataCasamento='';
    $('nomeConjuge').value=''; dados.nomeConjuge='';
    $('conjugeCrente').value=''; dados.conjugeCrente='';
  }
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
  mostrarMsg('Limpar ficha','Limpar toda a ficha? Isso apaga o rascunho salvo neste aparelho.',[
    {texto:'Cancelar',classe:'btnModalCancelar'},
    {texto:'Limpar',classe:'btnModalPerigo',acao:()=>{
      localStorage.removeItem('fichaObreiro');
      location.reload();
    }}
  ]);
};
$('btnImprimir').onclick=()=>{
  document.querySelectorAll('details').forEach(d=>d.open=true); print();
};
$('btnSalvar').onclick=()=>{
  salvar();
  mostrarMsg('Ficha salva','Ficha salva neste aparelho.\n\n'+JSON.stringify(dados,null,2));
};

progresso();
