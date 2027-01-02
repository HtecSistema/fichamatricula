const API_IGREJAS='https://script.google.com/macros/s/AKfycbycTnPctym3hLXZmsG-M-pgl_ZXNxqmY70GBXlSB9AytjVMVJP4jRZH6jYUx8OcnYiBuQ/exec';
const API_SALVAR='https://script.google.com/macros/s/AKfycbzd_hobzlk6pb1cfdq-cZlmUDUJKzd67NgYOqTVt9fAy7YvTppf4c-Dsh1PFwVVUYCWMQ/exec';
const API_ADM='https://script.google.com/macros/s/AKfycbweQ8EySEhqCUupCj9E7ofKFFzlwecjdeQUbw-avorTsLVmXaqcTvBdN-VJiNOhbyOw/exec';
const API_VINCULUM='https://script.google.com/macros/s/AKfycbxLXw-nu5oXXtjE8HKik_W_bbT9CGjTNJWw-dUm4wWYv-hjcz1dOhMHLxoUTRHGJA3D0A/exec';

const $=id=>document.getElementById(id);
const dados=JSON.parse(localStorage.getItem('fichaObreiro')||'{}');
if((dados.denomPertencia||'').includes('|'))dados.denomPertencia='';
const semAcento=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const titulo=s=>String(s||'').toLowerCase()
  .replace(/(^|[\s\-\/])(\S)/g,(m,antes,letra)=>antes+letra.toUpperCase());
const normalizarMat=v=>{
  const n=String(v||'').replace(/\D/g,'');
  return n?n.padStart(5,'0'):'';
};

const modal=document.createElement('div');
modal.className='modalFundo';
modal.innerHTML=`<div class="modalCaixa">
  <h4 class="modalTitulo"></h4>
  <p class="modalTexto"></p>
  <div class="modalBotoes"></div>
</div>`;
document.body.appendChild(modal);

