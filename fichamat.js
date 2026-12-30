*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{-webkit-text-size-adjust:100%}
body{margin:0;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;color:#1f2937;
background:linear-gradient(160deg,#dbe7f5,#eef2f7 45%,#cfdff2);background-attachment:fixed;
padding:10px 10px calc(96px + env(safe-area-inset-bottom))}
.wrap{max-width:780px;margin:auto}
.top{background:linear-gradient(120deg,#0f2a4a,#1d4e89 70%,#2563eb);color:#fff;border-radius:20px;
padding:16px;box-shadow:0 14px 32px rgba(15,42,74,.30);display:flex;gap:14px;align-items:center}
.foto{width:74px;height:92px;flex:none;border:2px dashed rgba(255,255,255,.55);border-radius:14px;
display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px;font-weight:800;
cursor:pointer;overflow:hidden;background:rgba(255,255,255,.10)}
.foto img{width:100%;height:100%;object-fit:cover}
.top small{opacity:.75;font-weight:700;letter-spacing:1px;font-size:11px}
.top h1{margin:4px 0;font-size:clamp(18px,5.2vw,24px);letter-spacing:.5px;line-height:1.15}
.top p{margin:0;opacity:.85;font-size:12px}
.barra{height:8px;background:#c7d8ec;border-radius:99px;margin:14px 2px 6px;overflow:hidden}
.barra i{display:block;height:100%;width:0;background:linear-gradient(90deg,#0a3a8a,#1555d6);border-radius:99px;transition:width .3s}
#progressoTxt{font-size:12px;font-weight:800;color:#5b6b7f;margin:0 2px 10px}
details{position:relative;background:linear-gradient(150deg,#f4f7fb,#e3eaf3 55%,#d7e3f1);border:1px solid #c9d8ea;
border-radius:20px;margin-top:10px;box-shadow:0 12px 28px rgba(15,42,74,.13)}
details:focus-within{z-index:40}
summary{list-style:none;cursor:pointer;padding:12px 16px;font-weight:900;color:#0f2a4a;border-radius:20px;
display:flex;justify-content:space-between;align-items:center;font-size:14px}
details[open] summary{border-radius:20px 20px 0 0}
summary::-webkit-details-marker{display:none}
details h3{font-size:12px;font-weight:900;color:#0f2a4a;margin:2px 12px 4px;
padding-top:6px;border-top:1px solid #c9d8ea}
details h3:first-of-type{border-top:none;padding-top:0;margin-top:2px}
.corpo{padding:2px 12px 12px;display:flex;flex-wrap:wrap;row-gap:5px;column-gap:8px;position:relative;z-index:2}
.quebra{flex:1 1 100%;height:0}
.f{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 140px}

/* ===== TAMANHO DOS CAMPOS: SO AQUI, PELO ID ===== */
.f:has(#matriculaLocal,#matIeadmi,#matComadebg,#matCgab,
#recebido,#setor,#conjugeCrente,#parentesCrentes,
#lerBiblia,#dizimista,#ofertaMissoes,#ofertanteMilho){flex:0 0 84px}
.f:has(#filhos,#qtdFilhos){flex:0 0 92px}
.f:has(#dataRecebimento,#dataNascimento,#dataCasamento,#diaConversao,
#batAguas,#batEspiritoSanto,#dataAuxiliar,#dataDiaconato,#dataPresbitero,
#dataMissionario,#dataEvangelista,#dataPastor,#dataFicha){flex:0 0 104px}
.f:has(#numero){flex:0 1 62px}
.f:has(#uf){flex:0 0 54px}
.f:has(#sexo){flex:0 0 76px}
.f:has(#meioRecebimento){flex:0 0 112px}
.f:has(#estadoCivil){flex:1 1 110px}
.f:has(#cidadeCong,#cpf,#rg,#orgaoExpedidor,
#tituloEleitor,#cep,#foneTrabalho,#whatsapp){flex:1 1 130px}
.f:has(#naturalidade){flex:1 1 140px}
.f:has(#obsMatriculas,#denomPertencia,#bairroCong,
#profissao,#bairro,#complemento,#cidade,#situacaoResidencial,
#cidadeConversao,#cidadeAuxiliar,#cidadeDiaconato,
#cidadePresbitero,#cidadeMissionario,#cidadeEvangelista,#cidadePastor){flex:1 1 150px}
.f:has(#nome){flex:1 1 160px}
.f:has(#endCong,#localTrabalho){flex:1 1 170px}
.f:has(#email,#endereco,#nomeConjuge,#denomConversao,#assinatura){flex:1 1 100%}
.f:has(#escolaridade,#cursoTeologico,#grauTeologico,#especializacao){flex:1 1 0}
.f:has(#congregacao){flex:2 1 0}
.f:has(#funcaoCongregacao,#funcaoIntegracao,#funcaoEclesiastica){flex:1 1 0}
/* ===== FIM DOS TAMANHOS ===== */

label{font-size:9px;font-weight:800;color:#5b6b7f;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-transform:capitalize}
input{width:100%;height:30px;border:1px solid #d3dde9;border-radius:10px;background:#fbfcfe;
padding:1px 8px;font:inherit;font-size:13px;font-weight:600;color:#0a3a8a;outline:none;
-webkit-appearance:none;appearance:none}
input::placeholder{color:#8fb0d8}
input.lista,#congregacao{text-transform:uppercase}
input:focus{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.16)}
input:disabled{opacity:.45;background:#e3eaf3}
.valor{height:30px;display:flex;align-items:center;
border:1px solid #d3dde9;border-radius:10px;background:#eef3f9;
padding:1px 8px;font-size:12px;font-weight:800;color:#0a3a8a;
white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.listaWrap{position:relative}
.listaMenu{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:50;background:#fff;
border:1px solid #c9d8ea;border-radius:14px;box-shadow:0 18px 40px rgba(15,42,74,.25);
max-height:240px;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px;display:none;min-width:170px}
.listaMenu.aberta{display:block}
.listaMenu button{display:block;width:100%;min-height:34px;text-align:left;border:none;background:none;cursor:pointer;
padding:8px 10px;border-radius:10px;font:inherit;font-size:12px;font-weight:700;color:#0a3a8a;text-transform:uppercase}
.listaMenu button:hover,.listaMenu button.marcada{background:#e3eaf3;color:#0f2a4a}
.listaMenu .vazio{padding:9px 10px;font-size:12px;font-weight:700;color:#5b6b7f}
.rodape{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));
max-width:780px;margin:auto;display:flex;gap:8px;z-index:60;
background:rgba(238,243,249,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
padding:8px;border-radius:20px;border:1px solid #c9d8ea}
.rodape button{flex:1;height:50px;border-radius:14px;font:inherit;font-size:13px;font-weight:900;cursor:pointer;padding:0 4px}
#btnSalvar{background:linear-gradient(90deg,#0a3a8a,#1555d6);color:#fff;border:1px solid #0a3a8a;box-shadow:0 5px 0 #06265c}
#btnLimpar{background:linear-gradient(150deg,#f4f7fb,#d7e3f1);color:#b91c1c;border:1px solid #b9cadd;box-shadow:0 5px 0 #a9bfd8}
#btnImprimir{background:linear-gradient(150deg,#f4f7fb,#d7e3f1);color:#0f2a4a;border:1px solid #b9cadd;box-shadow:0 5px 0 #a9bfd8}
.modalFundo{position:fixed;inset:0;z-index:100;background:rgba(15,42,74,.55);
display:none;align-items:center;justify-content:center;padding:18px}
.modalFundo.aberta{display:flex}
.modalCaixa{width:100%;max-width:420px;max-height:85vh;max-height:85dvh;overflow:auto;
background:linear-gradient(150deg,#f4f7fb,#e3eaf3 55%,#d7e3f1);
border:1px solid #c9d8ea;border-radius:20px;padding:18px;
box-shadow:0 22px 50px rgba(15,42,74,.35)}
.modalTitulo{margin:0 0 8px;font-size:16px;font-weight:900;color:#0f2a4a}
.modalTexto{margin:0;font-size:14px;font-weight:600;color:#1f2937;white-space:pre-wrap;word-break:break-word}
.modalBotoes{display:flex;gap:8px;margin-top:16px}
.modalBotoes button{flex:1;height:48px;border-radius:14px;font:inherit;font-size:14px;font-weight:900;cursor:pointer}
.btnModalOk{background:linear-gradient(90deg,#0a3a8a,#1555d6);color:#fff;border:1px solid #0a3a8a;box-shadow:0 5px 0 #06265c}
.btnModalCancelar{background:linear-gradient(150deg,#f4f7fb,#d7e3f1);color:#0f2a4a;border:1px solid #b9cadd;box-shadow:0 5px 0 #a9bfd8}
.btnModalPerigo{background:linear-gradient(150deg,#f4f7fb,#d7e3f1);color:#b91c1c;border:1px solid #b9cadd;box-shadow:0 5px 0 #a9bfd8}

/* ===== CELULAR BEM PEQUENO ===== */
@media(max-width:360px){
  .foto{width:62px;height:80px}
  .f{flex:1 1 126px}
  .f:has(#matriculaLocal,#matIeadmi,#matComadebg,#matCgab,
  #recebido,#lerBiblia){flex:0 0 80px}
  .rodape button{font-size:12px}
}

/* ===== CELULAR ===== */
@media(max-width:699px){
  .f:has(#nome){flex:0 0 calc(56% - 6px)}
  .f:has(#dataNascimento){flex:0 0 calc(26% - 6px)}
  .f:has(#sexo){flex:0 0 calc(18% - 6px)}
  .f:has(#naturalidade){flex:0 0 calc(34% - 6px)}
  .f:has(#uf){flex:0 0 calc(12% - 6px)}
  .f:has(#cpf){flex:0 0 calc(28% - 6px)}
  .f:has(#rg){flex:0 0 calc(26% - 6px)}
  .f:has(#orgaoExpedidor){flex:0 0 calc(22% - 6px)}
  .f:has(#tituloEleitor){flex:0 0 calc(26% - 6px)}
  .f:has(#whatsapp){flex:0 0 calc(28% - 6px)}
  .f:has(#estadoCivil){flex:0 0 calc(24% - 6px)}
  .f:has(#conjugeCrente){flex:0 0 calc(16% - 6px)}
  .f:has(#dataCasamento){flex:0 0 calc(20% - 6px)}
  .f:has(#nomeConjuge){flex:0 0 calc(36% - 6px)}
  .f:has(#filhos){flex:0 0 calc(14% - 6px)}
  .f:has(#qtdFilhos){flex:0 0 calc(14% - 6px)}
  .f:has(#parentesCrentes){flex:0 0 calc(18% - 6px)}
  .f:has(#profissao){flex:0 0 calc(28% - 6px)}
  .f:has(#localTrabalho){flex:0 0 calc(34% - 6px)}
  .f:has(#foneTrabalho){flex:0 0 calc(20% - 6px)}
  .f:has(#nomePai){flex:0 0 calc(34% - 6px)}
  .f:has(#nomeMae){flex:0 0 calc(34% - 6px)}
  .f:has(#email){flex:0 0 calc(32% - 6px)}
  .f:has(#cep){flex:0 0 calc(20% - 6px)}
  .f:has(#endereco){flex:0 0 calc(46% - 6px)}
  .f:has(#numero){flex:0 0 calc(12% - 6px)}
  .f:has(#bairro){flex:0 0 calc(22% - 6px)}
  .f:has(#complemento){flex:0 0 calc(30% - 6px)}
  .f:has(#situacaoResidencial){flex:0 0 calc(34% - 6px)}
  .f:has(#cidade){flex:0 0 calc(36% - 6px)}
  .f:has(#setor){flex:0 0 calc(16% - 6px)}
  .f:has(#endCong){flex:0 0 calc(44% - 6px)}
  .f:has(#bairroCong){flex:0 0 calc(20% - 6px)}
  .f:has(#cidadeCong){flex:0 0 calc(20% - 6px)}
  .f:has(#denomConversao){flex:0 0 calc(70% - 4px)}
  .f:has(#cidadeConversao){flex:0 0 calc(30% - 4px)}
  .f:has(#batAguas){flex:0 0 calc(22% - 6px)}
  .f:has(#batEspiritoSanto){flex:0 0 calc(22% - 6px)}
  .f:has(#dizimista){flex:0 0 calc(18% - 6px)}
  .f:has(#ofertaMissoes){flex:0 0 calc(19% - 6px)}
  .f:has(#ofertanteMilho){flex:0 0 calc(19% - 6px)}
}

/* ===== TELA MAIOR ===== */
@media(min-width:700px){
  body{padding:14px 14px 110px}
  .corpo{padding:4px 16px 14px;row-gap:6px;column-gap:10px}
  details h3{margin:2px 16px 4px}
  .f{flex:1 1 220px}
  .f:has(#matriculaLocal,#matIeadmi,#matComadebg,#matCgab,
  #recebido,#setor,#conjugeCrente,
  #lerBiblia,#dizimista,#ofertaMissoes,#ofertanteMilho){flex:0 0 92px}
  .f:has(#filhos,#qtdFilhos,#parentesCrentes){flex:0 0 96px}
  .f:has(#diaConversao,#batAguas,#batEspiritoSanto){flex:0 0 96px}
  .f:has(#dataRecebimento,#dataNascimento,#dataCasamento,
  #dataAuxiliar,#dataDiaconato,#dataPresbitero,
  #dataMissionario,#dataEvangelista,#dataPastor,#dataFicha){flex:0 0 112px}
  .f:has(#uf){flex:0 0 58px}
  .f:has(#numero){flex:0 0 70px}
  .f:has(#sexo){flex:0 0 120px}
  .f:has(#meioRecebimento){flex:0 0 128px}
  .f:has(#cursoTeologico,#grauTeologico){flex:1 1 130px}
  .f:has(#estadoCivil){flex:1 1 140px}
  .f:has(#cpf,#rg,#orgaoExpedidor,#tituloEleitor,
  #bairroCong,#cidadeCong){flex:1 1 150px}
  .f:has(#whatsapp,#bairro,#complemento,#situacaoResidencial,#cidade){flex:1 1 160px}
  .f:has(#cep,#foneTrabalho){flex:1 1 170px}
  .f:has(#naturalidade){flex:1 1 190px}
  .f:has(#especializacao){flex:1 1 190px}
  .f:has(#obsMatriculas,#denomPertencia,#profissao,
  #cidadeAuxiliar,#cidadeDiaconato,#cidadePresbitero,
  #cidadeMissionario,#cidadeEvangelista,#cidadePastor){flex:1 1 220px}
  .f:has(#escolaridade){flex:1 1 230px}
  .f:has(#endCong){flex:1 1 260px}
  .f:has(#localTrabalho){flex:1 1 280px}
  .f:has(#nomeConjuge){flex:1 1 320px}
  .f:has(#endereco){flex:1 1 340px}
  .f:has(#nome){flex:1 1 380px}
  .f:has(#cidadeConversao){flex:1 1 100px}
  .f:has(#denomConversao){flex:1 1 120px}
  .f:has(#assinatura){flex:1 1 520px}
  .f:has(#nomePai,#nomeMae,#email){flex:1 1 200px}
  .f:has(#congregacao){flex:2 1 0}
  .f:has(#funcaoCongregacao,#funcaoIntegracao,#funcaoEclesiastica){flex:1 1 0}
  label{font-size:10px}
  input{height:32px;padding:1px 10px;font-size:13px}
  .valor{height:32px;padding:1px 10px}
  .foto{width:86px;height:104px}
  summary{padding:13px 18px}
  .rodape{left:14px;right:14px;bottom:12px;gap:10px;padding:10px}
  .rodape button{height:52px;font-size:14px}
}

@media(min-width:1100px){
  .listaMenu button{min-height:32px}
}

@media(max-height:500px) and (orientation:landscape){
  .top{padding:10px 14px}
  .foto{width:56px;height:68px}
  .modalCaixa{max-height:92dvh}
}

@media print{.rodape,.barra,#progressoTxt,.modalFundo{display:none}body{background:#fff;padding:0}details{box-shadow:none;break-inside:avoid}}
