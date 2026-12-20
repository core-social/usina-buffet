(function () {
  "use strict";

  var WHATSAPP = "5543991166619"; // (43) 9 9116-6619
  document.documentElement.classList.add("js");

  function linkWhats(texto) {
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(texto);
  }

  // Links com mensagem pronta
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = linkWhats(a.getAttribute("data-wa"));
  });

  // Cabeçalho muda ao rolar
  var topo = document.getElementById("topo");
  function aoRolar() { topo.classList.toggle("rolou", window.scrollY > 40); }
  aoRolar();
  window.addEventListener("scroll", aoRolar, { passive: true });

  // Menu do celular
  var botao = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  function fecharMenu() {
    menu.classList.remove("aberto");
    botao.setAttribute("aria-expanded", "false");
    botao.setAttribute("aria-label", "Abrir menu");
  }
  botao.addEventListener("click", function () {
    var abrir = !menu.classList.contains("aberto");
    menu.classList.toggle("aberto", abrir);
    botao.setAttribute("aria-expanded", String(abrir));
    botao.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  });
  menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", fecharMenu); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("aberto")) { fecharMenu(); botao.focus(); }
  });

  // Animação de entrada
  var itens = document.querySelectorAll(".revela");
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visivel"); obs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    itens.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 80 + "ms";
      obs.observe(el);
    });
  } else {
    itens.forEach(function (el) { el.classList.add("visivel"); });
  }

  // Ano no rodapé
  var ano = document.getElementById("ano");
  if (ano) ano.textContent = new Date().getFullYear();

  // Formulário de orçamento → WhatsApp
  var form = document.getElementById("form-orcamento");
  if (!form) return;

  function hojeISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }
  var campoData = form.elements.data;
  campoData.min = hojeISO();

  var regras = [
    { campo: form.elements.nome, erro: "e-nome", validar: function (v) {
        return v.trim().length >= 2 ? "" : "Informe seu nome.";
    } },
    { campo: form.elements.tipo, erro: "e-tipo", validar: function (v) {
        return v ? "" : "Escolha o tipo de festa.";
    } },
    { campo: campoData, erro: "e-data", validar: function (v) {
        if (!v) return "Informe a data (pode ser aproximada).";
        return v < hojeISO() ? "Escolha uma data a partir de hoje." : "";
    } },
    { campo: form.elements.convidados, erro: "e-conv", validar: function (v) {
        var n = Number(v);
        if (!v) return "Informe quantos convidados.";
        return Number.isInteger(n) && n >= 1 && n <= 5000 ? "" : "Use um número entre 1 e 5000.";
    } }
  ];

  function checar(r) {
    var msg = r.validar(r.campo.value);
    var el = document.getElementById(r.erro);
    el.textContent = msg;
    r.campo.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) r.campo.setAttribute("aria-describedby", r.erro);
    else r.campo.removeAttribute("aria-describedby");
    return !msg;
  }

  regras.forEach(function (r) {
    r.campo.addEventListener("blur", function () { if (r.campo.value) checar(r); });
    r.campo.addEventListener("input", function () {
      if (r.campo.getAttribute("aria-invalid") === "true") checar(r);
    });
  });

  function dataBR(iso) {
    var p = iso.split("-");
    return p[2] + "/" + p[1] + "/" + p[0];
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var invalidos = regras.filter(function (r) { return !checar(r); });
    if (invalidos.length) { invalidos[0].campo.focus(); return; }

    var f = form.elements;
    var texto =
      "Olá, Usina Buffet! Vim pelo site e gostaria de um orçamento.\n\n" +
      "• Nome: " + f.nome.value.trim() + "\n" +
      "• Tipo de festa: " + f.tipo.value + "\n" +
      "• Data: " + dataBR(f.data.value) + "\n" +
      "• Convidados: " + Number(f.convidados.value);

    var url = linkWhats(texto);
    // Com "noopener" o window.open sempre devolve null, então o opener é cortado à mão.
    var janela = window.open(url, "_blank");
    if (janela) janela.opener = null;
    else window.location.href = url; // pop-up bloqueado
  });
})();