function mostrarMsg(tituloMsg,texto,botoes,tipo){
  modal.querySelector('.modalCaixa').classList.toggle('erro',tipo==='erro');
  modal.querySelector('.modalTitulo').textContent=tituloMsg;
  modal.querySelector('.modalTexto').textContent=texto;
  if(!modal.querySelector('.modalFechar')){
    const fechar=document.createElement('button');
    fechar.type='button';
    fechar.className='modalFechar';
    fechar.textContent='✕';
    fechar.onclick=()=>modal.classList.remove('aberta');
    modal.querySelector('.modalCaixa').appendChild(fechar);
  }
  modal.querySelector('.modalFechar').style.display='';
  modal.querySelectorAll('.campoSenha').forEach(el=>el.remove());
  const area=modal.querySelector('.modalBotoes');
  area.style.display='';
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

['setor','endCong','bairroCong','cidadeCong'].forEach(id=>{
  let el=$(id);
  if(!el)return;
  if(el.tagName==='INPUT'){
    const div=document.createElement('div');
    div.id=id;
    el.replaceWith(div);
    el=div;
  }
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
  inp.value=inp.id==='email'?inp.value.toLowerCase():inp.value.toUpperCase();
  if(inp.classList.contains('data')){
    inp.inputMode='numeric'; inp.placeholder='dd/mm/aaaa'; inp.maxLength=10;
  }
  inp.addEventListener('input',()=>{
    if(inp.classList.contains('data'))inp.value=mascaraData(inp.value);
    if(inp.classList.contains('lista')||inp.id==='congregacao')
  inp.value=inp.id==='email'?inp.value.toLowerCase():inp.value.toUpperCase();
    dados[inp.id]=inp.value;
    salvar();
  });
});

/* ===== TODO CAMPO EM MAIUSCULO ===== */
campos.forEach(inp=>{
  inp.value=inp.id==='email'?inp.value.toLowerCase():inp.value.toUpperCase();
  dados[inp.id]=inp.value;

  const deixarMaiusculo=()=>{
    const pos=inp.selectionStart;
  inp.value=inp.id==='email'?inp.value.toLowerCase():inp.value.toUpperCase();
    dados[inp.id]=inp.value;
    try{inp.setSelectionRange(pos,pos);}catch(e){}
  };

  inp.addEventListener('input',()=>{
    deixarMaiusculo();
    salvar();
  });
  inp.addEventListener('blur',()=>{
    deixarMaiusculo();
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
    const seta=document.createElement('button');
    seta.type='button';
    seta.className='listaSeta';
    seta.textContent='▾';
    seta.tabIndex=-1;
    wrap.appendChild(seta);
    seta.onmousedown=e=>{
      e.preventDefault();
      if(menu.classList.contains('aberta'))menu.classList.remove('aberta');
      else{desenhar(true);menu.classList.add('aberta');inp.focus();}
    };
    inp.addEventListener('focus',()=>{inp.select()});
    inp.addEventListener('input',()=>{
      if(!inp.value.trim()){menu.classList.remove('aberta');return;}
      desenhar();menu.classList.add('aberta');
    });
    inp.addEventListener('blur',()=>setTimeout(()=>{
      menu.classList.remove('aberta');
      const atual=listas.get(inp);
      const valor=inp.value.trim();
      if(!valor||!atual.opcoes.length)return;
      const existe=atual.opcoes.some(o=>{
        const nome=typeof o==='string'?o:o.nome;
        return semAcento(nome)===semAcento(valor);
      });
      if(!existe){
        const rotulo=inp.closest('.f').querySelector('label').textContent;
        inp.value='';
        dados[inp.id]='';
        salvar();
        mostrarMsg('Dado desconhecido','O que você digitou em '+rotulo+' é inválido.\n\nEsse campo só aceita o que está na lista. Toque no campo e escolha uma das opções.',[
          {texto:'Entendi',classe:'btnModalOk',acao:()=>irParaCampo(inp.id)}
        ],'erro');
      }
    },150));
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
        const i=campos.indexOf(inp);
        let j=i+1;
        while(j<campos.length&&(campos[j].disabled||campos[j].offsetParent===null))j++;
        if(campos[j]){campos[j].focus();campos[j].select();}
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
      $(id).value=String(valor).toUpperCase();
      dados[id]=$(id).value;
    };
    preencher('endereco',j.logradouro);
    preencher('bairro',j.bairro);
    preencher('cidade',j.localidade);
    preencher('complemento',j.complemento);
    salvar();
    $('numero').focus();
  }catch(e){}
});

/* ===== TELEFONES: (00) 00000-0000 ===== */
function mascaraTelefone(v){
  v=String(v||'').replace(/\D/g,'').slice(0,11);
  if(v.length>6)return '('+v.slice(0,2)+') '+v.slice(2,7)+'-'+v.slice(7);
  if(v.length>2)return '('+v.slice(0,2)+') '+v.slice(2);
  if(v.length===2)return '('+v+')';
  if(v.length===1)return '('+v;
  return '';
}
['whatsapp','foneTrabalho'].forEach(id=>{
  const campo=$(id);
  if(!campo)return;
  campo.inputMode='numeric';
  campo.maxLength=15;
  campo.placeholder='(00) 00000-0000';
  campo.value=mascaraTelefone(campo.value);
  dados[id]=campo.value;
  campo.addEventListener('input',()=>{
    campo.value=mascaraTelefone(campo.value);
    dados[id]=campo.value;
    salvar();
  });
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

function travarGrauCurso(){
  const ct=$('cursoTeologico'), grau=$('grauTeologico');
  if(!ct||!grau)return;
  const valor=ct.value.trim().toUpperCase();
  const libera=valor==='SIM'||valor==='CURSANDO';
  grau.disabled=!libera;
  grau.classList.toggle('travado',!libera);
  if(!libera){grau.value=''; dados.grauTeologico='';}
}

function progresso(){
  atualizarRotulosDatas();
  const casado=$('estadoCivil').value.trim().toUpperCase().startsWith('CASAD');
  $('dataCasamento').disabled=!casado;
  $('nomeConjuge').disabled=!casado;
  $('conjugeCrente').disabled=!casado;
  if(!casado){
    $('dataCasamento').value=''; dados.dataCasamento='';
    $('nomeConjuge').value=''; dados.nomeConjuge='';
    $('conjugeCrente').value=''; dados.conjugeCrente='';
    atualizarRotulosDatas();
  }
  const recebido=$('recebido').value.trim().toUpperCase()==='SIM';
  $('denomPertencia').disabled=!recebido;
  $('meioRecebimento').disabled=!recebido;
  $('dataRecebimento').disabled=!recebido;
  $('funcaoExercicio').disabled=!recebido;
  if(!recebido){
    $('denomPertencia').value=''; dados.denomPertencia='';
    $('meioRecebimento').value=''; dados.meioRecebimento='';
    $('dataRecebimento').value=''; dados.dataRecebimento='';
    $('funcaoExercicio').value=''; dados.funcaoExercicio='';
  }
  travarGrauCurso();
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
  mostrarMsg('Limpar ficha','Desejas limpar toda a ficha?\nIsso apaga o rascunho salvo neste aparelho.',[
    {texto:'Cancelar',classe:'btnModalCancelar'},
    {texto:'Limpar',classe:'btnModalPerigo',acao:()=>{
      localStorage.setItem('secoesAbertas',JSON.stringify(
        [...document.querySelectorAll('details')].map(d=>d.open)
      ));
      localStorage.removeItem('fichaObreiro');
      localStorage.removeItem('naoMostrarBoasVindas');
      location.reload();
    }}
  ]);
};

$('btnImprimir').onclick=()=>{
  document.querySelectorAll('details').forEach(d=>d.open=true); print();
};

$('btnPesquisar').onclick=()=>{
  const cpf=$('cpf').value.replace(/\D/g,'');
  if(cpf.length!==11){
    mostrarMsg('Pesquisar','Preencha o CPF completo para pesquisar.',null,'erro');
    $('cpf').focus();
    return;
  }
  if(!cpfValido(cpf)){
    mostrarMsg('Pesquisar','Esse CPF não é válido. Confira os números digitados.',null,'erro');
    $('cpf').focus();
    return;
  }
  ultimaBusca='';
  buscarCadastro(true);
};

const obrigatorios=[
  ['matriculaLocal','Matrícula local'],
  ['nome','Nome completo'],
  ['dataNascimento','Data de nascimento'],
  ['sexo','Sexo'],
  ['cpf','CPF'],
  ['whatsapp','WhatsApp'],
  ['estadoCivil','Estado civil'],
  ['nomeConjuge','Nome do cônjuge'],
  ['cursoTeologico','Curso teológico'],
  ['congregacao','Congregação'],
  ['funcaoCongregacao','Função na congregação'],
  ['batAguas','Batismo nas águas'],
  ['batEspiritoSanto','Batismo no Espírito Santo'],
  ['dizimista','Dizimista'],
  ['ofertaMissoes','Oferta de missões'],
  ['ofertanteMilho','Ofertante milho']
];
let liberadoAdm=false;
let senhaAdmSalva='';
let registrosAdm=null;
let buscaAdm={nome:'',mat:'',cong:''};

function faltandoObrigatorios(){
  const casado=$('estadoCivil').value.trim().toUpperCase().startsWith('CASAD');
  return obrigatorios.filter(([id])=>{
    if(id==='nomeConjuge'&&!casado)return false;
    return !$(id).value.trim();
  });
}

function liberarAdm(nome){
  liberadoAdm=true;
  $('btnAdm').textContent='🔓 Liberado';
  $('btnAdm').classList.add('liberado');
  mostrarMsg('Acesso Adm','Liberado por '+nome+'.\nAgora pode salvar sem preencher os obrigatórios.');
}

function pedirSenhaAdm(){
  const campo=document.createElement('input');
  campo.className='campoSenha';
  campo.type='password';
  campo.autocomplete='one-time-code';
  campo.placeholder='Senha do adm';
  campo.style.cssText='margin-top:12px;text-align:center;font-size:18px;height:48px';
  mostrarMsg('Acesso Adm','Digite a senha do adm.',[
    {texto:'Cancelar',classe:'btnModalCancelar'},
    {texto:'Entrar',classe:'btnModalOk',acao:async()=>{
      const senhaAdm=campo.value.trim();
      const parar=mostrarCarregando('Conferindo a senha do adm...');
      try{
        const resp=await fetch(API_ADM+'?acao=validarSenhaAdm&senha='+encodeURIComponent(senhaAdm));
        const retorno=await resp.json();
        parar();
        await new Promise(r=>setTimeout(r,350));
        if(retorno.ok){
          senhaAdmSalva=senhaAdm;
          mostrarMsg('Acesso Adm','O que você quer fazer?',[
            {texto:'Liberação pra preenchimento',classe:'btnModalOk',acao:()=>liberarAdm(retorno.nome)},
            {texto:'Visualizar tabela',classe:'btnModalOk',acao:()=>abrirTabelaAdm(senhaAdm,retorno.nome)}
          ]);
        }else{
          mostrarMsg('Acesso Adm','Senha do adm incorreta.',[
            {texto:'Cancelar',classe:'btnModalCancelar'},
            {texto:'Tentar de novo',classe:'btnModalOk',acao:pedirSenhaAdm}
          ],'erro');
        }
      }catch(e){
        parar();
        mostrarMsg('Acesso Adm','Não consegui conferir. Confira a internet e tente de novo.',null,'erro');
      }
    }}
  ]);
  modal.querySelector('.modalCaixa').insertBefore(campo,modal.querySelector('.modalBotoes'));
  campo.focus();
}

/* ===== TABELA DE DADOS DO ADM ===== */
async function abrirTabelaAdm(senhaAdm,nomeAdm){
  liberadoAdm=true;
  $('btnAdm').textContent='🔓 Liberado';
  $('btnAdm').classList.add('liberado');
  senhaAdmSalva=senhaAdm;
  let registros=registrosAdm;
  if(!registros){
    const parar=mostrarCarregando('Carregando a tabela de dados...');
    try{
      const resp=await fetch(API_SALVAR,{
        method:'POST',
        headers:{'Content-Type':'text/plain;charset=utf-8'},
        body:JSON.stringify({acao:'listarAdm',senhaAdm:senhaAdm})
      });
      const retorno=await resp.json();
      parar();
      await new Promise(r=>setTimeout(r,350));
      if(!retorno.ok){
        mostrarMsg('Tabela de dados',retorno.mensagem||'Não consegui carregar.',null,'erro');
        return;
      }
      registros=retorno.registros||[];
      registrosAdm=registros;
    }catch(e){
      parar();
      mostrarMsg('Tabela de dados','Não consegui carregar. Confira a internet e tente de novo.',null,'erro');
      return;
    }
  }



  const fundo=document.createElement('div');
  fundo.className='tabelaAdmFundo';
  fundo.innerHTML=`
    <div class="tabelaAdmCaixa">
      <h3>Tabela de dados</h3>
      <p class="sub"></p>
      <div class="tabelaAdmBuscas">
        <input class="buscaNome" placeholder="Pesquisar nome">
        <input class="buscaMat" placeholder="Matrícula" inputmode="numeric">
        <input class="buscaCong" placeholder="Pesquisar congregação">
      </div>
      <div class="tabelaAdmRolagem">
        <table>
          <thead><tr>
            <th>Matrícula</th><th>Nome</th><th>Congregação</th>
            <th>CPF</th><th>WhatsApp</th><th>Função na congregação</th>
          </tr></thead>
          <tbody></tbody>
        </table>
      </div>
      <button type="button" class="tabelaAdmFechar">Fechar</button>
    </div>`;
  document.body.appendChild(fundo);

  const corpo=fundo.querySelector('tbody');
  const sub=fundo.querySelector('.sub');
  const escapar=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  fundo.querySelector('.buscaNome').value=buscaAdm.nome;
  fundo.querySelector('.buscaMat').value=buscaAdm.mat;
  fundo.querySelector('.buscaCong').value=buscaAdm.cong;

  function desenhar(){
    buscaAdm.nome=fundo.querySelector('.buscaNome').value;
    buscaAdm.mat=fundo.querySelector('.buscaMat').value;
    buscaAdm.cong=fundo.querySelector('.buscaCong').value;
    const nome=semAcento(buscaAdm.nome);
    const mat=buscaAdm.mat.replace(/\D/g,'');
    const cong=semAcento(buscaAdm.cong);
    const achados=registros.filter(r=>
      (!nome||semAcento(r.nome).includes(nome))&&
      (!mat||String(r.matriculaLocal||'').includes(mat))&&
      (!cong||semAcento(r.congregacao).includes(cong))
    );
    sub.textContent=achados.length+' de '+registros.length+' cadastros • toque numa linha pra abrir a ficha';
    corpo.innerHTML=achados.length?achados.map(r=>`
      <tr data-i="${registros.indexOf(r)}">
        <td>${escapar(r.matriculaLocal)}</td>
        <td>${escapar(r.nome)}</td>
        <td>${escapar(r.congregacao)}</td>
        <td>${escapar(r.cpf)}</td>
        <td>${escapar(r.whatsapp)}</td>
        <td>${escapar(r.funcaoCongregacao)}</td>
      </tr>`).join('')
      :'<tr><td colspan="6">Nada encontrado</td></tr>';
    corpo.querySelectorAll('tr[data-i]').forEach(tr=>{
      tr.onclick=()=>{
        fundo.remove();
        carregarFicha(registros[+tr.dataset.i]);
      };
    });
  }
  fundo.querySelectorAll('.tabelaAdmBuscas input').forEach(inp=>inp.addEventListener('input',desenhar));
  fundo.querySelector('.tabelaAdmFechar').onclick=()=>fundo.remove();
  fundo.addEventListener('click',e=>{if(e.target===fundo)fundo.remove();});
  desenhar();
  fundo.querySelector('.buscaNome').focus();
}

$('btnAdm').onclick=()=>{
  if(!liberadoAdm){pedirSenhaAdm();return;}
  mostrarMsg('Acesso Adm','O acesso adm está liberado. O que você quer fazer?',[
    {texto:'Visualizar tabela',classe:'btnModalOk',acao:()=>abrirTabelaAdm(senhaAdmSalva)},
    {texto:'Continuar liberado',classe:'btnModalCancelar'},
    {texto:'Trancar',classe:'btnModalPerigo',acao:()=>{
      liberadoAdm=false;
      senhaAdmSalva='';
      registrosAdm=null;
      buscaAdm={nome:'',mat:'',cong:''};
      $('btnAdm').textContent='🔒 Adm';
      $('btnAdm').classList.remove('liberado');
    }}
  ]);
};

/* ===== IR DIRETO PRO CAMPO PENDENTE ===== */
function irParaCampo(id){
  const campo=$(id);
  if(!campo)return;
  const secao=campo.closest('details');
  if(secao)secao.open=true;
  setTimeout(()=>{
    campo.scrollIntoView({behavior:'smooth',block:'center'});
    campo.focus({preventScroll:true});
    campo.select();
    campo.classList.remove('piscando');
    void campo.offsetWidth;
    campo.classList.add('piscando');
    setTimeout(()=>campo.classList.remove('piscando'),3200);
  },50);
}

$('btnSalvar').onclick=async()=>{
  for(const [campo,atual] of listas){
    const valor=campo.value.trim();
    if(!valor||!atual.opcoes.length)continue;
    const existe=atual.opcoes.some(o=>{
      const nome=typeof o==='string'?o:o.nome;
      return semAcento(nome)===semAcento(valor);
    });
    if(!existe){
      const rotulo=campo.closest('.f').querySelector('label').textContent;
      mostrarMsg('Valor inválido','O que você digitou em '+rotulo+' é inválido.\n\nEsse campo só aceita o que está na lista. Toque no campo e escolha uma das opções.',[
        {texto:'Entendi',classe:'btnModalOk',acao:()=>irParaCampo(campo.id)}
      ],'erro');
      return;
    }
  }
  if($('cpf').value.trim()&&!cpfValido($('cpf').value)){
    mostrarMsg('CPF','Esse CPF não é válido. Confira os números digitados.',null,'erro');
    $('cpf').focus();
    return;
  }
  if(!liberadoAdm){
    const faltando=faltandoObrigatorios();
    if(faltando.length){
      mostrarMsg('Campos obrigatórios','Falta preencher:\n\n• '+faltando.map(f=>f[1]).join('\n• '),[
        {texto:'Entendi',classe:'btnModalOk',acao:()=>irParaCampo(faltando[0][0])}
      ],'erro');
      const fechar=modal.querySelector('.modalFechar');
      fechar.onclick=()=>{
        modal.classList.remove('aberta');
        fechar.onclick=()=>modal.classList.remove('aberta');
        irParaCampo(faltando[0][0]);
      };
      return;
    }
  }
  if(dados.vindoVinculum!=='SIM'){
    const pararConf=mostrarCarregando('Conferindo no Vinculum...');
    try{
      const respConf=await fetch(API_VINCULUM+'?action=buscarvinculum'
        +'&cpf='+$('cpf').value.replace(/\D/g,'')
        +'&matricula='+normalizarMat($('matriculaLocal').value));
      const retornoConf=await respConf.json();
      pararConf();
      await new Promise(r=>setTimeout(r,350));
      if(retornoConf.existe){
        mostrarMsg('Vinculum',
          retornoConf.campo==='matricula'
            ? 'Já tem cadastro no Vinculum com essa matrícula.\n\n'
              +'Seus dados não foram salvos.\n'
              +'Procure o administrador (91)98603-2155.'
            : 'Já tem cadastro no Vinculum com esse CPF.\n\n'
              +'Seus dados não foram salvos.\n'
              +'Volte e clique em PESQUISAR novamente, depois escolha a opção Tenho.',
          retornoConf.campo==='matricula'?null:[
            {texto:'OK',classe:'btnModalPerigo',acao:()=>{
              const b=$('btnPesquisar');
              b.scrollIntoView({behavior:'smooth',block:'center'});
              const anim=b.animate(
                [{opacity:1,transform:'scale(1)'},
                 {opacity:.3,transform:'scale(1.07)'}],
                {duration:450,iterations:Infinity,direction:'alternate'}
              );
              b.addEventListener('click',()=>anim.cancel(),{once:true});
            }}
          ],'erro');
        if(retornoConf.campo!=='matricula')
          modal.querySelector('.modalFechar').style.display='none';
        return;
      }
    }catch(e){
      pararConf();
    }
  }
  if(dados.vindoVinculum!=='SIM'&&!window.avisoVinculumOk){
    mostrarMsg('Atenção Usuário',
      'Ao salvar, seu cadastro também será feito no Vinculum, com a mesma matrícula e a mesma senha.\n\n' +
      'Você precisa fazer o teste do discipulado independente de qualquer circunstância. É uma questão de investimento e apoio ao ministério ADMIP.\n\n' +
      'Para mais informações, contate o Pr. Eliezer ou os administradores.',
      [
        {texto:'Cancelar',classe:'btnModalCancelar'},
        {texto:'Salvar e criar no Vinculum',classe:'btnModalOk',acao:()=>{
          window.avisoVinculumOk=true;
          $('btnSalvar').click();
        }}
      ],'erro');
    modal.querySelector('.modalFechar').style.display='none';
    return;
  }
  dados.matriculaLocal=normalizarMat($('matriculaLocal').value);
  $('matriculaLocal').value=dados.matriculaLocal;
  salvar();
  const btn=$('btnSalvar');
  btn.disabled=true;
  btn.textContent='Salvando...';
  const parar=mostrarCarregando('Salvando a ficha...');
  try{
    const resp=await fetch(API_SALVAR,{
      method:'POST',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify({...dados,
        whatsapp:$('whatsapp').value.replace(/\D/g,''),
        foneTrabalho:$('foneTrabalho').value.replace(/\D/g,'')
      })
    });
    const texto=await resp.text();
    parar();
    await new Promise(r=>setTimeout(r,350));
    let retorno;
    try{
      retorno=JSON.parse(texto);
    }catch(e){
      mostrarMsg('Não salvou','O script respondeu outra coisa (código '+resp.status+'):\n\n'+texto.slice(0,300));
      return;
    }
    if(retorno.foto){dados.foto=retorno.foto;mostrarFoto();salvar();}
    if(retorno.senha){dados.senha=retorno.senha;salvar();}
    mostrarMsg(retorno.ok?'Ficha salva':'Não salvou',retorno.mensagem||texto.slice(0,300),
      retorno.ok?[{texto:'OK',classe:'btnModalOk',acao:()=>{
        localStorage.setItem('secoesAbertas',JSON.stringify(
          [...document.querySelectorAll('details')].map(d=>d.open)
        ));
        localStorage.removeItem('fichaObreiro');
        localStorage.setItem('naoMostrarBoasVindas','1');   // <-- essa aqui
        location.reload();
      }}]:null,
      retorno.ok?undefined:'erro');
  }catch(erro){
    parar();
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
      matriculaLocal:normalizarMat($('matriculaLocal').value),
      cpf:$('cpf').value.replace(/\D/g,''),
      senha:senha||''
    })
  });
  return resp.json();
}

