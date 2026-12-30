const API_IGREJAS='https://script.google.com/macros/s/AKfycbycTnPctym3hLXZmsG-M-pgl_ZXNxqmY70GBXlSB9AytjVMVJP4jRZH6jYUx8OcnYiBuQ/exec';
const API_SALVAR='https://script.google.com/macros/s/AKfycbzd_hobzlk6pb1cfdq-cZlmUDUJKzd67NgYOqTVt9fAy7YvTppf4c-Dsh1PFwVVUYCWMQ/exec';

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
  const antigo=modal.querySelector('.campoSenha');
  if(antigo)antigo.remove();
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

const campos=[...document.querySelectorAll('#form input')].filter(i=>i.id!=='foto');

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

const bodas=['','Papel','Algodão','Couro','Flores','Madeira','Açúcar','Latão','Barro','Cerâmica','Estanho','Aço','Seda','Linho','Marfim','Cristal','Safira','Rosa','Turquesa','Água-marinha','Porcelana','Zircão','Louça','Palha','Opala','Prata','Alexandrita','Crisoprásio','Hematita','Erva','Pérola','Nácar','Pinho','Crizopala','Oliveira','Coral','Cedro','Aventurina','Carvalho','Mármore','Esmeralda','Seda','Prata dourada','Azeviche','Carbonato','Rubi','Alabastro','Jaspe','Granito','Heliotrópio','Ouro','Bronze','Antimônio','Cereja','Níquel','Ametista','Cereja','Mogno','Vidro','Cobre','Diamante','Perfume','Safira azul','Platina','Cromo','Zinco','Cádmio','Vinho','Água','Brilhante','Carvalho','Ébano','Álamo','Macieira','Aveleira','Carvalho','Ébano','Álamo','Macieira','Aveleira','Carvalho'];

function anosCompletos(data){
  const p=String(data||'').split('/');
  if(p.length!==3||p[2].length!==4)return null;
  const nasc=new Date(+p[2],+p[1]-1,+p[0]);
  if(isNaN(nasc))return null;
  const hoje=new Date();
  let anos=hoje.getFullYear()-nasc.getFullYear();
  if(hoje.getMonth()<nasc.getMonth()||(hoje.getMonth()===nasc.getMonth()&&hoje.getDate()<nasc.getDate()))anos--;
  return anos<0?null:anos;
}

function atualizarRotulosDatas(){
  const rotuloNasc=$('dataNascimento').closest('.f').querySelector('label');
  const idade=anosCompletos($('dataNascimento').value);
  if(idade===null){
    rotuloNasc.textContent='Data Nascimento';
  }else{
    const faixa=idade<=11?'Criança':idade<=17?'Adolescente':idade<=29?'Jovem':idade<=59?'Adulto':'Idoso';
    rotuloNasc.textContent=`Idade • ${idade} ${idade===1?'ano':'anos'} • ${faixa}`;
  }

  const rotuloCas=$('dataCasamento').closest('.f').querySelector('label');
  const casado=anosCompletos($('dataCasamento').value);
  if(casado===null){
    rotuloCas.textContent='Data Casamento';
  }else if(casado===0){
    rotuloCas.textContent='Data Casamento • menos de 1 ano';
  }else{
    rotuloCas.textContent=`Data Casamento • ${casado} ${casado===1?'ano':'anos'} • Bodas de ${bodas[casado]||casado+' anos'}`;
  }
}
$('dataNascimento').addEventListener('input',atualizarRotulosDatas);
$('dataCasamento').addEventListener('input',atualizarRotulosDatas);

