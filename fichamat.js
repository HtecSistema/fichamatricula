const API_IGREJAS='https://script.google.com/macros/s/AKfycbycTnPctym3hLXZmsG-M-pgl_ZXNxqmY70GBXlSB9AytjVMVJP4jRZH6jYUx8OcnYiBuQ/exec';

const $=id=>document.getElementById(id);
const dados=JSON.parse(localStorage.getItem('fichaObreiro')||'{}');
const campos=[...document.querySelectorAll('#form input')];
const semAcento=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();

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

const listas=new Map();
function montarLista(inp,opcoes,aoEscolher){
  inp.placeholder='Digite para pesquisar...';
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
          return `<button type="button" data-i="${atual.opcoes.indexOf(o)}" class="${nome===inp.value?'marcada':''}">${nome}</button>`;
        }).join('')
      : '<div class="vazio">Nada encontrado</div>';
    menu.querySelectorAll('button').forEach(b=>{
      b.onmousedown=e=>{
        e.preventDefault();
        const escolhido=atual.opcoes[+b.dataset.i];
        inp.value=typeof escolhido==='string'?escolhido:escolhido.nome;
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
        if($(id)){$(id).value=valor||'';dados[id]=valor||''}
      };
      preencher('setor',igreja.setor);
      preencher('endCong',igreja.endereco);
      preencher('bairroCong',igreja.bairro);
      preencher('cidadeCong',igreja.cidade);
    });
    inp.placeholder='Digite para pesquisar...';
    console.log('Congregações carregadas:',igrejas.length,igrejas[0]);
  }catch(erro){
    inp.placeholder='Digite a congregação';
    console.error('Erro ao buscar congregações:',erro);
  }
}
carregarCongregacoes();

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