function mostrarCarregando(texto){
  mostrarMsg('Aguarde',texto||'Buscando seus dados...',[]);
  const caixa=modal.querySelector('.modalCaixa');
  const barra=document.createElement('div');
  barra.className='campoSenha';
  barra.style.cssText='margin-top:14px;height:10px;background:#c7d8ec;border-radius:99px;overflow:hidden';
  barra.innerHTML='<i style="display:block;height:100%;width:0;background:linear-gradient(90deg,#0a3a8a,#1555d6);border-radius:99px;transition:width .25s"></i>';
  const pct=document.createElement('p');
  pct.className='campoSenha';
  pct.style.cssText='margin:8px 0 0;text-align:center;font-size:13px;font-weight:900;color:#0a3a8a';
  pct.textContent='0%';
  caixa.insertBefore(barra,modal.querySelector('.modalBotoes'));
  caixa.insertBefore(pct,modal.querySelector('.modalBotoes'));
  modal.querySelector('.modalBotoes').style.display='none';
  let valor=0;
  const relogio=setInterval(()=>{
    valor=Math.min(90,valor+Math.random()*14);
    barra.firstChild.style.width=valor+'%';
    pct.textContent=Math.round(valor)+'%';
  },250);
  return ()=>{
    clearInterval(relogio);
    barra.firstChild.style.width='100%';
    pct.textContent='100%';
    modal.querySelector('.modalBotoes').style.display='';
  };
}