function progresso(){
  atualizarRotulosDatas();
  const casado=$('estadoCivil').value.trim().toUpperCase()==='CASADO';
  $('dataCasamento').disabled=!casado;
  $('nomeConjuge').disabled=!casado;
  $('conjugeCrente').disabled=!casado;
  if(!casado){
    $('dataCasamento').value=''; dados.dataCasamento='';
    $('nomeConjuge').value=''; dados.nomeConjuge='';
    $('conjugeCrente').value=''; dados.conjugeCrente='';
    atualizarRotulosDatas();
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

function mostrarFoto(){
  $('fotoBox').innerHTML=(dados.foto?`<img src="${dados.foto}">`:'📷<br>Foto')
    +'<input type="file" id="foto" accept="image/*" hidden>';
  $('foto').onchange=e=>{
    const arq=e.target.files[0]; if(!arq)return;
    const img=new Image();
    img.onload=()=>{
      const tela=document.createElement('canvas');
      tela.width=240; tela.height=300;
      const ctx=tela.getContext('2d');
      const escala=Math.max(240/img.width,300/img.height);
      const larg=img.width*escala, alt=img.height*escala;
      ctx.drawImage(img,(240-larg)/2,(300-alt)/2,larg,alt);
      dados.foto=tela.toDataURL('image/jpeg',0.7);
      mostrarFoto();
      salvar();
      URL.revokeObjectURL(img.src);
    };
    img.src=URL.createObjectURL(arq);
  };
}
mostrarFoto();

let segurandoFoto=false;
$('fotoBox').addEventListener('contextmenu',e=>{
  if(!dados.foto)return;
  e.preventDefault();
  segurandoFoto=true;
  mostrarMsg('Apagar foto','Apagar a foto desta ficha?',[
    {texto:'Cancelar',classe:'btnModalCancelar'},
    {texto:'Apagar',classe:'btnModalPerigo',acao:()=>{
      dados.foto='';
      mostrarFoto();
      salvar();
    }}
  ]);
});
$('fotoBox').addEventListener('click',e=>{
  if(segurandoFoto){e.preventDefault();segurandoFoto=false;}
});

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

$('btnSalvar').onclick=async()=>{
  salvar();
  const btn=$('btnSalvar');
  btn.disabled=true;
  btn.textContent='Salvando...';
  try{
    const resp=await fetch(API_SALVAR,{
      method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify(dados)
    });
    const texto=await resp.text();
    let retorno;
    try{
      retorno=JSON.parse(texto);
    }catch(e){
      mostrarMsg('Não salvou','O script respondeu outra coisa (código '+resp.status+'):\n\n'+texto.slice(0,300));
      return;
    }
    if(retorno.foto){dados.foto=retorno.foto;mostrarFoto();salvar();}
    if(retorno.senha){dados.senha=retorno.senha;salvar();}
    mostrarMsg(retorno.ok?'Ficha salva':'Não salvou',retorno.mensagem||texto.slice(0,300));
  }catch(erro){
    mostrarMsg('Não salvou','Erro no envio: '+erro.message+'\n\nO rascunho continua salvo neste aparelho.');
  }finally{
    btn.disabled=false;
    btn.textContent='Salvar ficha';
  }
};

let buscando=false, ultimaBusca='';
async function chamarBusca(senha){
  const resp=await fetch(API_SALVAR,{
    method:'POST',
    headers:{'Content-Type':'text/plain;charset=utf-8'},
    body:JSON.stringify({
      acao:'buscar',
      matriculaLocal:$('matriculaLocal').value.trim(),
      cpf:$('cpf').value.replace(/\D/g,''),
      senha:senha||''
    })
  });
  return resp.json();
}

function pedirSenha(){
  const campoSenha=document.createElement('input');
  campoSenha.className='campoSenha';
  campoSenha.type='tel';
  campoSenha.inputMode='numeric';
  campoSenha.maxLength=6;
  campoSenha.placeholder='000000';
  campoSenha.style.cssText='margin-top:12px;text-align:center;font-size:22px;letter-spacing:6px;height:48px';
  mostrarMsg('Senha','Esse cadastro já existe. Digite a senha de 6 dígitos para abrir a ficha.',[
    {texto:'Cancelar',classe:'btnModalCancelar'},
    {texto:'Entrar',classe:'btnModalOk',acao:async()=>{
      const senha=campoSenha.value.trim();
      if(!senha)return;
      try{
        const retorno=await chamarBusca(senha);
        if(retorno.senhaErrada){
          mostrarMsg('Senha errada','A senha não confere. Confira e pesquise de novo.');
          return;
        }
        if(retorno.dados)carregarFicha(retorno.dados);
      }catch(e){
        mostrarMsg('Não consegui','Confira a internet e tente de novo.');
      }
    }}
  ]);
  modal.querySelector('.modalCaixa').insertBefore(campoSenha,modal.querySelector('.modalBotoes'));
  campoSenha.focus();
}

function carregarFicha(registro){
  Object.assign(dados,registro);
  campos.forEach(inp=>{
    inp.value=dados[inp.id]||'';
    if(inp.classList.contains('lista')||inp.id==='congregacao')
      inp.value=inp.value.toUpperCase();
  });
  ['setor','endCong','bairroCong','cidadeCong'].forEach(id=>{
    if($(id))$(id).textContent=titulo(dados[id])||'—';
  });
  mostrarFoto();
  salvar();
  mostrarMsg('Cadastro encontrado','A ficha foi carregada.\n\nAltere o que precisar e aperte Salvar ficha, que ela atualiza sem duplicar.');
}

async function buscarCadastro(){
  const mat=$('matriculaLocal').value.trim();
  const cpf=$('cpf').value.replace(/\D/g,'');
  if(!mat&&cpf.length!==11)return;
  const chave=mat+'|'+cpf;
  if(buscando||chave===ultimaBusca)return;
  buscando=true; ultimaBusca=chave;
  try{
    const retorno=await chamarBusca('');
    if(retorno.pedeSenha)pedirSenha();
  }catch(erro){
  }finally{
    buscando=false;
  }
}
$('matriculaLocal').addEventListener('change',buscarCadastro);
$('cpf').addEventListener('change',buscarCadastro);

progresso();