function pedirSenha(aviso,tipo){
  const campoSenha=document.createElement('input');
  campoSenha.className='campoSenha';
  campoSenha.type='password';
  campoSenha.autocomplete='off';
  campoSenha.autocapitalize='characters';
  campoSenha.autocorrect='off';
  campoSenha.spellcheck=false;
  campoSenha.maxLength=6;
  campoSenha.placeholder='••••••';
  campoSenha.style.cssText='margin-top:12px;text-align:center;font-size:22px;letter-spacing:6px;height:48px';
  mostrarMsg('Senha',aviso||'Cadastro Localizado.\nDigite sua senha de 6 caracteres p/ abrir sua ficha.\nLembrando que esta senha é a mesma do ST-Vinculum',[
    {texto:'Cancelar',classe:'btnModalCancelar'},
    {texto:'Entrar',classe:'btnModalOk',acao:async()=>{
      const senha=campoSenha.value.trim().toUpperCase();
      if(senha.length!==6){
        pedirSenha('Informe a senha de 6 caracteres para entrar.','erro');
        return;
      }
      const parar=mostrarCarregando('Conferindo a senha e buscando seus dados...');
      try{
        const retorno=await chamarBusca(senha);
        parar();
        await new Promise(r=>setTimeout(r,350));
        if(retorno.senhaErrada){
          pedirSenha('Senha incorreta para essa matrícula/CPF. Confira e tente de novo.','erro');
          return;
        }
        if(retorno.dados)carregarFicha(retorno.dados);
      }catch(e){
        parar();
        pedirSenha('Não consegui conferir. Confira a internet e tente de novo.','erro');
      }
    }}
  ],tipo);
  modal.querySelector('.modalCaixa').insertBefore(campoSenha,modal.querySelector('.modalBotoes'));
  const btnEntrar=modal.querySelector('.modalBotoes').children[1];
  const conferir=()=>{
    campoSenha.value=campoSenha.value.toUpperCase();
    const pronto=campoSenha.value.trim().length===6;
    btnEntrar.disabled=!pronto;
    btnEntrar.style.opacity=pronto?'1':'.45';
  };
  campoSenha.addEventListener('input',conferir);
  conferir();
  campoSenha.focus();
}

/* ===== MATRICULA E CPF: NAO ALTERA DEPOIS DE ABRIR COM SENHA ===== */
let matCpfTravados=false;
function travarMatCpf(){
  if(matCpfTravados)return;
  matCpfTravados=true;
  [['matriculaLocal','Matrícula Local'],['cpf','CPF']].forEach(([id,nome])=>{
    $(id).disabled=true;
    $(id).closest('.f').addEventListener('click',()=>{
      mostrarMsg('Não pode alterar','O campo '+nome+' não pode ser alterado por aqui.\n\nSe precisar corrigir, procure o administrador.',null,'erro');
    });
  });
}

function carregarFicha(registro){
  Object.assign(dados,registro);
  dados.matriculaLocal=normalizarMat(dados.matriculaLocal);
  campos.forEach(inp=>{
    const v=String(dados[inp.id]||'');
    inp.value=inp.id==='email'?v.toLowerCase():v.toUpperCase();
    dados[inp.id]=inp.value;
  });
  formatarCpf();
  $('whatsapp').value=mascaraTelefone($('whatsapp').value);
  dados.whatsapp=$('whatsapp').value;
  $('foneTrabalho').value=mascaraTelefone($('foneTrabalho').value);
  dados.foneTrabalho=$('foneTrabalho').value;
  ['setor','endCong','bairroCong','cidadeCong'].forEach(id=>{
    if($(id))$(id).textContent=titulo(dados[id])||'—';
  });
  mostrarFoto();
  salvar();
  travarMatCpf();
  mostrarMsg('Cadastro encontrado','Sua ficha foi carregada.\n\nAltere o que precisar e clique em Salvar pra atualizar.');
}

async function buscarCadastro(mostrar){
  const mat=normalizarMat($('matriculaLocal').value);
  const cpf=$('cpf').value.replace(/\D/g,'');
  if(!mat&&cpf.length!==11)return;
  const chave=mat+'|'+cpf;
  if(buscando||chave===ultimaBusca)return;
  buscando=true; ultimaBusca=chave;
  const parar=mostrar?mostrarCarregando('Pesquisando esse cadastro...'):()=>{};
  try{
    const retorno=await chamarBusca('');
    parar();
    if(mostrar)await new Promise(r=>setTimeout(r,350));
    if(retorno.pedeSenha)pedirSenha();
    else if(mostrar)perguntarVinculum();
    }catch(erro){
    parar();
    if(mostrar)mostrarMsg('Pesquisar','Não consegui pesquisar. Confira a internet e tente de novo.');
  }finally{
    buscando=false;
  }
}

function perguntarVinculum(){
  mostrarMsg('Pesquisar','Não foi localizado cadastro com o CPF.\n\nVocê tem cadastro no Vinculum?',[
    {texto:'Não tenho',classe:'btnModalCancelar',acao:naoTemVinculum},
    {texto:'Tenho',classe:'btnModalOk',acao:pedirCpfVinculum}
  ],'erro');
  modal.querySelector('.modalFechar').style.display='none';
}

function naoTemVinculum(){
  mostrarMsg('Atenção Usuário',
    'Você precisa fazer o teste do discipulado independente de qualquer circunstância. É uma questão de investimento e apoio ao ministério ADMIP.\n\n' +
    'Para mais informações, contate o Pr. Eliezer ou os administradores.',
    [
    {texto:'Fazer o cadastro aqui',classe:'btnModalOk',acao:()=>irParaCampo('diaConversao')}
    ],'erro');
  modal.querySelectorAll('button,span,div,a').forEach(el=>{
    const t=el.textContent.trim();
    if(t==='×'||t==='✕'||t==='X'||t==='x') el.style.display='none';
  });
}

function pedirCpfVinculum(){
  const campo=document.createElement('input');
  campo.className='campoSenha';
  campo.inputMode='numeric';
  campo.maxLength=14;
  campo.placeholder='000.000.000-00';
  campo.value=$('cpf').value;
  campo.style.cssText='margin-top:12px;text-align:center;font-size:18px;height:48px';
  mostrarMsg('Vinculum','Informe seu CPF e clique em buscar.',[
    {texto:'Cancelar',classe:'btnModalCancelar',acao:perguntarVinculum},
    {texto:'Buscar',classe:'btnModalOk',acao:async()=>{
      const cpf=campo.value.replace(/\D/g,'');
      if(cpf.length!==11||!cpfValido(cpf)){
        mostrarMsg('Vinculum','Esse CPF não é válido. Confira os números digitados.',[
          {texto:'Cancelar',classe:'btnModalCancelar',acao:perguntarVinculum},
          {texto:'Tentar de novo',classe:'btnModalOk',acao:pedirCpfVinculum}
        ],'erro');
        return;
      }
      const parar=mostrarCarregando('Buscando no Vinculum...');
      try{
        const resp=await fetch(API_VINCULUM+'?action=buscarvinculum&cpf='+cpf);
        const retorno=await resp.json();
        parar();
        await new Promise(r=>setTimeout(r,350));
        if(retorno.ok){
          const d=retorno.dados;
          if(d.sexo.toUpperCase()==='M')d.sexo='MASCULINO';
          if(d.sexo.toUpperCase()==='F')d.sexo='FEMININO';
          d.vindoVinculum='SIM';
          carregarFicha(d);
        }else if(retorno.motivo==='provisorio'){
          mostrarMsg('Vinculum','Seu cadastro no Vinculum está provisório.\n\nProcure o Vinculum para regularizar sua matrícula antes de preencher a ficha.',null,'erro');
        }else{
          mostrarMsg('Vinculum','Não foi localizado cadastro no Vinculum com esse CPF.\n\nPor gentileza, preencher a ficha normalmente.',null,'erro');
        }
      }catch(e){
        parar();
        mostrarMsg('Vinculum','Não consegui buscar. Confira a internet e tente de novo.',null,'erro');
      }
    }}
  ]);
  modal.querySelector('.modalFechar').style.display='none';
  modal.querySelector('.modalCaixa').insertBefore(campo,modal.querySelector('.modalBotoes'));
  campo.addEventListener('input',()=>{
    let v=campo.value.replace(/\D/g,'').slice(0,11);
    campo.value=v.replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2');
  });
  campo.focus();
}

function formatarMatricula(){
  const campo=$('matriculaLocal');
  campo.value=normalizarMat(campo.value);
  dados.matriculaLocal=campo.value;
  salvar();
}
$('matriculaLocal').addEventListener('blur',formatarMatricula);

function cpfValido(cpf){
  cpf=String(cpf||'').replace(/\D/g,'');
  if(cpf.length!==11||/^(\d)\1{10}$/.test(cpf))return false;
  for(let t=9;t<11;t++){
    let soma=0;
    for(let i=0;i<t;i++)soma+=+cpf[i]*(t+1-i);
    let digito=(soma*10)%11;
    if(digito===10)digito=0;
    if(digito!==+cpf[t])return false;
  }
  return true;
}

function formatarCpf(){
  let v=$('cpf').value.replace(/\D/g,'').slice(0,11);
  v=v.replace(/(\d{3})(\d)/,'$1.$2')
     .replace(/(\d{3})(\d)/,'$1.$2')
     .replace(/(\d{3})(\d{1,2})$/,'$1-$2');
  $('cpf').value=v;
  dados.cpf=v;
}
$('cpf').addEventListener('input',()=>{formatarCpf();salvar();});
formatarCpf();

$('cpf').addEventListener('blur',()=>{
  const cpf=$('cpf').value.replace(/\D/g,'');
  if(cpf&&!cpfValido(cpf))
    mostrarMsg('CPF','Esse CPF não é válido. Confira os números digitados.',null,'erro');
});

campos.forEach((inp,i)=>{
  inp.addEventListener('keydown',e=>{
    if(e.key!=='Enter'&&e.key!=='Tab')return;
    e.preventDefault();
    const direcao=e.shiftKey?-1:1;
    let j=i+direcao;
    while(j>=0&&j<campos.length&&(campos[j].disabled||campos[j].offsetParent===null))j+=direcao;
    if(campos[j]){
      campos[j].focus();
      campos[j].select();
    }else if(direcao>0){
      $('btnSalvar').focus();
    }
  });
});

progresso();

function mostrarBoasVindas(){
  if(localStorage.getItem('naoMostrarBoasVindas'))return;
  mostrarMsg('Informação',
    'Pra você saber se já tem cadastro:\n\n' +
    '1. Clica em Dados Pessoais\n' +
    '2. Vai em CPF e digite o seu número\n' +
    '3. Clique em Pesquisar e aguarde a busca dos dados\n' +
    '4. Existindo dados, vai abrir uma janela pedindo a senha de acesso. Essa senha é a mesma do ST-Vinculum\n' +
    'Ela será usada em muitos outros formulários do sistema ADMIP360\n' +
    '5. Dados gerados, reveja o seu cadastro e altere onde for preciso ou complete os dados',
  [
    {texto:'Entendi',classe:'btnModalOk',acao:()=>irParaCampo('cpf')}
  ]);
  const caixa=modal.querySelector('.modalCaixa');
  const opcao=document.createElement('div');
  opcao.className='campoSenha';
  opcao.style.cssText='margin-top:14px;font-size:13px;font-weight:700;color:#0f2a4a';
  opcao.innerHTML='Gostaria de ver essa mensagem novamente?'
    +'<div style="display:flex;gap:18px;margin-top:8px">'
    +'<label style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:800;color:#0f2a4a;text-transform:none;cursor:pointer"><input type="radio" name="verNovamente" value="sim" checked style="width:20px;height:20px;flex:none;accent-color:#1555d6"> Sim</label>'
    +'<label style="display:flex;align-items:center;gap:6px;font-size:14px;font-weight:800;color:#0f2a4a;text-transform:none;cursor:pointer"><input type="radio" name="verNovamente" value="nao" style="width:20px;height:20px;flex:none;accent-color:#1555d6"> Não</label>'
    +'</div>';
  caixa.insertBefore(opcao,caixa.querySelector('.modalBotoes'));
  opcao.querySelectorAll('input').forEach(r=>{
    r.onchange=()=>{
      if(r.value==='sim')localStorage.removeItem('naoMostrarBoasVindas');
      else localStorage.setItem('naoMostrarBoasVindas','1');
    };
  });
}
mostrarBoasVindas();

const siglas = {
  "BRASA VIVA": "UMADEMP",
  "HEROINAS": "UFADEMP",
  "HEROIS": "UDVADEMP",
  "JARDIM DE DEUS": "UCADEMP",
  "NOVO DISCIPULO": "UNDIADEMP",
  "SHALOM": "UNAADEMP",
  "ESCOLA BIBLICA DOMINICAL": "EBD",
  "MISSOES": "SEMADEMP",
  "TARDE DA VITORIA": "SETVADEMP"
};
setInterval(() => {
  const d = document.getElementById("departamento").value.trim().toUpperCase();
  dados.sigla = siglas[d] || "";
  document.getElementById("siglaTxt").textContent = dados.sigla || "—";
}, 300);

const minusculas = ["de","da","do","das","dos","e","em","a","o","as","os","ao","à"];
const maiusculas = ["comadebg","cgadb","cpf","rg","uf","cep"];
document.querySelectorAll(".f label").forEach(l => {
  l.textContent = l.textContent.trim().toLowerCase().split(" ").map((p, i) =>
    maiusculas.includes(p) ? p.toUpperCase() :
    (i > 0 && minusculas.includes(p)) ? p : p.charAt(0).toUpperCase() + p.slice(1)
  ).join(" ");
});

const hoje = new Date();
const dd = String(hoje.getDate()).padStart(2, "0");
const mm = String(hoje.getMonth() + 1).padStart(2, "0");
dados.dataFicha = dd + "/" + mm + "/" + hoje.getFullYear();
$("dataFicha").value = dados.dataFicha;
$("dataFicha").disabled = true;
salvar();

document.querySelectorAll("details summary").forEach(s => {
  s.addEventListener("click", () => {
    const secao = s.parentElement;
    setTimeout(() => {
      if (!secao.open) return;
      const primeiro = secao.querySelector("input:not(:disabled)");
      if (primeiro) { primeiro.focus(); primeiro.select(); }
    }, 50);
  });
});

/* ===== ESTADO CIVIL CONFORME O SEXO ===== */
const paresEstadoCivil = [
  ["Casado","Casada"],["Viuvo","Viuva"],["Solteiro","Solteira"],
  ["Divorciado","Divorciada"]
];
let sexoAnterior = "";
setInterval(() => {
  const sexo = $("sexo").value.trim().toUpperCase();
  if (sexo === sexoAnterior) return;
  sexoAnterior = sexo;
  const fem = sexo === "FEMININO";
  montarLista($("estadoCivil"), paresEstadoCivil.map(p => fem ? p[1] : p[0]));
  const atual = $("estadoCivil").value.trim().toUpperCase();
  const par = paresEstadoCivil.find(p => p[0].toUpperCase() === atual || p[1].toUpperCase() === atual);
  if (par) {
    $("estadoCivil").value = (fem ? par[1] : par[0]).toUpperCase();
    dados.estadoCivil = $("estadoCivil").value;
    salvar();
  }
}, 300);

/* ===== LIMPAR: MANTER CAIXAS ABERTAS ===== */
const secoesAbertas=JSON.parse(localStorage.getItem('secoesAbertas')||'null');
if(secoesAbertas){
  document.querySelectorAll('details').forEach((d,i)=>d.open=!!secoesAbertas[i]);
  localStorage.removeItem('secoesAbertas');
}

/* ===== ULTIMO CAMPO: ABRIR PROXIMA CAIXA ===== */
document.querySelectorAll('details').forEach((secao,idx,secoes)=>{
  const camposSecao=[...secao.querySelectorAll('input')].filter(i=>i.id!=='foto');
  const ultimo=camposSecao[camposSecao.length-1];
  if(!ultimo)return;

  function abrirProxima(){
    const proxima=secoes[idx+1];
    if(!proxima)return;
    proxima.open=true;
    const primeiro=proxima.querySelector('input:not(:disabled)');
    if(primeiro){primeiro.focus();primeiro.select();}
  }

  ultimo.addEventListener('keydown',e=>{
    if(e.key==='Enter'||(e.key==='Tab'&&!e.shiftKey))abrirProxima();
  });

  ultimo.addEventListener('blur',()=>{
    setTimeout(()=>{
      if(!ultimo.value.trim())return;
      if(secao.contains(document.activeElement))return;
      if(secoes[idx+1]&&secoes[idx+1].open)return;
      abrirProxima();
    },200);
  });
});
